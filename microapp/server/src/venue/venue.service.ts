
/**
 * 场馆模块 —— 从 badminton.db 读取场馆、教练、订单与竞赛业务数据。
 */
import { BadRequestException, ConflictException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

const SCORE_REASONS = [
  { key: 'smash', label: '扣杀得分' }, { key: 'drop', label: '吊球得分' },
  { key: 'net', label: '网前得分' }, { key: 'clear', label: '高远球得分' },
  { key: 'error', label: '对方失误' }, { key: 'other', label: '其他' },
];

const FORMAT_PRESETS = [
  { key: '21', label: '标准 21 分', target_points: 21, win_by: 2, cap_points: 30 },
  { key: '15', label: '15 分制', target_points: 15, win_by: 2, cap_points: 21 },
  { key: '11', label: '11 分制', target_points: 11, win_by: 2, cap_points: 15 },
];

@Injectable()
export class VenueService {
  constructor(private readonly db: DatabaseService) {}

  listCourts() {
    return this.db.all('badminton', 'SELECT * FROM venue_court ORDER BY id');
  }

  getCourt(id: number) {
    return this.db.get('badminton', 'SELECT * FROM venue_court WHERE id = ?', [id]);
  }

  slots(venueId: number, bookDate: string) {
    const venue = this.getCourt(venueId);
    if (!venue) throw new NotFoundException('场馆不存在');
    const units = this.db.all<{ no: number }>(
      'badminton',
      'SELECT no FROM court_unit WHERE venue_id = ? ORDER BY no',
      [venueId],
    );
    const booked = this.db.all<{ court_no: number; slot: string }>(
      'badminton',
      `SELECT court_no, slot FROM court_booking
       WHERE venue_id = ? AND book_date = ? AND status IN ('待支付', '已支付', '已确认')`,
      [venueId, bookDate],
    );
    const occupied = new Set(booked.map((item) => `${item.court_no}-${item.slot}`));
    const hours = ['18:00-19:00', '19:00-20:00', '20:00-21:00', '21:00-22:00'];
    return {
      venue,
      bookDate,
      courts: units.map((unit) => ({
        no: unit.no,
        slots: hours.map((slot) => ({ slot, available: !occupied.has(`${unit.no}-${slot}`) })),
      })),
    };
  }

  createBooking(input: {
    venue_id: number;
    court_no: number;
    book_date: string;
    slot: string;
    booker: string;
    phone?: string;
    user_id?: string;
  }) {
    if (!input.venue_id || !input.court_no || !input.book_date || !input.slot || !input.booker?.trim()) {
      throw new BadRequestException('预订信息不完整');
    }
    const venue = this.getCourt(input.venue_id) as { price_per_hour?: number } | undefined;
    if (!venue) throw new NotFoundException('场馆不存在');
    const court = this.db.get(
      'badminton',
      'SELECT id FROM court_unit WHERE venue_id = ? AND no = ?',
      [input.venue_id, input.court_no],
    );
    if (!court) throw new NotFoundException('场地不存在');
    const now = Date.now() / 1000;
    try {
      const result = this.db.run(
        'badminton',
        `INSERT INTO court_booking(
          venue_id, court_no, book_date, slot, booker, phone, user_id,
          amount, status, created_ts, updated_ts
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '待支付', ?, ?)`,
        [
          input.venue_id,
          input.court_no,
          input.book_date,
          input.slot,
          input.booker.trim(),
          input.phone?.trim() ?? '',
          input.user_id || 'local-user',
          venue.price_per_hour ?? 0,
          now,
          now,
        ],
      );
      return this.booking(Number(result.lastInsertRowid));
    } catch (error) {
      if ((error as Error).message.includes('UNIQUE constraint failed')) {
        throw new ConflictException('该时段刚刚被订走，请选择其他场地');
      }
      throw error;
    }
  }

  booking(id: number, userId?: string) {
    return this.db.get<Record<string, unknown>>(
      'badminton',
      `SELECT b.*, v.name AS venue_name
       FROM court_booking b JOIN venue_court v ON v.id = b.venue_id
       WHERE b.id = ?${userId ? ' AND b.user_id = ?' : ''}`,
      userId ? [id, userId] : [id],
    );
  }

  bookings(userId = 'local-user') {
    return this.db.all(
      'badminton',
      `SELECT b.*, v.name AS venue_name
       FROM court_booking b JOIN venue_court v ON v.id = b.venue_id
       WHERE b.user_id = ? ORDER BY b.id DESC`,
      [userId],
    );
  }

  updateBookingStatus(id: number, status: '已支付' | '已取消' | '已确认' | '已退款') {
    const current = this.booking(id) as { status?: string } | undefined;
    if (!current) throw new NotFoundException('订单不存在');
    if (['已取消', '已退款'].includes(current.status || '')) throw new BadRequestException('订单已经关闭');
    if (status === '已确认' && current.status !== '已支付') throw new BadRequestException('仅已支付订单可核销');
    if (status === '已退款' && !['已支付', '已确认'].includes(current.status || '')) {
      throw new BadRequestException('当前订单不可退款');
    }
    this.db.run(
      'badminton',
      'UPDATE court_booking SET status = ?, updated_ts = ? WHERE id = ?',
      [status, Date.now() / 1000, id],
    );
    return this.booking(id);
  }

  paymentIntent(id: number, userId: string) {
    const booking = this.booking(id, userId) as { id: number; amount: number; status: string } | undefined;
    if (!booking) throw new NotFoundException('订单不存在');
    if (booking.status !== '待支付') throw new BadRequestException('当前订单无需支付');
    const expiresAt = Date.now() + 15 * 60 * 1000;

    if (process.env.NODE_ENV === 'production') {
      const payment = this.db.get<{ order_id: string; order_token: string }>(
        'badminton',
        `SELECT order_id, order_token FROM booking_payment
         WHERE booking_id = ? AND provider = 'douyin' AND status = 'created'`,
        [id],
      );
      if (!payment?.order_id || !payment.order_token) {
        throw new ServiceUnavailableException('商户支付单尚未创建，请完成抖音支付服务端配置');
      }
      return {
        mode: 'douyin', bookingId: id, amount: booking.amount, expiresAt,
        orderInfo: { order_id: payment.order_id, order_token: payment.order_token },
      };
    }

    const paymentRef = `mock-${id}-${Date.now()}`;
    const now = Date.now() / 1000;
    this.db.run(
      'badminton',
      `INSERT INTO booking_payment(booking_id, provider, payment_ref, status, created_ts, updated_ts)
       VALUES (?, 'mock', ?, 'created', ?, ?)
       ON CONFLICT(booking_id) DO UPDATE SET provider = 'mock', payment_ref = excluded.payment_ref,
         status = 'created', updated_ts = excluded.updated_ts`,
      [id, paymentRef, now, now],
    );
    return { mode: 'mock', bookingId: id, amount: booking.amount, expiresAt, paymentRef };
  }

  confirmPayment(id: number, userId: string, input: { paymentRef?: string; orderId?: string }) {
    const booking = this.booking(id, userId) as { status: string } | undefined;
    if (!booking) throw new NotFoundException('订单不存在');
    if (booking.status === '已支付') return this.booking(id, userId);
    if (booking.status !== '待支付') throw new BadRequestException('当前订单不可支付');

    const payment = this.db.get<{ provider: string; payment_ref?: string; order_id?: string; status: string }>(
      'badminton', 'SELECT * FROM booking_payment WHERE booking_id = ?', [id],
    );
    const mockVerified = process.env.NODE_ENV !== 'production'
      && payment?.provider === 'mock'
      && payment.payment_ref === input.paymentRef;
    const douyinVerified = payment?.provider === 'douyin'
      && payment.status === 'paid'
      && payment.order_id === input.orderId;
    if (!mockVerified && !douyinVerified) throw new BadRequestException('支付结果尚未通过服务端校验');

    const now = Date.now() / 1000;
    this.db.transaction('badminton', () => {
      this.db.run('badminton', "UPDATE booking_payment SET status = 'paid', updated_ts = ? WHERE booking_id = ?", [now, id]);
      this.db.run(
        'badminton',
        "UPDATE court_booking SET status = '已支付', payment_ref = ?, paid_ts = ?, updated_ts = ? WHERE id = ?",
        [input.paymentRef || input.orderId || '', now, now, id],
      );
    });
    return this.booking(id, userId);
  }

  cancelBooking(id: number, userId: string) {
    const booking = this.booking(id, userId);
    if (!booking) throw new NotFoundException('订单不存在');
    return this.updateBookingStatus(id, '已取消');
  }

  updateAdminBookingStatus(id: number, venueId: number, status: '已确认' | '已退款') {
    const booking = this.booking(id) as { venue_id?: number } | undefined;
    if (!booking || Number(booking.venue_id) !== venueId) throw new NotFoundException('订单不存在');
    return this.updateBookingStatus(id, status);
  }

  sessions() {
    return this.db.all(
      'badminton',
      `SELECT s.*, v.name AS venue_name FROM play_session s
       JOIN venue_court v ON v.id = s.venue_id
       WHERE s.status = '招募中' ORDER BY s.play_date, s.slot`,
    );
  }

  createSession(input: {
    venue_id: number;
    title: string;
    play_date: string;
    slot: string;
    level?: string;
    capacity?: number;
    owner_id?: string;
  }) {
    if (!input.venue_id || !input.title?.trim() || !input.play_date || !input.slot) {
      throw new BadRequestException('组队信息不完整');
    }
    const result = this.db.run(
      'badminton',
      `INSERT INTO play_session(venue_id, title, play_date, slot, level, capacity, joined, owner_id, status, created_ts)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?, '招募中', ?)`,
      [input.venue_id, input.title.trim(), input.play_date, input.slot, input.level || '不限', Math.max(2, input.capacity || 4), input.owner_id || 'local-user', Date.now() / 1000],
    );
    return this.db.get('badminton', 'SELECT * FROM play_session WHERE id = ?', [result.lastInsertRowid]);
  }

  joinSession(id: number) {
    const current = this.db.get<{ joined: number; capacity: number; status: string }>(
      'badminton',
      'SELECT joined, capacity, status FROM play_session WHERE id = ?',
      [id],
    );
    if (!current) throw new NotFoundException('约球活动不存在');
    if (current.status !== '招募中' || current.joined >= current.capacity) {
      throw new ConflictException('该约球活动已经满员');
    }
    const joined = current.joined + 1;
    this.db.run(
      'badminton',
      'UPDATE play_session SET joined = ?, status = ? WHERE id = ?',
      [joined, joined >= current.capacity ? '已满员' : '招募中', id],
    );
    return this.db.get('badminton', 'SELECT * FROM play_session WHERE id = ?', [id]);
  }

  matchProfile(userId: string) {
    const current = this.db.get('badminton', 'SELECT * FROM match_profile WHERE user_id = ?', [userId]);
    if (current) return current;
    this.db.run(
      'badminton',
      `INSERT INTO match_profile(user_id, nickname, badminton_years, level, distance_km, avatar_text, updated_ts)
       VALUES (?, '羽球用户', 0, '新手', 0, '羽', ?)`,
      [userId, Date.now() / 1000],
    );
    return this.db.get('badminton', 'SELECT * FROM match_profile WHERE user_id = ?', [userId]);
  }

  updateMatchProfile(userId: string, input: { nickname?: string; badminton_years?: number; level?: string }) {
    const years = Number(input.badminton_years);
    if (!Number.isFinite(years) || years < 0 || years > 60) {
      throw new BadRequestException('球龄需要填写 0 到 60 年之间的数字');
    }
    const nickname = input.nickname?.trim() || '羽球用户';
    const level = input.level?.trim() || '新手';
    const avatarText = [...nickname][0] || '羽';
    this.db.run(
      'badminton',
      `INSERT INTO match_profile(user_id, nickname, badminton_years, level, distance_km, avatar_text, updated_ts)
       VALUES (?, ?, ?, ?, 0, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET nickname = excluded.nickname,
         badminton_years = excluded.badminton_years, level = excluded.level,
         avatar_text = excluded.avatar_text, updated_ts = excluded.updated_ts`,
      [userId, nickname, years, level, avatarText, Date.now() / 1000],
    );
    return this.matchProfile(userId);
  }

  nearbyPlayers(userId: string) {
    this.matchProfile(userId);
    return this.db.all(
      'badminton',
      `SELECT user_id, nickname, badminton_years, level, distance_km, avatar_text, douyin_id
       FROM match_profile WHERE user_id <> ? AND available = 1
       ORDER BY distance_km ASC, ABS(badminton_years - (
         SELECT badminton_years FROM match_profile WHERE user_id = ?
       )) ASC`,
      [userId, userId],
    );
  }

  liveCourts(venueId = 1) {
    const venue = this.getCourt(venueId);
    if (!venue) throw new NotFoundException('场馆不存在');
    const units = this.db.all<Record<string, unknown>>(
      'badminton',
      'SELECT * FROM court_unit WHERE venue_id = ? ORDER BY no LIMIT 8',
      [venueId],
    );
    const people = this.db.all<Record<string, unknown>>(
      'badminton',
      'SELECT * FROM court_presence WHERE venue_id = ? ORDER BY court_no, side, position',
      [venueId],
    );
    return {
      venue,
      updatedAt: Date.now(),
      courts: units.map((unit) => {
        const players = people.filter((person) => Number(person.court_no) === Number(unit.no));
        return {
          ...unit,
          play_mode: players[0]?.play_mode || null,
          players,
        };
      }),
    };
  }

  private roomDetail(id: number) {
    const room = this.db.get<Record<string, unknown>>(
      'badminton',
      `SELECT r.*, v.name AS venue_name,
        (SELECT COUNT(*) FROM match_room_member m WHERE m.room_id = r.id) AS joined
       FROM match_room r JOIN venue_court v ON v.id = r.venue_id WHERE r.id = ?`,
      [id],
    );
    if (!room) throw new NotFoundException('匹配房不存在');
    const members = this.db.all(
      'badminton',
      `SELECT m.side, m.seat, p.user_id, p.nickname, p.badminton_years, p.level, p.avatar_text
       FROM match_room_member m JOIN match_profile p ON p.user_id = m.user_id
       WHERE m.room_id = ? ORDER BY m.side, m.seat`,
      [id],
    );
    return { ...room, members };
  }

  private activeRoomId(userId: string, venueId: number, capacity: number) {
    return this.db.get<{ id: number }>(
      'badminton',
      `SELECT r.id FROM match_room r
       JOIN match_room_member m ON m.room_id = r.id
       WHERE m.user_id = ? AND r.venue_id = ? AND r.capacity = ? AND r.status = '招募中'
       ORDER BY r.created_ts DESC LIMIT 1`,
      [userId, venueId, capacity],
    )?.id;
  }

  matchRooms(venueId?: number) {
    const where = venueId ? "r.status = '招募中' AND r.venue_id = ?" : "r.status = '招募中'";
    const rooms = this.db.all<Record<string, unknown> & { id: number }>(
      'badminton',
      `SELECT r.*, v.name AS venue_name, COUNT(m.user_id) AS joined
       FROM match_room r
       JOIN venue_court v ON v.id = r.venue_id
       LEFT JOIN match_room_member m ON m.room_id = r.id
       WHERE ${where}
       GROUP BY r.id
       ORDER BY r.created_ts ASC LIMIT 20`,
      venueId ? [venueId] : [],
    );
    if (!rooms.length) return [];
    const roomIds = rooms.map((room) => room.id);
    const placeholders = roomIds.map(() => '?').join(', ');
    const members = this.db.all<Record<string, unknown> & { room_id: number }>(
      'badminton',
      `SELECT m.room_id, m.side, m.seat, p.user_id, p.nickname,
         p.badminton_years, p.level, p.avatar_text
       FROM match_room_member m
       JOIN match_profile p ON p.user_id = m.user_id
       WHERE m.room_id IN (${placeholders})
       ORDER BY m.room_id, m.side, m.seat`,
      roomIds,
    );
    const membersByRoom = new Map<number, Array<Record<string, unknown>>>();
    for (const member of members) {
      const roomMembers = membersByRoom.get(member.room_id) ?? [];
      const memberDetail: Record<string, unknown> = { ...member };
      delete memberDetail.room_id;
      roomMembers.push(memberDetail);
      membersByRoom.set(member.room_id, roomMembers);
    }
    return rooms.map((room) => ({ ...room, members: membersByRoom.get(room.id) ?? [] }));
  }

  createMatchRoom(userId: string, input: { venue_id?: number; capacity?: number; level?: string }) {
    const capacity = Number(input.capacity) === 2 ? 2 : 4;
    const profile = this.matchProfile(userId) as { badminton_years?: number; level?: string };
    const years = Number(profile.badminton_years) || 0;
    const venueId = Number(input.venue_id) || 1;
    if (!this.getCourt(venueId)) throw new NotFoundException('场馆不存在');
    const activeRoomId = this.activeRoomId(userId, venueId, capacity);
    if (activeRoomId) return this.roomDetail(activeRoomId);
    const result = this.db.run(
      'badminton',
      `INSERT INTO match_room(owner_id, venue_id, capacity, level, min_years, max_years, status, created_ts)
       VALUES (?, ?, ?, ?, ?, ?, '招募中', ?)`,
      [userId, venueId, capacity, input.level || profile.level || '不限', Math.max(0, years - 2), years + 2, Date.now() / 1000],
    );
    const roomId = Number(result.lastInsertRowid);
    this.db.run(
      'badminton',
      `INSERT INTO match_room_member(room_id, user_id, side, seat, joined_ts)
       VALUES (?, ?, 'A', 1, ?)`,
      [roomId, userId, Date.now() / 1000],
    );
    return this.roomDetail(roomId);
  }

  joinMatchRoom(id: number, userId: string) {
    this.matchProfile(userId);
    return this.db.transaction('badminton', () => {
      const room = this.db.get<{ capacity: number; status: string }>(
        'badminton',
        'SELECT capacity, status FROM match_room WHERE id = ?',
        [id],
      );
      if (!room) throw new NotFoundException('匹配房不存在');
      if (room.status !== '招募中') throw new ConflictException('该房间刚刚完成匹配');
      const exists = this.db.get('badminton', 'SELECT 1 FROM match_room_member WHERE room_id = ? AND user_id = ?', [id, userId]);
      if (exists) return { matched: false, room: this.roomDetail(id) };
      const count = this.db.get<{ count: number }>('badminton', 'SELECT COUNT(*) AS count FROM match_room_member WHERE room_id = ?', [id])?.count ?? 0;
      if (count >= room.capacity) throw new ConflictException('该房间刚刚完成匹配');
      const seatIndex = count;
      const side = seatIndex < room.capacity / 2 ? 'A' : 'B';
      const seat = (seatIndex % (room.capacity / 2)) + 1;
      this.db.run(
        'badminton',
        'INSERT INTO match_room_member(room_id, user_id, side, seat, joined_ts) VALUES (?, ?, ?, ?, ?)',
        [id, userId, side, seat, Date.now() / 1000],
      );
      const matched = count + 1 >= room.capacity;
      if (matched) this.db.run('badminton', "UPDATE match_room SET status = '已匹配' WHERE id = ?", [id]);
      return { matched, room: this.roomDetail(id) };
    });
  }

  autoMatch(userId: string, input: { venue_id?: number; capacity?: number; level?: string }) {
    const capacity = Number(input.capacity) === 2 ? 2 : 4;
    const venueId = Number(input.venue_id) || 1;
    const profile = this.matchProfile(userId) as { badminton_years?: number; level?: string };
    const years = Number(profile.badminton_years) || 0;
    const level = input.level?.trim() || profile.level || '不限';
    const activeRoomId = this.activeRoomId(userId, venueId, capacity);
    if (activeRoomId) return { matched: false, existing: true, room: this.roomDetail(activeRoomId) };
    const existing = this.db.get<{ id: number }>(
      'badminton',
      `SELECT r.id FROM match_room r
       WHERE r.status = '招募中' AND r.capacity = ?
         AND r.venue_id = ?
         AND (r.level = ? OR r.level = '不限' OR ? = '不限')
         AND ? BETWEEN r.min_years AND r.max_years
         AND NOT EXISTS (
           SELECT 1 FROM match_room_member m WHERE m.room_id = r.id AND m.user_id = ?
         )
       ORDER BY r.created_ts ASC LIMIT 1`,
      [capacity, venueId, level, level, years, userId],
    );
    if (existing) return this.joinMatchRoom(existing.id, userId);
    return { matched: false, created: true, room: this.createMatchRoom(userId, input) };
  }

  invitePlayer(senderId: string, recipientId: string) {
    if (senderId === recipientId) throw new BadRequestException('不能邀请自己');
    const recipient = this.db.get('badminton', 'SELECT user_id FROM match_profile WHERE user_id = ?', [recipientId]);
    if (!recipient) throw new NotFoundException('球友不存在');
    const result = this.db.run(
      'badminton',
      'INSERT INTO match_invite(sender_id, recipient_id, status, created_ts) VALUES (?, ?, ?, ?)',
      [senderId, recipientId, '已发送', Date.now() / 1000],
    );
    return { id: Number(result.lastInsertRowid), recipientId, status: '已发送' };
  }

  adminBookings(venueId = 1) {
    return this.db.all(
      'badminton',
      `SELECT b.*, v.name AS venue_name FROM court_booking b
       JOIN venue_court v ON v.id = b.venue_id
       WHERE b.venue_id = ? ORDER BY b.id DESC LIMIT 100`,
      [venueId],
    );
  }

  setVenuePrice(venueId: number, price: number) {
    if (!Number.isFinite(price) || price <= 0 || price > 1000) throw new BadRequestException('场地价格无效');
    this.db.run('badminton', 'UPDATE venue_court SET price_per_hour = ? WHERE id = ?', [price, venueId]);
    return this.getCourt(venueId);
  }

  schedules(venueId = 1) {
    return this.db.all(
      'badminton',
      `SELECT s.*, c.name AS coach_name FROM coach_schedule s
       JOIN coach c ON c.id = s.coach_id
       WHERE s.venue_id = ? ORDER BY s.class_date, s.slot`,
      [venueId],
    );
  }

  createSchedule(input: { coach_id: number; venue_id: number; class_date: string; slot: string; course_name: string; capacity?: number }) {
    if (!input.coach_id || !input.venue_id || !input.class_date || !input.slot || !input.course_name?.trim()) {
      throw new BadRequestException('排课信息不完整');
    }
    const coach = this.db.get(
      'badminton',
      'SELECT id FROM coach WHERE id = ? AND venue_id = ?',
      [input.coach_id, input.venue_id],
    );
    if (!coach) throw new NotFoundException('教练不存在');
    const result = this.db.run(
      'badminton',
      `INSERT INTO coach_schedule(coach_id, venue_id, class_date, slot, course_name, capacity, booked, created_ts)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
      [input.coach_id, input.venue_id, input.class_date, input.slot, input.course_name.trim(), input.capacity || 6, Date.now() / 1000],
    );
    return this.db.get('badminton', 'SELECT * FROM coach_schedule WHERE id = ?', [result.lastInsertRowid]);
  }

  createCompetition(input: { name: string; category?: string; start_time?: string; venue_id?: number }) {
    if (!input.name?.trim()) throw new BadRequestException('赛事名称不能为空');
    return this.db.transaction('badminton', () => {
      const nextId = this.nextId('competition');
      this.db.run(
        'badminton',
        `INSERT INTO competition(id, name, category, target_points, win_by, cap_points, best_of, status, start_time, created_ts, signup_open, registered, venue_id)
         VALUES (?, ?, ?, 21, 2, 30, 3, '报名中', ?, ?, '是', 0, ?)`,
        [nextId, input.name.trim(), input.category || '混合双打', input.start_time || '', Date.now() / 1000, input.venue_id || 1],
      );
      return this.db.get('badminton', 'SELECT * FROM competition WHERE id = ?', [nextId]);
    });
  }

  createMatch(input: {
    side_a: string; side_b: string; target_points?: number; win_by?: number;
    cap_points?: number; best_of?: number; competition_id?: number; court_id?: number;
    referee?: string; player_a_id?: number; player_b_id?: number; venue_id?: number;
  }) {
    if (!input.side_a?.trim() || !input.side_b?.trim()) throw new BadRequestException('请填写双方选手');
    const venueId = input.venue_id || 1;
    if (input.competition_id) {
      const competition = this.db.get(
        'badminton',
        'SELECT id FROM competition WHERE id = ? AND venue_id = ?',
        [input.competition_id, venueId],
      );
      if (!competition) throw new NotFoundException('赛事不存在');
    }
    if (input.court_id) {
      const court = this.db.get(
        'badminton',
        'SELECT id FROM court_unit WHERE id = ? AND venue_id = ?',
        [input.court_id, venueId],
      );
      if (!court) throw new NotFoundException('场地不存在');
    }
    const bestOf = [1, 3, 5].includes(input.best_of || 3) ? input.best_of || 3 : 3;
    return this.db.transaction('badminton', () => {
      const nextId = this.nextId('game_match');
      this.db.run(
        'badminton',
        `INSERT INTO game_match(
          id, competition_id, court_id, referee, side_a, side_b, target_points, win_by, cap_points,
          best_of, score_a, score_b, games_a, games_b, current_game, status, winner,
          created_ts, player_a_id, player_b_id, settled, venue_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, 1, '进行中', '', ?, ?, ?, 0, ?)`,
        [
          nextId, input.competition_id ?? null, input.court_id ?? null, input.referee || '现场裁判',
          input.side_a.trim(), input.side_b.trim(), input.target_points || 21, input.win_by ?? 2,
          input.cap_points || 30, bestOf, Date.now() / 1000,
          input.player_a_id ?? null, input.player_b_id ?? null, venueId,
        ],
      );
      return this.match(nextId);
    });
  }

  match(id: number) {
    return this.db.get<Record<string, unknown>>('badminton', 'SELECT * FROM game_match WHERE id = ?', [id]);
  }

  activeMatches(venueId?: number) {
    return venueId
      ? this.db.all('badminton', "SELECT * FROM game_match WHERE status = '进行中' AND venue_id = ? ORDER BY id DESC LIMIT 20", [venueId])
      : this.db.all('badminton', "SELECT * FROM game_match WHERE status = '进行中' ORDER BY id DESC LIMIT 20");
  }

  assertMatchVenue(id: number, venueId: number) {
    const match = this.db.get('badminton', 'SELECT id FROM game_match WHERE id = ? AND venue_id = ?', [id, venueId]);
    if (!match) throw new NotFoundException('对局不存在');
  }

  scoreMatch(id: number, side: 'a' | 'b', reason = 'other') {
    if (!['a', 'b'].includes(side)) throw new BadRequestException('得分方无效');
    const updated = this.db.transaction('badminton', () => {
      const match = this.match(id) as {
        status: string; score_a: number; score_b: number; games_a: number; games_b: number;
        current_game: number; target_points: number; win_by: number; cap_points: number;
        best_of: number; side_a: string; side_b: string;
      } | undefined;
      if (!match) throw new NotFoundException('对局不存在');
      if (match.status !== '进行中') throw new BadRequestException('对局已经结束');
      let scoreA = match.score_a + (side === 'a' ? 1 : 0);
      let scoreB = match.score_b + (side === 'b' ? 1 : 0);
      let gamesA = match.games_a;
      let gamesB = match.games_b;
      let currentGame = match.current_game;
      const pointMax = Math.max(scoreA, scoreB);
      const gameWon = (pointMax >= match.target_points && Math.abs(scoreA - scoreB) >= match.win_by) || pointMax >= match.cap_points;
      let status = '进行中';
      let winner = '';
      if (gameWon) {
        if (scoreA > scoreB) gamesA += 1;
        else gamesB += 1;
        const needGames = Math.floor(match.best_of / 2) + 1;
        if (gamesA >= needGames || gamesB >= needGames) {
          status = '结束';
          winner = gamesA > gamesB ? match.side_a : match.side_b;
        } else {
          scoreA = 0;
          scoreB = 0;
          currentGame += 1;
        }
      }
      const eventId = this.nextId('score_event');
      this.db.run(
        'badminton',
        `INSERT INTO score_event(id, match_id, side, reason, score_a, score_b, ts, game_no, games_a, games_b)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [eventId, id, side, reason, scoreA, scoreB, Date.now() / 1000, currentGame, gamesA, gamesB],
      );
      this.db.run(
        'badminton',
        `UPDATE game_match SET score_a = ?, score_b = ?, games_a = ?, games_b = ?, current_game = ?,
         status = ?, winner = ? WHERE id = ?`,
        [scoreA, scoreB, gamesA, gamesB, currentGame, status, winner, id],
      );
      return this.match(id) as Record<string, unknown>;
    });
    if (updated.status === '结束') this.settleElo(id);
    return { ...this.match(id), lastSide: side, lastReason: reason };
  }

  undoScore(id: number) {
    return this.db.transaction('badminton', () => {
      const match = this.match(id) as { status: string; settled?: number } | undefined;
      if (!match) throw new NotFoundException('对局不存在');
      if (match.status !== '进行中' || match.settled) throw new BadRequestException('完赛后不能撤销计分');
      const latest = this.db.get<{ id: number }>('badminton', 'SELECT id FROM score_event WHERE match_id = ? ORDER BY id DESC LIMIT 1', [id]);
      if (!latest) return match;
      this.db.run('badminton', 'DELETE FROM score_event WHERE id = ?', [latest.id]);
      const previous = this.db.get<{ score_a: number; score_b: number; game_no: number; games_a: number; games_b: number }>(
        'badminton',
        'SELECT score_a, score_b, game_no, games_a, games_b FROM score_event WHERE match_id = ? ORDER BY id DESC LIMIT 1',
        [id],
      );
      this.db.run(
        'badminton',
        'UPDATE game_match SET score_a = ?, score_b = ?, current_game = ?, games_a = ?, games_b = ? WHERE id = ?',
        [previous?.score_a ?? 0, previous?.score_b ?? 0, previous?.game_no ?? 1, previous?.games_a ?? 0, previous?.games_b ?? 0, id],
      );
      return this.match(id);
    });
  }

  finishMatch(id: number) {
    const match = this.match(id) as { status: string; score_a: number; score_b: number; games_a: number; games_b: number; side_a: string; side_b: string } | undefined;
    if (!match) throw new NotFoundException('对局不存在');
    if (match.status === '结束') return match;
    if (match.games_a === match.games_b && match.score_a === match.score_b) {
      throw new BadRequestException('当前比分持平，无法完赛');
    }
    const aWins = match.games_a > match.games_b || (match.games_a === match.games_b && match.score_a > match.score_b);
    const winner = aWins ? match.side_a : match.side_b;
    this.db.run('badminton', "UPDATE game_match SET status = '结束', winner = ? WHERE id = ?", [winner, id]);
    this.settleElo(id);
    return this.match(id);
  }

  private settleElo(matchId: number) {
    const match = this.match(matchId) as {
      winner?: string; side_a: string; player_a_id?: number; player_b_id?: number; settled?: number;
    } | undefined;
    if (!match || match.settled || !match.player_a_id || !match.player_b_id) return;
    const playerA = this.db.get<{ id: number; elo: number }>('badminton', 'SELECT id, elo FROM player WHERE id = ?', [match.player_a_id]);
    const playerB = this.db.get<{ id: number; elo: number }>('badminton', 'SELECT id, elo FROM player WHERE id = ?', [match.player_b_id]);
    if (!playerA || !playerB) return;
    const actualA = match.winner === match.side_a ? 1 : 0;
    const expectedA = 1 / (1 + 10 ** ((playerB.elo - playerA.elo) / 400));
    const deltaA = Math.round(32 * (actualA - expectedA));
    const nextA = playerA.elo + deltaA;
    const nextB = playerB.elo - deltaA;
    const now = Date.now() / 1000;
    this.db.transaction('badminton', () => {
      const historyId = this.nextId('elo_history');
      this.db.run('badminton', 'UPDATE player SET elo = ?, match_count = match_count + 1, win_count = win_count + ?, updated_ts = ? WHERE id = ?', [nextA, actualA, now, playerA.id]);
      this.db.run('badminton', 'UPDATE player SET elo = ?, match_count = match_count + 1, win_count = win_count + ?, updated_ts = ? WHERE id = ?', [nextB, 1 - actualA, now, playerB.id]);
      this.db.run('badminton', 'INSERT INTO elo_history(id, player_id, match_id, elo_before, elo_after, delta, ts) VALUES (?, ?, ?, ?, ?, ?, ?)', [historyId, playerA.id, matchId, playerA.elo, nextA, deltaA, now]);
      this.db.run('badminton', 'INSERT INTO elo_history(id, player_id, match_id, elo_before, elo_after, delta, ts) VALUES (?, ?, ?, ?, ?, ?, ?)', [historyId + 1, playerB.id, matchId, playerB.elo, nextB, -deltaA, now]);
      this.db.run('badminton', 'UPDATE game_match SET settled = 1 WHERE id = ?', [matchId]);
    });
  }

  private nextId(table: 'competition' | 'game_match' | 'score_event' | 'elo_history') {
    const row = this.db.get<{ id: number }>('badminton', `SELECT COALESCE(MAX(id), 0) + 1 AS id FROM ${table}`);
    return Number(row?.id || 1);
  }

  recommendScore(court: Record<string, unknown>) {
    const maxDist = 5, maxPrice = 50;
    const distance = (court.distance_km as number) ?? 5;
    const price = (court.price_per_hour as number) ?? 50;
    const rating = (court.rating as number) ?? 3;
    const proximity = 1 - distance / maxDist;
    const value = 1 - price / maxPrice;
    return +(rating / 5 * 0.42 + proximity * 0.34 + value * 0.24).toFixed(2);
  }

  listWithScores() {
    const courts = this.listCourts().filter((court) => (
      court.distance_km != null && court.rating != null
    ));
    return courts.map((c) => ({ ...c, recommendScore: this.recommendScore(c) }))
      .sort((a, b) => (b.recommendScore) - (a.recommendScore));
  }

  floor(venueId?: number) {
    if (venueId) return this.db.all('badminton', 'SELECT * FROM court_unit WHERE venue_id = ? ORDER BY no', [venueId]);
    return this.db.all('badminton', 'SELECT * FROM court_unit ORDER BY venue_id, no');
  }

  summary(venueId?: number) {
    const units = venueId
      ? this.db.all<{ status: string }>('badminton', 'SELECT status FROM court_unit WHERE venue_id = ?', [venueId])
      : this.db.all<{ status: string }>('badminton', 'SELECT status FROM court_unit');
    const bookings = venueId
      ? this.db.all<{ status: string; amount: number }>('badminton', 'SELECT status, amount FROM court_booking WHERE venue_id = ?', [venueId])
      : this.db.all<{ status: string; amount: number }>('badminton', 'SELECT status, amount FROM court_booking');
    return {
      total: units.length,
      in_use: units.filter((u) => u.status === '使用中').length,
      free: units.filter((u) => u.status === '空闲').length,
      booked: bookings.filter((booking) => ['待支付', '已支付', '已确认'].includes(booking.status)).length,
      revenue: bookings.filter((booking) => ['已支付', '已确认'].includes(booking.status))
        .reduce((sum, booking) => sum + Number(booking.amount || 0), 0),
    };
  }

  meta() {
    return {
      score_reasons: SCORE_REASONS,
      format_presets: FORMAT_PRESETS,
      best_of_options: [{ key: 1, label: '1 局' }, { key: 3, label: '3 局 2 胜' }, { key: 5, label: '5 局 3 胜' }],
      court_states: [
        { key: '空闲', color: '#22E0A1' }, { key: '使用中', color: '#FF2D2D' },
        { key: '已预定', color: '#FFD24A' }, { key: '训练', color: '#38bdf8' }, { key: '竞赛', color: '#c07bff' },
      ],
    };
  }

  coaches(venueId?: number) {
    return venueId
      ? this.db.all('badminton', 'SELECT * FROM coach WHERE venue_id = ? ORDER BY id', [venueId])
      : this.db.all('badminton', 'SELECT * FROM coach ORDER BY id');
  }

  competitions(venueId?: number) {
    return venueId
      ? this.db.all('badminton', 'SELECT * FROM competition WHERE venue_id = ? ORDER BY id', [venueId])
      : this.db.all('badminton', 'SELECT * FROM competition ORDER BY id');
  }

  completedMatches(limit = 30, venueId?: number) {
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 30));
    return this.db.all('badminton',
      `SELECT * FROM game_match WHERE status = ?${venueId ? ' AND venue_id = ?' : ''} ORDER BY id DESC LIMIT ?`,
      venueId ? ['结束', venueId, safeLimit] : ['结束', safeLimit]);
  }

  setCourtStatus(id: number, status: string, note: string, venueId?: number) {
    const result = this.db.run('badminton', `UPDATE court_unit SET status = ?, note = ?, updated_ts = ? WHERE id = ?${venueId ? ' AND venue_id = ?' : ''}`,
      venueId ? [status, note, Date.now() / 1000, id, venueId] : [status, note, Date.now() / 1000, id]);
    if (!result.changes) throw new NotFoundException('场地不存在');
    return this.db.get(
      'badminton',
      `SELECT * FROM court_unit WHERE id = ?${venueId ? ' AND venue_id = ?' : ''}`,
      venueId ? [id, venueId] : [id],
    );
  }

  /** 跨馆聚合：各球馆的教练 + 场地空闲情况 */
  venuesOverview() {
    const courts = this.db.all('badminton', 'SELECT * FROM venue_court');
    const coaches = this.db.all('badminton', 'SELECT * FROM coach');
    return courts.map((c) => ({
      ...c,
      coachCount: coaches.filter((co) => (co).venue_id === c.id).length,
    }));
  }
}
