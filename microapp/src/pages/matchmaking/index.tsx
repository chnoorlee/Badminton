import { ScrollView, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useLoad, useShareAppMessage } from '@tarojs/taro';
import { useRef, useState } from 'react';
import { SportBottomNav } from '@/components/app/sport-navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Network } from '@/network';

interface MatchProfile {
  user_id: string;
  nickname: string;
  badminton_years: number;
  level: string;
  distance_km: number;
  avatar_text: string;
  douyin_id: string;
}

interface RoomMember extends MatchProfile { side: 'A' | 'B'; seat: number }

interface MatchRoom {
  id: number;
  venue_id: number;
  venue_name: string;
  capacity: number;
  joined: number;
  level: string;
  min_years: number;
  max_years: number;
  members: RoomMember[];
}

type Section = 'nearby' | 'rooms';

function RoomCourt({ room }: { room: MatchRoom }) {
  const seats = Array.from({ length: room.capacity }, (_, index) => {
    const side = index < room.capacity / 2 ? 'A' : 'B';
    const seat = (index % (room.capacity / 2)) + 1;
    return room.members.find((member) => member.side === side && member.seat === seat);
  });
  return (
    <View className="relative grid min-h-44 grid-cols-2 overflow-hidden rounded-xl border border-primary/40 bg-primary/10 p-3">
      <View className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-primary/50" />
      <View className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-primary/30" />
      {seats.map((member, index) => (
        <View key={`${index}-${member?.user_id || 'empty'}`} className="flex items-center justify-center">
          {member ? (
            <View className="flex flex-col items-center gap-1">
              <Avatar size="lg"><AvatarFallback>{member.avatar_text}</AvatarFallback></Avatar>
              <Text className="text-xs font-bold">{member.nickname}</Text>
              <Text className="text-xs text-muted-foreground">球龄 {member.badminton_years} 年</Text>
            </View>
          ) : (
            <View className="flex size-10 items-center justify-center rounded-full border border-dashed border-primary/50">
              <Text className="text-lg text-primary">+</Text>
            </View>
          )}
        </View>
      ))}
      <Badge className="absolute left-2 top-2" variant="secondary">A 组</Badge>
      <Badge className="absolute right-2 top-2" variant="secondary">B 组</Badge>
    </View>
  );
}

