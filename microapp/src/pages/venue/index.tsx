import { ScrollView, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useLoad, useShareAppMessage } from '@tarojs/taro';
import { useCallback, useRef, useState } from 'react';
import { SportBottomNav } from '@/components/app/sport-navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Network } from '@/network';
import { PaymentIntent, runPayment } from '@/utils/douyin-pay';

interface Court {
  id: number;
  name: string;
  distance_km: number;
  price_per_hour: number;
  rating: number;
  tags: string;
  open_slot: string | null;
  avg_rank: number;
  recommendScore?: number;
}

interface SlotResponse {
  venue: Court;
  bookDate: string;
  courts: Array<{ no: number; slots: Array<{ slot: string; available: boolean }> }>;
}

interface Booking {
  id: number;
  venue_id: number;
  venue_name: string;
  court_no: number;
  book_date: string;
  slot: string;
  booker: string;
  amount: number;
  status: string;
}

interface PlaySession {
  id: number;
  venue_id: number;
  venue_name: string;
  title: string;
  play_date: string;
  slot: string;
  level: string;
  capacity: number;
  joined: number;
  status: string;
}

interface CourtPresence {
  id: number;
  side: 'A' | 'B';
  position: number;
  user_name: string;
  badminton_years: number;
}

interface LiveCourt {
  id: number;
  no: number;
  status: string;
  note?: string | null;
  play_mode: string | null;
  players: CourtPresence[];
}

type Section = 'venues' | 'orders' | 'sessions';

const USER_ID = 'local-user';
const two = (value: number) => String(value).padStart(2, '0');
const dateValue = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
};

const DATE_OPTIONS = [0, 1, 2].map((offset) => ({
  value: dateValue(offset),
  label: offset === 0 ? '今天' : offset === 1 ? '明天' : '后天',
}));

function LiveCourtCard({ court }: { court: LiveCourt }) {
  return (
    <View className="sport-court-surface relative min-h-44 overflow-hidden rounded-2xl border border-white/20 p-4 shadow-[0_16px_36px_rgba(0,0,0,0.2)]">
      <View className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-white/55" />
      <View className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-white/40" />
      <View className="relative flex items-start justify-between"><Badge variant="secondary">{court.no} 号场</Badge><Badge variant={court.players.length ? 'default' : 'outline'}>{court.play_mode || court.status}</Badge></View>
      {court.players.length ? (
        <View className="relative mt-5 grid grid-cols-2 gap-y-5">
          {court.players.map((player) => (
            <View key={player.id} className="flex flex-col items-center gap-1">
              <View className="flex size-9 items-center justify-center rounded-full bg-card text-foreground ring-2 ring-white/25"><Text className="text-xs font-black">{[...player.user_name][0]}</Text></View>
              <Text className="text-xs font-bold text-white">{player.user_name}</Text>
              <Text className="text-xs text-white/65">{player.side}组 · {player.badminton_years}年</Text>
            </View>
          ))}
        </View>
      ) : <View className="flex min-h-24 items-center justify-center"><Text className="text-center text-xs text-white/65">{court.status === '空闲' ? '当前空场' : court.note || '当前暂无人员名单'}</Text></View>}
    </View>
  );
}

