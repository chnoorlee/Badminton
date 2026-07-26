import { Text, View } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useCallback, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Network } from '@/network';

type Tab = 'overview' | 'orders' | 'coaches' | 'competitions';
interface CourtUnit { id: number; venue_id: number; no: number; status: string; note: string; }
interface Venue { id: number; name: string; price_per_hour: number; address: string; }
interface Summary { total: number; in_use: number; free: number; booked: number; revenue: number; }
interface Booking { id: number; venue_name: string; court_no: number; book_date: string; slot: string; booker: string; phone: string; amount: number; status: string; }
interface Coach { id: number; venue_id: number; name: string; level: string; specialty: string; status: string; }
interface Schedule { id: number; coach_name: string; class_date: string; slot: string; course_name: string; capacity: number; booked: number; }
interface Competition { id: number; name: string; category: string; status: string; start_time: string; registered: number; }
interface Match { id: number; side_a: string; side_b: string; games_a: number; games_b: number; winner: string; }

const TABS: Array<{ key: Tab; label: string }> = [
  { key: 'overview', label: '场馆' },
  { key: 'orders', label: '订单' },
  { key: 'coaches', label: '教练' },
  { key: 'competitions', label: '赛事' },
];
const COURT_STATES = ['空闲', '使用中', '已预定', '训练', '竞赛'];
const STATE_COLOR: Record<string, string> = {
  '空闲': '#22e0a1', '使用中': '#ff5a5f', '已预定': '#f5c84c', '训练': '#38bdf8', '竞赛': '#a78bfa',
};
const tomorrow = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10);