export default function MatchmakingPage() {
  const [section, setSection] = useState<Section>('nearby');
  const [profile, setProfile] = useState<MatchProfile | null>(null);
  const [nickname, setNickname] = useState('羽球用户');
  const [years, setYears] = useState('1.5');
  const [level, setLevel] = useState('中级');
  const [capacity, setCapacity] = useState(4);
  const [venueId, setVenueId] = useState(1);
  const [venueName, setVenueName] = useState('当前场馆');
  const venueIdRef = useRef(1);
  const [players, setPlayers] = useState<MatchProfile[]>([]);
  const [rooms, setRooms] = useState<MatchRoom[]>([]);
  const [loading, setLoading] = useState(false);

  useLoad((params) => {
    const nextVenueId = Number(params.venue_id);
    if (Number.isFinite(nextVenueId) && nextVenueId > 0) {
      venueIdRef.current = nextVenueId;
      setVenueId(nextVenueId);
    }
    if (typeof params.venue_name === 'string' && params.venue_name) setVenueName(decodeURIComponent(params.venue_name));
  });

  useShareAppMessage(() => ({ title: `${venueName}｜按球龄找对手`, path: `/pages/matchmaking/index?venue_id=${venueId}&venue_name=${encodeURIComponent(venueName)}` }));

  const load = async () => {
    setLoading(true);
    try {
      const [profileResponse, playerResponse, roomResponse] = await Promise.all([
        Network.request({ url: '/api/venue/matchmaking/profile', method: 'GET' }),
        Network.request({ url: '/api/venue/matchmaking/nearby', method: 'GET' }),
        Network.request({ url: '/api/venue/matchmaking/rooms', method: 'GET', data: { venue_id: venueIdRef.current } }),
      ]);
      const nextProfile = (profileResponse as { data: MatchProfile }).data;
      setProfile(nextProfile);
      setNickname(nextProfile.nickname);
      setYears(String(nextProfile.badminton_years));
      setLevel(nextProfile.level);
      setPlayers((playerResponse as { data: MatchProfile[] }).data ?? []);
      setRooms((roomResponse as { data: MatchRoom[] }).data ?? []);
    } catch {
      void Taro.showToast({ title: '球友数据加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  useDidShow(() => { void load(); });

  const saveProfile = async () => {
    const badmintonYears = Number(years);
    if (!Number.isFinite(badmintonYears) || badmintonYears < 0 || badmintonYears > 60) {
      void Taro.showToast({ title: '请填写正确球龄', icon: 'none' });
      return;
    }
    try {
      const response = await Network.request({
        url: '/api/venue/matchmaking/profile',
        method: 'POST',
        data: { nickname, badminton_years: badmintonYears, level },
      });
      setProfile((response as { data: MatchProfile }).data);
      await load();
      void Taro.showToast({ title: '球龄资料已保存', icon: 'success' });
    } catch {
      void Taro.showToast({ title: '保存失败', icon: 'none' });
    }
  };

  const invite = async (player: MatchProfile) => {
    try {
      await Network.request({ url: `/api/venue/matchmaking/invite/${player.user_id}`, method: 'POST' });
      void Taro.showToast({ title: `已邀请 ${player.nickname}`, icon: 'success' });
    } catch {
      void Taro.showToast({ title: '邀请发送失败', icon: 'none' });
    }
  };

  const handleRoomResult = async (response: { data: { matched?: boolean; created?: boolean; room: MatchRoom } }) => {
    const result = response.data;
    if (result.matched) {
      const teams = result.room.members.map((member) => `${member.side}组 ${member.nickname}`).join('\n');
      await Taro.showModal({
        title: '匹配成功',
        content: `${result.room.venue_name}\n${teams}\n房间已从招募列表移除。`,
        showCancel: false,
      });
    } else {
      void Taro.showToast({ title: result.created ? '已创建匹配房' : '已加入房间', icon: 'success' });
    }
    await load();
  };

  const autoMatch = async () => {
    try {
      const response = await Network.request({
        url: '/api/venue/matchmaking/auto',
        method: 'POST',
        data: { capacity, level, venue_id: venueIdRef.current },
      });
      await handleRoomResult(response as { data: { matched?: boolean; created?: boolean; room: MatchRoom } });
    } catch {
      void Taro.showToast({ title: '自动匹配失败', icon: 'none' });
    }
  };

  const createRoom = async () => {
    try {
      await Network.request({
        url: '/api/venue/matchmaking/rooms',
        method: 'POST',
        data: { capacity, level, venue_id: venueIdRef.current },
      });
      setSection('rooms');
      await load();
      void Taro.showToast({ title: '匹配房已创建', icon: 'success' });
    } catch {
      void Taro.showToast({ title: '房间创建失败', icon: 'none' });
    }
  };

  const joinRoom = async (room: MatchRoom) => {
    try {
      const response = await Network.request({ url: `/api/venue/matchmaking/rooms/${room.id}/join`, method: 'POST' });
      await handleRoomResult(response as { data: { matched?: boolean; room: MatchRoom } });
    } catch {
      await load();
      void Taro.showToast({ title: '房间刚刚完成匹配', icon: 'none' });
    }
  };

  return (
    <View className="dark sport-page min-h-screen bg-background px-4 pb-28 pt-4 text-foreground">
      <View className="flex items-end justify-between">
        <View><Text className="block text-xl font-black">附近球友</Text><Text className="mt-0.5 block text-xs text-muted-foreground">{venueName} · 不看积分，先按真实球龄和距离匹配</Text></View>
        {profile ? <Badge variant="secondary">球龄 {profile.badminton_years} 年</Badge> : null}
      </View>

      <ToggleGroup value={section} onValueChange={(value) => value && setSection(value as Section)} variant="outline" spacing={2} className="mt-4 grid w-full grid-cols-2">
        <ToggleGroupItem value="nearby"><Text>附近的人</Text></ToggleGroupItem>
        <ToggleGroupItem value="rooms"><Text>循环匹配房</Text></ToggleGroupItem>
      </ToggleGroup>

      <Card className="mt-4">
        <CardHeader><CardTitle className="font-black">我的匹配资料</CardTitle><CardDescription>球龄由你填写；这里暂不展示积分。</CardDescription></CardHeader>
        <CardContent>
          <FieldGroup className="gap-3">
            <Field><FieldLabel><Text>昵称</Text></FieldLabel><Input value={nickname} onInput={(event) => setNickname(event.detail.value)} /></Field>
            <Field><FieldLabel><Text>球龄（年）</Text></FieldLabel><Input type="digit" value={years} onInput={(event) => setYears(event.detail.value)} /><FieldDescription><Text>填写持续在羽毛球场活动的时间，可使用 0.5 年。</Text></FieldDescription></Field>
            <Field orientation="horizontal"><FieldTitle><Text>水平</Text></FieldTitle><ToggleGroup value={level} onValueChange={(value) => value && setLevel(value as string)} variant="outline" spacing={1}>{['新手', '中级', '高级'].map((item) => <ToggleGroupItem key={item} value={item} size="sm"><Text>{item}</Text></ToggleGroupItem>)}</ToggleGroup></Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end"><Button size="sm" onClick={() => void saveProfile()}><Text>保存资料</Text></Button></CardFooter>
      </Card>

      {section === 'nearby' ? (
        <View className="mt-4 flex flex-col gap-3">
          <Text className="text-sm font-bold">点头像即可一键约球</Text>
          {players.map((player) => (
            <Card key={player.user_id} size="sm">
              <CardHeader>
                <View className="flex items-center gap-3">
                  <Avatar size="lg" onClick={() => void invite(player)}><AvatarFallback>{player.avatar_text}</AvatarFallback></Avatar>
                  <View className="min-w-0 flex-1"><CardTitle className="font-bold">{player.nickname}</CardTitle><CardDescription>{player.distance_km}km · 球龄 {player.badminton_years} 年</CardDescription></View>
                  <Badge variant="secondary">{player.level}</Badge>
                </View>
              </CardHeader>
              <CardFooter className="justify-between"><Text className="text-xs text-muted-foreground">抖音号 {player.douyin_id || '未公开'}</Text><Button size="sm" onClick={() => void invite(player)}><Text>一键约球</Text></Button></CardFooter>
            </Card>
          ))}
        </View>
      ) : (
        <View className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader><CardTitle className="font-black">一键自动匹配</CardTitle><CardDescription>优先加入球龄接近的房间；满员后房间会立即从列表消失。</CardDescription></CardHeader>
            <CardContent><Field orientation="horizontal"><FieldTitle><Text>人数</Text></FieldTitle><ToggleGroup value={String(capacity)} onValueChange={(value) => value && setCapacity(Number(value))} variant="outline" spacing={2}><ToggleGroupItem value="2"><Text>2 人单打</Text></ToggleGroupItem><ToggleGroupItem value="4"><Text>4 人双打</Text></ToggleGroupItem></ToggleGroup></Field></CardContent>
            <CardFooter className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => void createRoom()}><Text>创建房间</Text></Button><Button onClick={() => void autoMatch()}><Text>自动匹配</Text></Button></CardFooter>
          </Card>
          {rooms.map((room) => (
            <Card key={room.id}>
              <CardHeader><View className="flex items-start justify-between gap-3"><View><CardTitle className="font-black">{room.capacity === 2 ? '单打' : '双打'} · {room.venue_name}</CardTitle><CardDescription>球龄 {room.min_years}–{room.max_years} 年 · {room.level}</CardDescription></View><Badge>{room.joined}/{room.capacity}</Badge></View></CardHeader>
              <CardContent><RoomCourt room={room} /></CardContent>
              <CardFooter className="justify-end"><Button size="sm" onClick={() => void joinRoom(room)}><Text>加入这个房间</Text></Button></CardFooter>
            </Card>
          ))}
          {!loading && !rooms.length ? <Empty><EmptyHeader><EmptyMedia variant="icon"><Text>🏸</Text></EmptyMedia><EmptyTitle><Text>暂时没有招募中的房间</Text></EmptyTitle><EmptyDescription><Text>满员房间会自动消失，你可以立即创建下一间。</Text></EmptyDescription></EmptyHeader><EmptyContent><Button onClick={() => void createRoom()}><Text>创建匹配房</Text></Button></EmptyContent></Empty> : null}
        </View>
      )}
      {loading ? <View className="mt-4 flex flex-col gap-3"><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></View> : null}
      <SportBottomNav active="match" />
    </View>
  );
}