export default function VenuePage() {
  const [section, setSection] = useState<Section>('venues');
  const [courts, setCourts] = useState<Court[]>([]);
  const [sort, setSort] = useState<'recommend' | 'distance' | 'price'>('recommend');
  const [selected, setSelected] = useState<Court | null>(null);
  const [bookDate, setBookDate] = useState(DATE_OPTIONS[0].value);
  const [slots, setSlots] = useState<SlotResponse | null>(null);
  const [picked, setPicked] = useState<{ courtNo: number; slot: string } | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [booker, setBooker] = useState('羽球用户');
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<Booking[]>([]);
  const [sessions, setSessions] = useState<PlaySession[]>([]);
  const [liveCourts, setLiveCourts] = useState<LiveCourt[]>([]);
  const [sessionTitle, setSessionTitle] = useState('今晚双打缺人');
  const [locationText, setLocationText] = useState('点击获取附近场馆');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const initialCourtId = useRef<number | null>(null);

  useLoad((params) => {
    initialCourtId.current = params.id ? Number(params.id) : null;
  });

  useShareAppMessage(() => ({
    title: selected ? `${selected.name}｜一起约场打球` : '羽球门户｜附近场馆约球',
    path: selected ? `/pages/venue/index?id=${selected.id}` : '/pages/venue/index',
  }));

  const loadSlots = useCallback(async (court: Court, date: string) => {
    setLoading(true);
    setPicked(null);
    setBookingOpen(false);
    try {
      const response = await Network.request({
        url: `/api/venue/courts/${court.id}/slots`,
        method: 'GET',
        data: { date },
      });
      setSlots((response as { data: SlotResponse }).data);
    } catch {
      setSlots(null);
      setError('场地档期加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCourts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await Network.request({ url: '/api/venue/courts/recommend', method: 'GET' });
      const list = (response as { data: Court[] }).data ?? [];
      setCourts(list);
      const target = list.find((court) => court.id === initialCourtId.current);
      if (target) {
        setSelected(target);
        void loadSlots(target, bookDate);
        initialCourtId.current = null;
      }
    } catch {
      setCourts([]);
      setError('场馆数据没有加载出来，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [bookDate, loadSlots]);

  const loadLiveCourts = useCallback(async (venueId = 1) => {
    try {
      const response = await Network.request({
        url: '/api/venue/live-courts',
        method: 'GET',
        data: { venue_id: venueId },
      });
      setLiveCourts((response as { data: { courts: LiveCourt[] } }).data?.courts ?? []);
    } catch {
      setLiveCourts([]);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    try {
      const response = await Network.request({
        url: '/api/venue/bookings',
        method: 'GET',
        data: { user_id: USER_ID },
      });
      setOrders((response as { data: Booking[] }).data ?? []);
    } catch {
      setOrders([]);
    }
  }, []);

  const loadSessions = useCallback(async () => {
    try {
      const response = await Network.request({ url: '/api/venue/sessions', method: 'GET' });
      setSessions((response as { data: PlaySession[] }).data ?? []);
    } catch {
      setSessions([]);
    }
  }, []);

  useDidShow(() => {
    void loadCourts();
    void loadOrders();
    void loadSessions();
    void loadLiveCourts();
  });

  const locate = async () => {
    setLocationText('正在定位…');
    try {
      await Taro.getLocation({ type: 'gcj02' });
      setLocationText('已按当前位置推荐');
      setSort('distance');
    } catch {
      setLocationText('未授权定位，显示默认城市');
    }
  };

  const openCourt = (court: Court) => {
    setSelected(court);
    setBookDate(DATE_OPTIONS[0].value);
    void loadSlots(court, DATE_OPTIONS[0].value);
    void loadLiveCourts(court.id);
  };

  const changeDate = (date: string) => {
    setBookDate(date);
    if (selected) void loadSlots(selected, date);
  };

  const createBooking = async () => {
    if (!selected || !picked || !booker.trim() || bookingSubmitting) return;
    setBookingSubmitting(true);
    try {
      const response = await Network.request({
        url: '/api/venue/bookings',
        method: 'POST',
        data: {
          venue_id: selected.id,
          court_no: picked.courtNo,
          book_date: bookDate,
          slot: picked.slot,
          booker: booker.trim(),
          phone: phone.trim(),
          user_id: USER_ID,
        },
      });
      const booking = (response as { data: Booking }).data;
      await Taro.showModal({
        title: '已锁定场地',
        content: `${booking.venue_name} ${booking.court_no}号场\n${booking.book_date} ${booking.slot}\n待支付 ¥${booking.amount}`,
        confirmText: '查看订单',
        showCancel: false,
      });
      await loadOrders();
      setBookingOpen(false);
      setSelected(null);
      setSection('orders');
    } catch {
      void Taro.showToast({ title: '该时段不可预订，请刷新重试', icon: 'none' });
    } finally {
      setBookingSubmitting(false);
    }
  };

  const updateOrder = async (booking: Booking, action: 'pay' | 'cancel') => {
    try {
      if (action === 'pay') {
        const intentResponse = await Network.request<PaymentIntent>({
          url: `/api/venue/bookings/${booking.id}/payment-intent`,
          method: 'POST',
        });
        const intent = intentResponse.data;
        const paymentResult = await runPayment(intent);
        await Network.request({
          url: `/api/venue/bookings/${booking.id}/pay`,
          method: 'POST',
          data: {
            paymentRef: paymentResult.paymentRef,
            orderId: intent.orderInfo?.order_id,
          },
        });
      } else {
        await Network.request({
          url: `/api/venue/bookings/${booking.id}/cancel`,
          method: 'POST',
        });
      }
      await loadOrders();
      void Taro.showToast({ title: action === 'pay' ? '支付成功' : '订单已取消', icon: 'success' });
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : '订单状态更新失败';
      void Taro.showToast({ title: message, icon: 'none' });
    }
  };

  const createSession = async () => {
    const venue = courts[0];
    if (!venue || !sessionTitle.trim()) return;
    try {
      await Network.request({
        url: '/api/venue/sessions',
        method: 'POST',
        data: {
          venue_id: venue.id,
          title: sessionTitle,
          play_date: DATE_OPTIONS[0].value,
          slot: '20:00-22:00',
          level: '中级',
          capacity: 4,
          owner_id: USER_ID,
        },
      });
      setSessionTitle('今晚双打缺人');
      await loadSessions();
      void Taro.showToast({ title: '约球已发布', icon: 'success' });
    } catch {
      void Taro.showToast({ title: '发布失败', icon: 'none' });
    }
  };

  const joinSession = async (session: PlaySession) => {
    try {
      await Network.request({ url: `/api/venue/sessions/${session.id}/join`, method: 'POST' });
      await loadSessions();
      void Taro.showToast({ title: '加入成功', icon: 'success' });
    } catch {
      void Taro.showToast({ title: '活动已满员', icon: 'none' });
    }
  };

  const sorted = [...courts].sort((left, right) => {
    if (sort === 'price') return left.price_per_hour - right.price_per_hour;
    if (sort === 'distance') return left.distance_km - right.distance_km;
    return (right.recommendScore ?? 0) - (left.recommendScore ?? 0);
  });

  if (selected) {
    return (
      <View className="dark sport-page min-h-screen bg-background px-4 py-4 text-foreground">
        <Button variant="ghost" size="sm" onClick={() => setSelected(null)}><Text>← 返回场馆列表</Text></Button>
        <Card className="mt-3">
          <CardHeader>
            <View className="flex items-start justify-between gap-3">
              <View className="flex-1">
                <CardTitle className="text-xl font-black">{selected.name}</CardTitle>
                <CardDescription className="mt-1">{selected.tags} · {selected.distance_km}km · ⭐ {selected.rating}</CardDescription>
              </View>
              <Text className="text-xl font-black text-primary">¥{selected.price_per_hour}/h</Text>
            </View>
          </CardHeader>
        </Card>

        <Card className="mt-4">
          <CardHeader><View className="flex items-start justify-between gap-3"><View><CardTitle className="font-black">实时场地情况</CardTitle><CardDescription>现场状态会随场馆端更新；可直接看见单打或双打对阵。</CardDescription></View><Button size="sm" variant="outline" onClick={() => void loadLiveCourts(selected.id)}><Text>刷新</Text></Button></View></CardHeader>
          <CardContent className="flex flex-col gap-3">{liveCourts.slice(0, 4).map((court) => <LiveCourtCard key={court.id} court={court} />)}</CardContent>
          <CardFooter className="grid grid-cols-2 gap-2"><Button size="sm" variant="outline" onClick={() => void Taro.navigateTo({ url: '/pages/community/index?section=%E5%9C%BA%E9%A6%86%E8%AF%84%E4%BB%B7' })}><Text>场馆评价</Text></Button><Button size="sm" onClick={() => void Taro.navigateTo({ url: `/pages/matchmaking/index?venue_id=${selected.id}&venue_name=${encodeURIComponent(selected.name)}` })}><Text>去找场上对手</Text></Button></CardFooter>
        </Card>

        <View className="mt-5 flex gap-2">
          {DATE_OPTIONS.map((date) => (
            <Button key={date.value} size="sm" variant={bookDate === date.value ? 'default' : 'secondary'} onClick={() => changeDate(date.value)}>
              <Text>{date.label}</Text>
            </Button>
          ))}
        </View>

        {loading ? <View className="mt-4 flex flex-col gap-2"><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></View> : null}
        <View className="mt-4 flex flex-col gap-3">
          {(slots?.courts ?? []).map((court) => (
            <Card key={court.no} size="sm">
              <CardHeader>
                <CardTitle className="font-bold">{court.no} 号场</CardTitle>
                <CardDescription>选择可预订时段</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2">
                {court.slots.map((item) => {
                  const active = picked?.courtNo === court.no && picked.slot === item.slot;
                  return (
                    <Button
                      key={item.slot}
                      size="sm"
                      variant={active ? 'default' : 'outline'}
                      disabled={!item.available}
                      onClick={() => {
                        if (!item.available) return;
                        setPicked({ courtNo: court.no, slot: item.slot });
                        setBookingOpen(true);
                      }}
                    >
                      <Text>{item.available ? item.slot : `${item.slot} 已订`}</Text>
                    </Button>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </View>

        <Dialog open={bookingOpen ? Boolean(picked) : false} onOpenChange={setBookingOpen}>
          <DialogContent className="mx-4">
            <DialogHeader>
              <DialogTitle><Text>确认预订</Text></DialogTitle>
              <DialogDescription><Text>{picked ? `${picked.courtNo}号场 · ${bookDate} · ${picked.slot}` : '选择场地时段'}</Text></DialogDescription>
            </DialogHeader>
            <FieldGroup className="gap-3">
              <Field>
                <FieldLabel><Text>联系人</Text></FieldLabel>
                <Input value={booker} onInput={(event) => setBooker(event.detail.value)} placeholder="请输入联系人" disabled={bookingSubmitting} />
                {!booker.trim() ? <FieldDescription><Text>联系人不能为空</Text></FieldDescription> : null}
              </Field>
              <Field>
                <FieldLabel><Text>联系电话（选填）</Text></FieldLabel>
                <Input value={phone} onInput={(event) => setPhone(event.detail.value)} type="number" placeholder="用于接收场馆通知" disabled={bookingSubmitting} />
              </Field>
            </FieldGroup>
            <DialogFooter className="items-center justify-between">
              <Text className="font-black">合计 ¥{selected.price_per_hour}</Text>
              <View className="flex gap-2">
                <Button variant="outline" disabled={bookingSubmitting} onClick={() => setBookingOpen(false)}><Text>取消</Text></Button>
                <Button disabled={!booker.trim() || bookingSubmitting} onClick={() => void createBooking()}><Text>{bookingSubmitting ? '锁定中…' : '锁定场地'}</Text></Button>
              </View>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </View>
    );
  }

  return (
    <View className="dark sport-page min-h-screen bg-background pb-28 text-foreground">
      <View className="px-4 pb-3 pt-4">
        <View className="flex items-end justify-between"><View><Text className="block text-xl font-black">场馆约球</Text><Text className="mt-0.5 block text-xs text-muted-foreground">查空场、看实况，也可以按球龄找球友</Text></View><Button size="sm" onClick={() => void Taro.navigateTo({ url: '/pages/matchmaking/index' })}><Text>附近球友 →</Text></Button></View>
        <View className="mt-3 grid grid-cols-3 gap-2">
          {([
            ['venues', '找场馆'],
            ['orders', '我的订单'],
            ['sessions', '约球组队'],
          ] as Array<[Section, string]>).map(([key, label]) => (
            <Button key={key} size="sm" variant={section === key ? 'default' : 'secondary'} onClick={() => setSection(key)}><Text>{label}</Text></Button>
          ))}
        </View>
      </View>

      {section === 'venues' ? (
        <View className="px-4 pb-6">
          <Button variant="outline" className="w-full justify-between" onClick={() => void locate()}>
            <Text>📍 {locationText}</Text><Text>定位</Text>
          </Button>
          <View className="mt-3 flex gap-2">
            {([
              ['recommend', '智能推荐'],
              ['distance', '距离最近'],
              ['price', '价格最低'],
            ] as Array<[typeof sort, string]>).map(([key, label]) => (
              <Badge key={key} variant={sort === key ? 'default' : 'secondary'} onClick={() => setSort(key)}>{label}</Badge>
            ))}
          </View>
          {liveCourts.length ? (
            <Card className="mt-4">
              <CardHeader><View className="flex items-start justify-between gap-3"><View><CardTitle className="font-black">附近场馆实时场地图</CardTitle><CardDescription>绿色场地图展示当前队伍和对手。</CardDescription></View><Badge variant="secondary">实时</Badge></View></CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">{liveCourts.slice(0, 2).map((court) => <LiveCourtCard key={court.id} court={court} />)}</CardContent>
            </Card>
          ) : null}
          <View className="mt-4 flex flex-col gap-3">
            {sorted.map((court) => (
              <Card key={court.id} onClick={() => openCourt(court)} hoverClass="scale-[0.99] opacity-90">
                <CardHeader>
                  <View className="flex items-start justify-between gap-3">
                    <View className="min-w-0 flex-1">
                      <CardTitle className="font-black">{court.name}</CardTitle>
                      <CardDescription className="mt-1">{court.tags}</CardDescription>
                    </View>
                    <Text className="text-lg font-black text-primary">¥{court.price_per_hour}/h</Text>
                  </View>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  <Badge variant="secondary">{court.distance_km}km</Badge>
                  <Badge variant="secondary">⭐ {court.rating}</Badge>
                  <Badge variant="outline">{court.open_slot || '查看档期'}</Badge>
                </CardContent>
              </Card>
            ))}
            {loading ? <><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /></> : null}
            {!loading && error ? <Card><CardHeader><CardTitle>场馆加载失败</CardTitle><CardDescription>{error}</CardDescription><Button className="mt-2" onClick={() => void loadCourts()}><Text>重新加载</Text></Button></CardHeader></Card> : null}
          </View>
        </View>
      ) : null}

      {section === 'orders' ? (
        <View className="flex flex-col gap-3 px-4 pb-6">
          {orders.map((order) => (
            <Card key={order.id} size="sm">
              <CardHeader>
                <View className="flex items-start justify-between gap-3">
                  <View>
                    <CardTitle className="font-bold">{order.venue_name} · {order.court_no}号场</CardTitle>
                    <CardDescription className="mt-1">{order.book_date} {order.slot}</CardDescription>
                  </View>
                  <Badge variant={order.status === '已取消' ? 'outline' : 'secondary'}>{order.status}</Badge>
                </View>
              </CardHeader>
              <CardFooter className="justify-between">
                <Text className="font-black">¥{order.amount}</Text>
                <View className="flex gap-2">
                  {order.status === '待支付' ? <Button size="sm" onClick={() => void updateOrder(order, 'pay')}><Text>立即支付</Text></Button> : null}
                  {order.status !== '已取消' ? <Button size="sm" variant="outline" onClick={() => void updateOrder(order, 'cancel')}><Text>取消</Text></Button> : null}
                </View>
              </CardFooter>
            </Card>
          ))}
          {!orders.length ? <Card><CardHeader><CardTitle>还没有订单</CardTitle><CardDescription>去找一个合适的场馆，选时段完成预订。</CardDescription><Button className="mt-2" onClick={() => setSection('venues')}><Text>去订场</Text></Button></CardHeader></Card> : null}
        </View>
      ) : null}

      {section === 'sessions' ? (
        <View className="flex flex-col gap-4 px-4 pb-6">
          <Card>
            <CardHeader><CardTitle className="font-black">发起约球</CardTitle><CardDescription>默认今天 20:00，在推荐场馆招募中级双打球友。</CardDescription></CardHeader>
            <CardContent className="flex gap-2"><Input value={sessionTitle} onInput={(event) => setSessionTitle(event.detail.value)} className="flex-1" /><Button size="lg" onClick={() => void createSession()}><Text>发布</Text></Button></CardContent>
          </Card>
          {sessions.map((session) => (
            <Card key={session.id} size="sm">
              <CardHeader>
                <View className="flex justify-between gap-3">
                  <View><CardTitle className="font-bold">{session.title}</CardTitle><CardDescription className="mt-1">{session.venue_name} · {session.play_date} {session.slot}</CardDescription></View>
                  <Badge variant="secondary">{session.level}</Badge>
                </View>
              </CardHeader>
              <CardFooter className="justify-between"><Text className="text-sm">{session.joined}/{session.capacity} 人</Text><Button size="sm" onClick={() => void joinSession(session)}><Text>加入约球</Text></Button></CardFooter>
            </Card>
          ))}
        </View>
      ) : null}
      <SportBottomNav active="venue" />
    </View>
  );
}
