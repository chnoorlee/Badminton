import { Text, View } from '@tarojs/components';
import Taro, { useDidShow, useShareAppMessage } from '@tarojs/taro';
import { useMemo, useState, type FC } from 'react';
import {
  BookOpen,
  ChevronRight,
  Ellipsis,
  MapPin,
  MessageCircle,
  Newspaper,
  Search,
  ShoppingBag,
  Trophy,
  UserRound,
  Users,
} from 'lucide-taro';
import { SportBottomNav } from '@/components/app/sport-navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Share2 } from 'lucide-taro';
import { Network } from '@/network';

type PortalIcon = FC<{
  size?: string | number;
  color?: string;
  strokeWidth?: string | number;
}>;

interface PortalModule {
  url: string;
  icon: PortalIcon;
  title: string;
  desc: string;
  hint: string;
  iconColor: string;
  surfaceClass: string;
}

const coreModules: PortalModule[] = [
  {
    url: '/pages/venue/index',
    icon: MapPin,
    title: '找场地',
    desc: '看实时场况，订今晚时段',
    hint: '附近球馆',
    iconColor: '#B9F44A',
    surfaceClass: 'bg-primary/10',
  },
  {
    url: '/pages/matchmaking/index',
    icon: Users,
    title: '找对手',
    desc: '按球龄与水平加入房间',
    hint: '智能匹配',
    iconColor: '#64B5FF',
    surfaceClass: 'bg-sport-sky/10',
  },
  {
    url: '/pages/coaching/index',
    icon: BookOpen,
    title: '练技术',
    desc: '视频与笔记，解决动作问题',
    hint: '今日训练',
    iconColor: '#FF7B5C',
    surfaceClass: 'bg-sport-live/10',
  },
  {
    url: '/pages/shop/index',
    icon: ShoppingBag,
    title: '选装备',
    desc: '看六维评价，按水平选择',
    hint: '装备实验室',
    iconColor: '#C9A7FF',
    surfaceClass: 'bg-sport-violet/10',
  },
];

const discoveryModules: PortalModule[] = [
  {
    url: '/pages/tournament/index',
    icon: Trophy,
    title: '赛事时间线',
    desc: '赛程、直播与回放',
    hint: '追比赛',
    iconColor: '#FF7B5C',
    surfaceClass: 'bg-sport-live/10',
  },
  {
    url: '/pages/feed/index',
    icon: Newspaper,
    title: '羽球新闻',
    desc: '热点与装备动态',
    hint: '看资讯',
    iconColor: '#64B5FF',
    surfaceClass: 'bg-sport-sky/10',
  },
  {
    url: '/pages/rank/index',
    icon: Trophy,
    title: '天梯排名',
    desc: '业余 Elo 与 BWF',
    hint: '看排名',
    iconColor: '#B9F44A',
    surfaceClass: 'bg-primary/10',
  },
  {
    url: '/pages/community/index',
    icon: MessageCircle,
    title: '羽球论坛',
    desc: '教学、装备与球友交流',
    hint: '去讨论',
    iconColor: '#C9A7FF',
    surfaceClass: 'bg-sport-violet/10',
  },
];

const venueModules: PortalModule[] = [
  {
    url: '/pages/venue-admin/index',
    icon: MapPin,
    title: '场馆管理台',
    desc: '场地、订单、教练与竞赛',
    hint: '商户专用',
    iconColor: '#90A49A',
    surfaceClass: 'bg-muted',
  },
  {
    url: '/pages/venue-admin/referee',
    icon: Trophy,
    title: '裁判计分台',
    desc: '创建对局并同步比赛结果',
    hint: '比赛工具',
    iconColor: '#90A49A',
    surfaceClass: 'bg-muted',
  },
];