export default function VenueAdmin() {
  const [venueId, setVenueId] = useState(1);
  const [tab, setTab] = useState<Tab>('overview');
  const [venue, setVenue] = useState<Venue | null>(null);
  const [floor, setFloor] = useState<CourtUnit[]>([]);
  const [summary, setSummary] = useState<Summary>({ total: 0, in_use: 0, free: 0, booked: 0, revenue: 0 });
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [price, setPrice] = useState('');
  const [coachId, setCoachId] = useState(0);
  const [classDate, setClassDate] = useState(tomorrow());
  const [classSlot, setClassSlot] = useState('19:00-20:00');
  const [courseName, setCourseName] = useState('双打轮转训练');
  const [competitionName, setCompetitionName] = useState('');
  const [competitionCategory, setCompetitionCategory] = useState('混合双打');
  const [competitionTime, setCompetitionTime] = useState(tomorrow());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const authRes = await Network.request<{ merchant: { venueId: number } | null }>({
        url: '/api/auth/me', method: 'GET',
      });
      const activeVenueId = authRes.data?.merchant?.venueId;
      if (!activeVenueId) throw new Error('merchant authorization required');
      setVenueId(activeVenueId);
      const [venueRes, floorRes, summaryRes, bookingRes, coachRes, scheduleRes, compRes, matchRes] = await Promise.all([
        Network.request({ url: `/api/venue/courts/${activeVenueId}`, method: 'GET' }),
        Network.request({ url: '/api/venue/floor', method: 'GET' }),
        Network.request({ url: '/api/venue/summary', method: 'GET' }),
        Network.request({ url: '/api/venue/admin/bookings', method: 'GET' }),
        Network.request({ url: '/api/venue/coaches', method: 'GET' }),
        Network.request({ url: '/api/venue/admin/schedules', method: 'GET' }),
        Network.request({ url: '/api/venue/competitions', method: 'GET' }),
        Network.request({ url: '/api/venue/matches/completed', method: 'GET', data: { limit: 10 } }),
      ]);
      const venueData = (venueRes as { data: Venue }).data;
      const coachData = ((coachRes as { data: Coach[] }).data ?? []).filter((item) => item.venue_id === activeVenueId);
      setVenue(venueData);
      setPrice(String(venueData?.price_per_hour ?? ''));
      setFloor((floorRes as { data: CourtUnit[] }).data ?? []);
      setSummary((current) => (summaryRes as { data: Summary }).data ?? current);
      setBookings((bookingRes as { data: Booking[] }).data ?? []);
      setCoaches(coachData);
      setCoachId((current) => current || coachData[0]?.id || 0);
      setSchedules((scheduleRes as { data: Schedule[] }).data ?? []);
      setCompetitions((compRes as { data: Competition[] }).data ?? []);
      setMatches((matchRes as { data: Match[] }).data ?? []);
    } catch {
      setError('管理台数据加载失败，请检查后端服务');
    } finally {
      setLoading(false);
    }
  }, []);

  useDidShow(() => { void reload(); });

  const runAction = async (action: () => Promise<unknown>, title = '已保存') => {
    setSaving(true);
    try {
      await action();
      await Taro.showToast({ title, icon: 'success' });
      await reload();
    } catch (reason) {
      const message = (reason as { errMsg?: string })?.errMsg || '操作失败';
      await Taro.showToast({ title: message, icon: 'none' });
    } finally {
      setSaving(false);
    }
  };

  const chooseCourtState = (court: CourtUnit) => {
    void Taro.showActionSheet({
      itemList: COURT_STATES,
      success: ({ tapIndex }) => {
        const next = COURT_STATES[tapIndex];
        if (!next || next === court.status) return;
        void runAction(() => Network.request({
          url: `/api/venue/floor/${court.id}/status`, method: 'POST', data: { status: next, note: '' },
        }), `已设为${next}`);
      },
    });
  };

  const updateOrder = (booking: Booking, status: '已确认' | '已退款') => {
    const verb = status === '已确认' ? '核销' : '退款';
    void Taro.showModal({
      title: `${verb}订单`,
      content: `确认对 ${booking.booker} 的 ${booking.book_date} ${booking.slot} 订单执行${verb}？`,
      success: ({ confirm }) => {
        if (!confirm) return;
        void runAction(() => Network.request({
          url: `/api/venue/admin/bookings/${booking.id}/status`, method: 'POST', data: { status },
        }), `${verb}成功`);
      },
    });
  };

  return (
    <View className="dark sport-page min-h-screen bg-background px-4 pb-8 pt-4 text-foreground">
      <View className="mb-4 flex items-start justify-between">
        <View>
          <Text className="block text-xl font-black">{venue?.name ?? '场馆管理台'}</Text>
          <Text className="mt-1 block text-xs text-muted-foreground">场地、订单、排课与赛事一站管理</Text>
        </View>
        <Badge variant="secondary">商户端</Badge>
      </View>

      <View className="mb-4 grid grid-cols-4 gap-2 rounded-xl bg-muted/40 p-1.5">
        {TABS.map((item) => (
          <Button key={item.key} size="sm" variant={tab === item.key ? 'default' : 'ghost'} onClick={() => setTab(item.key)}>
            {item.label}
          </Button>
        ))}
      </View>

      {loading ? (
        <View className="space-y-3"><Skeleton className="h-24 w-full" /><Skeleton className="h-44 w-full" /><Skeleton className="h-32 w-full" /></View>
      ) : error ? (
        <Card><CardContent className="space-y-3 py-6 text-center"><Text className="block text-sm text-destructive">{error}</Text><Button onClick={() => void reload()}>重试</Button></CardContent></Card>
      ) : null}

      {!loading && !error && tab === 'overview' && (
        <View className="space-y-4">
          <View className="grid grid-cols-4 gap-2">
            {[
              ['场地', summary.total, 'text-foreground'], ['使用中', summary.in_use, 'text-destructive'],
              ['今日订单', summary.booked, 'text-amber-500'], ['营收', `¥${summary.revenue}`, 'text-emerald-400'],
            ].map(([label, value, color]) => (
              <Card key={String(label)} size="sm"><CardContent className="flex flex-col items-center p-2">
                <Text className={`text-lg font-black ${color}`}>{value}</Text><Text className="text-xs text-muted-foreground">{label}</Text>
              </CardContent></Card>
            ))}
          </View>

          <Card>
            <CardHeader><CardTitle>场地价格</CardTitle><CardDescription>用户端预订将立即使用新价格</CardDescription></CardHeader>
            <CardContent className="flex gap-2">
              <Input type="number" value={price} onInput={(event) => setPrice(event.detail.value)} placeholder="每小时价格" />
              <Button disabled={saving} onClick={() => void runAction(() => Network.request({
                url: `/api/venue/admin/${venueId}/price`, method: 'POST', data: { price: Number(price) },
              }))}>保存</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>场地实况</CardTitle><CardDescription>点击场地切换空闲、预定、训练等状态</CardDescription></CardHeader>
            <CardContent className="grid grid-cols-3 gap-2">
              {floor.map((court) => (
                <Button key={court.id} variant="outline" className="h-auto flex-col py-3" onClick={() => chooseCourtState(court)}>
                  <Text className="font-black">{court.no} 号场</Text>
                  <Text className="mt-1 text-xs" style={{ color: STATE_COLOR[court.status] ?? '#94a3b8' }}>● {court.status}</Text>
                </Button>
              ))}
            </CardContent>
          </Card>
        </View>
      )}

      {!loading && !error && tab === 'orders' && (
        <View className="space-y-3">
          {bookings.length === 0 && <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">暂无预订订单</CardContent></Card>}
          {bookings.map((booking) => (
            <Card key={booking.id} size="sm">
              <CardHeader>
                <CardTitle className="flex items-center justify-between"><Text>{booking.booker} · {booking.court_no} 号场</Text><Badge variant="outline">{booking.status}</Badge></CardTitle>
                <CardDescription>{booking.book_date} {booking.slot} · {booking.phone || '未留电话'}</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <Text className="font-black text-primary">¥{booking.amount}</Text>
                <View className="flex gap-2">
                  {booking.status === '已支付' && <Button size="sm" onClick={() => updateOrder(booking, '已确认')}>核销</Button>}
                  {['已支付', '已确认'].includes(booking.status) && <Button size="sm" variant="outline" onClick={() => updateOrder(booking, '已退款')}>退款</Button>}
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
      )}

      {!loading && !error && tab === 'coaches' && (
        <View className="space-y-4">
          <Card>
            <CardHeader><CardTitle>新增排课</CardTitle><CardDescription>选择教练并设置课程时段</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              <View className="flex flex-wrap gap-2">{coaches.map((coach) => <Button key={coach.id} size="sm" variant={coachId === coach.id ? 'default' : 'outline'} onClick={() => setCoachId(coach.id)}>{coach.name}</Button>)}</View>
              <Input value={courseName} onInput={(event) => setCourseName(event.detail.value)} placeholder="课程名称" />
              <View className="grid grid-cols-2 gap-2"><Input value={classDate} onInput={(event) => setClassDate(event.detail.value)} placeholder="2026-07-25" /><Input value={classSlot} onInput={(event) => setClassSlot(event.detail.value)} placeholder="19:00-20:00" /></View>
              <Button className="w-full" disabled={saving || !coachId} onClick={() => void runAction(() => Network.request({
                url: '/api/venue/admin/schedules', method: 'POST', data: { coach_id: coachId, venue_id: venueId, class_date: classDate, slot: classSlot, course_name: courseName, capacity: 6 },
              }), '排课成功')}>添加课程</Button>
            </CardContent>
          </Card>
          {coaches.map((coach) => <Card key={coach.id} size="sm"><CardHeader><CardTitle>{coach.name} · {coach.level}</CardTitle><CardDescription>{coach.specialty} · {coach.status}</CardDescription></CardHeader></Card>)}
          {schedules.map((schedule) => <Card key={schedule.id} size="sm"><CardContent className="flex items-center justify-between"><View><Text className="block font-bold">{schedule.course_name}</Text><Text className="text-xs text-muted-foreground">{schedule.coach_name} · {schedule.class_date} {schedule.slot}</Text></View><Badge variant="secondary">{schedule.booked}/{schedule.capacity}</Badge></CardContent></Card>)}
        </View>
      )}

      {!loading && !error && tab === 'competitions' && (
        <View className="space-y-4">
          <Card>
            <CardHeader><CardTitle>创建馆内赛事</CardTitle><CardDescription>创建后可在裁判台关联对局</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              <Input value={competitionName} onInput={(event) => setCompetitionName(event.detail.value)} placeholder="赛事名称" />
              <View className="grid grid-cols-2 gap-2"><Input value={competitionCategory} onInput={(event) => setCompetitionCategory(event.detail.value)} placeholder="项目" /><Input value={competitionTime} onInput={(event) => setCompetitionTime(event.detail.value)} placeholder="开赛日期" /></View>
              <Button className="w-full" disabled={saving || !competitionName.trim()} onClick={() => void runAction(async () => {
                await Network.request({ url: '/api/venue/admin/competitions', method: 'POST', data: { name: competitionName, category: competitionCategory, start_time: competitionTime } });
                setCompetitionName('');
              }, '赛事已创建')}>创建赛事</Button>
            </CardContent>
          </Card>
          {competitions.map((competition) => <Card key={competition.id} size="sm"><CardContent className="flex items-center justify-between"><View><Text className="block font-bold">{competition.name}</Text><Text className="text-xs text-muted-foreground">{competition.category} · {competition.start_time || '待定'}</Text></View><Badge variant="outline">{competition.status} · {competition.registered || 0}人</Badge></CardContent></Card>)}
          {matches.length > 0 && <View><Text className="mb-2 block text-sm font-bold text-muted-foreground">最近完赛</Text>{matches.slice(0, 5).map((match) => <Card key={match.id} size="sm" className="mb-2"><CardContent className="flex justify-between"><Text>{match.side_a} vs {match.side_b}</Text><Text className="font-bold text-primary">{match.games_a}-{match.games_b} · {match.winner}</Text></CardContent></Card>)}</View>}
        </View>
      )}
    </View>
  );
}