function ModuleIcon({ module, large = false }: { module: PortalModule; large?: boolean }) {
  const Icon = module.icon;
  return (
    <View className={`flex shrink-0 items-center justify-center rounded-2xl ${module.surfaceClass} ${large ? 'size-13' : 'size-11'}`}>
      <Icon size={large ? 25 : 21} strokeWidth={2.2} color={module.iconColor} />
    </View>
  );
}

export default function Portal() {
  const [query, setQuery] = useState('');
  const [showVenueTools, setShowVenueTools] = useState(false);
  const [isMerchant, setIsMerchant] = useState(false);
  const statusBarHeight = useMemo(() => {
    try {
      return Taro.getSystemInfoSync().statusBarHeight ?? 24;
    } catch {
      return 24;
    }
  }, []);

  useShareAppMessage(() => ({
    title: '羽球门户｜找场地、找对手、练技术、选装备',
    path: '/pages/index/index',
  }));

  useDidShow(() => {
    void Network.request<{ merchant: { venueId: number } | null }>({
      url: '/api/auth/me',
      method: 'GET',
    })
      .then((response) => setIsMerchant(Boolean(response.data?.merchant)))
      .catch(() => setIsMerchant(false));
  });

  const navigate = (url: string) => void Taro.navigateTo({ url });

  const submitSearch = () => {
    const normalized = query.trim();
    navigate(`/pages/search/index${normalized ? `?q=${encodeURIComponent(normalized)}` : ''}`);
  };

  const openMore = () => {
    void Taro.showActionSheet({
      itemList: ['意见反馈', '分享给球友', '关于羽球门户'],
      success: ({ tapIndex }) => {
        if (tapIndex === 0) {
          void Taro.showModal({ title: '意见反馈', content: '感谢你的建议。正式版将接入抖音客服与反馈工单。', showCancel: false });
        }
        if (tapIndex === 1) void Taro.showShareMenu({ withShareTicket: true });
        if (tapIndex === 2) {
          void Taro.showModal({ title: '羽球门户', content: '把场地、对手、技术和装备放在一个真正好用的羽球主场。', showCancel: false });
        }
      },
    });
  };

  return (
    <View className="dark sport-page min-h-screen bg-background pb-28 text-foreground">
      <View className="flex items-center justify-between px-4 pb-3" style={{ paddingTop: `${statusBarHeight + 8}px` }}>
        <Button variant="ghost" size="icon-lg" aria-label="进入个人中心" onClick={() => navigate('/pages/profile/index')}>
          <Avatar size="lg">
            <AvatarFallback className="bg-primary text-primary-foreground">
              <UserRound size={20} color="#0B1812" />
            </AvatarFallback>
          </Avatar>
        </Button>
        <View className="flex flex-col items-center gap-0.5">
          <Text className="text-lg font-black tracking-tight">羽球主场</Text>
          <Text className="text-xs font-semibold tracking-[0.16em] text-primary">COURT AFTER DARK</Text>
        </View>
        <Button variant="ghost" size="icon-lg" aria-label="更多" onClick={openMore}>
          <Ellipsis size={22} color="#F4FBF6" />
        </Button>
      </View>

      <View className="flex flex-col gap-7 px-4">
        <View className="flex gap-2">
          <Input
            value={query}
            onInput={(event) => setQuery(event.detail.value)}
            onConfirm={submitSearch}
            confirmType="search"
            placeholder="搜场馆、赛事、装备或技术"
            className="flex-1"
          />
          <Button size="lg" aria-label="搜索" onClick={submitSearch}>
            <Search size={20} color="#0B1812" />
          </Button>
        </View>

        <Card className="sport-court-surface relative overflow-hidden border-white/15 ring-white/10">
          <View className="pointer-events-none absolute -right-12 -top-14 size-40 rounded-full border border-white/15" />
          <View className="pointer-events-none absolute -right-3 top-1/2 h-px w-44 bg-white/20" />
          <CardHeader className="relative gap-3">
            <Badge className="bg-white/15 text-white">NEARBY NOW</Badge>
            <View className="flex flex-col gap-1">
              <CardTitle className="max-w-56 text-2xl font-black text-white">场地与对手，一起找</CardTitle>
              <CardDescription className="max-w-60 text-sm leading-5 text-white/70">
                先看附近球馆实时场况，再加入适合你的匹配房间。
              </CardDescription>
            </View>
            <Button className="mt-1 w-fit" onClick={() => navigate('/pages/venue/index')}>
              <MapPin size={18} color="#0B1812" />
              <Text>查附近场地</Text>
            </Button>
          </CardHeader>
        </Card>

        <View className="flex flex-col gap-3">
          <View className="flex items-end justify-between">
            <View className="flex flex-col gap-0.5">
              <Text className="text-xl font-black">今晚做什么</Text>
              <Text className="text-xs text-muted-foreground">四件核心事，一步直达</Text>
            </View>
            <Badge variant="secondary">核心入口</Badge>
          </View>
          <View className="grid grid-cols-2 gap-3">
            {coreModules.map((module) => (
              <Card key={module.url} onClick={() => navigate(module.url)} hoverClass="scale-[0.98] opacity-90">
                <CardHeader>
                  <ModuleIcon module={module} large />
                  <CardAction>
                    <ChevronRight size={18} color="#90A49A" />
                  </CardAction>
                  <CardTitle className="mt-2 text-lg font-black">{module.title}</CardTitle>
                  <CardDescription className="min-h-10 text-xs leading-5">{module.desc}</CardDescription>
                  <Text className="mt-1 text-xs font-semibold" style={{ color: module.iconColor }}>{module.hint}</Text>
                </CardHeader>
              </Card>
            ))}
          </View>
        </View>

        <View className="flex flex-col gap-3">
          <View className="flex flex-col gap-0.5">
            <Text className="text-xl font-black">继续探索</Text>
            <Text className="text-xs text-muted-foreground">赛事、资讯、排名与社区互相连通</Text>
          </View>
          <Card className="gap-0 py-0">
            {discoveryModules.map((module, index) => (
              <View
                key={module.url}
                className={`flex min-h-20 items-center gap-3 px-4 py-3 ${index ? 'border-t border-border' : ''}`}
                hoverClass="bg-muted/60"
                onClick={() => navigate(module.url)}
              >
                <ModuleIcon module={module} />
                <View className="min-w-0 flex-1">
                  <Text className="block text-sm font-bold">{module.title}</Text>
                  <Text className="mt-1 block text-xs text-muted-foreground">{module.desc}</Text>
                </View>
                <Text className="text-xs font-semibold" style={{ color: module.iconColor }}>{module.hint}</Text>
                <ChevronRight size={17} color="#90A49A" />
              </View>
            ))}
          </Card>
        </View>

        {isMerchant ? (
          <View className="flex flex-col gap-3 border-t border-border pt-6">
            <View className="flex items-center justify-between">
              <View className="flex flex-col gap-0.5">
                <Text className="text-sm font-bold">场馆工作台</Text>
                <Text className="text-xs text-muted-foreground">仅向场馆与赛事工作人员开放</Text>
              </View>
              <Button variant="outline" size="sm" onClick={() => setShowVenueTools((current) => !current)}>
                <Text>{showVenueTools ? '收起' : '打开工具'}</Text>
              </Button>
            </View>
            {showVenueTools ? (
              <View className="grid grid-cols-2 gap-3">
                {venueModules.map((module) => (
                  <Card key={module.url} size="sm" onClick={() => navigate(module.url)} hoverClass="scale-[0.98] opacity-90">
                    <CardHeader>
                      <ModuleIcon module={module} />
                      <CardTitle className="mt-2">{module.title}</CardTitle>
                      <CardDescription className="text-xs">{module.desc}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        <Text className="block text-center text-xs text-muted-foreground/60">羽球门户 v2.0 · 为今晚开打而设计</Text>
      </View>
      <SportBottomNav active="home" />
    </View>
  );
}
