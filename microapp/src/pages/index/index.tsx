import { Text, View } from '@tarojs/components';
import Taro, { useDidShow, useShareAppMessage } from '@tarojs/taro';
import { useMemo, useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Share2 } from 'lucide-taro';
import { Network } from '@/network';

interface PortalModule {
  url: string;
  emoji: string;
  title: string;
  desc: string;
  hint: string;
  color: string;
  featured?: boolean;
}

const consumerModules: PortalModule[] = [
  {
    url: '/pages/venue/index',
    emoji: '📍',
    title: '场馆约球',
    desc: '附近好场，今晚就打',
    hint: '查空场 · 订时段',
    color: '#38bdf8',
    featured: true,
  },
  {
    url: '/pages/feed/index',
    emoji: '📰',
    title: '羽球新闻',
    desc: '赛事快讯与羽坛新鲜事',
    hint: '热点追踪 · 装备动态',
    color: '#22e0a1',
    featured: true,
  },
  {
    url: '/pages/rank/index',
    emoji: '🏆',
    title: '天梯榜',
    desc: '业余 Elo 与 BWF 排名',
    hint: '看排名',
    color: '#f5c84c',
  },
  {
    url: '/pages/shop/index',
    emoji: '🎒',
    title: '装备选购',
    desc: '按打法与预算选装备',
    hint: '挑装备',
    color: '#ff8a3d',
  },
  {
    url: '/pages/tournament/index',
    emoji: '📅',
    title: '羽坛赛事',
    desc: '赛程、对阵与比分',
    hint: '追赛事',
    color: '#a78bfa',
  },
  {
    url: '/pages/coaching/index',
    emoji: '🎓',
    title: '技术教学',
    desc: '从基础动作到实战战术',
    hint: '练技术',
    color: '#f472b6',
  },
];

const venueModules: PortalModule[] = [
  {
    url: '/pages/venue-admin/index',
    emoji: '🏟️',
    title: '场馆管理台',
    desc: '场地、订单、教练与竞赛',
    hint: '商户专用',
    color: '#94a3b8',
  },
  {
    url: '/pages/venue-admin/referee',
    emoji: '🏸',
    title: '裁判计分台',
    desc: '创建对局并同步比赛结果',
    hint: '比赛工具',
    color: '#64748b',
  },
];

function ModuleIcon({ module, large = false }: { module: PortalModule; large?: boolean }) {
  return (
    <View
      className={`flex shrink-0 items-center justify-center rounded-xl ${large ? 'size-12' : 'size-10'}`}
      style={{ backgroundColor: `${module.color}22`, color: module.color }}
    >
      <Text className={large ? 'text-2xl' : 'text-xl'}>{module.emoji}</Text>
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
    title: '羽球门户｜约场、看赛、学球一站搞定',
    path: '/pages/index/index',
  }));

  useDidShow(() => {
    void Network.request<{ merchant: { venueId: number } | null }>({
      url: '/api/auth/me',
      method: 'GET',
    }).then((response) => setIsMerchant(Boolean(response.data?.merchant)))
      .catch(() => setIsMerchant(false));
  });

  const navigate = (url: string) => {
    void Taro.navigateTo({ url });
  };

  const submitSearch = () => {
    const normalized = query.trim();
    void Taro.navigateTo({
      url: `/pages/search/index${normalized ? `?q=${encodeURIComponent(normalized)}` : ''}`,
    });
  };

  const openMore = () => {
    void Taro.showActionSheet({
      itemList: ['意见反馈', '分享给球友', '关于羽球门户'],
      success: ({ tapIndex }) => {
        if (tapIndex === 0) {
          void Taro.showModal({
            title: '意见反馈',
            content: '感谢你的建议。正式版将接入抖音客服与反馈工单。',
            showCancel: false,
          });
        }
        if (tapIndex === 1) {
          void Taro.showShareMenu({ withShareTicket: true });
        }
        if (tapIndex === 2) {
          void Taro.showModal({
            title: '羽球门户',
            content: '约场、赛事、装备、教学与竞技数据的一站式羽毛球工具。',
            showCancel: false,
          });
        }
      },
    });
  };

  const featured = consumerModules.filter((module) => module.featured);
  const matrix = consumerModules.filter((module) => !module.featured);

  return (
    <View className="dark min-h-screen bg-background text-foreground">
      <View
        className="flex items-center justify-between px-4 pb-4"
        style={{ paddingTop: `${statusBarHeight + 56}px` }}
      >
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="进入个人中心"
          onClick={() => navigate('/pages/profile/index')}
        >
          <Avatar size="lg">
            <AvatarFallback className="bg-primary text-primary-foreground">羽</AvatarFallback>
          </Avatar>
        </Button>
        <View className="flex items-center gap-2">
          <View className="flex flex-col items-center gap-0.5">
            <Text className="text-lg font-black tracking-tight">羽球门户</Text>
            <Text className="text-xs text-muted-foreground">打球人的随身主场</Text>
          </View>
        </View>
        <Button variant="ghost" size="icon-sm" aria-label="更多" onClick={openMore}>
          <Share2 size={20} color="#fff" />
        </Button>
      </View>

      <View className="flex flex-col gap-7 px-4 pb-8">
        <View className="flex gap-2">
          <Input
            value={query}
            onInput={(event) => setQuery(event.detail.value)}
            onConfirm={submitSearch}
            confirmType="search"
            placeholder="搜场馆、赛事、装备、球员或技术"
            className="flex-1"
          />
          <Button size="lg" onClick={submitSearch}>
            <Text>搜索</Text>
          </Button>
        </View>

        <View className="flex flex-col gap-3">
          <View className="flex items-end justify-between">
            <View className="flex flex-col gap-0.5">
              <Text className="text-lg font-black">今天去打球</Text>
              <Text className="text-xs text-muted-foreground">最常用的两个入口，触手可达</Text>
            </View>
            <Badge variant="secondary">核心功能</Badge>
          </View>
          <View className="flex flex-col gap-3">
            {featured.map((module) => (
              <Card
                key={module.url}
                onClick={() => navigate(module.url)}
                hoverClass="scale-[0.98] opacity-90"
                hoverStartTime={20}
                hoverStayTime={90}
                style={{ boxShadow: `0 14px 32px ${module.color}12` }}
              >
                <CardHeader>
                  <View className="flex items-center gap-3">
                    <ModuleIcon module={module} large />
                    <View className="flex-1">
                      <CardTitle className="font-black">{module.title}</CardTitle>
                      <CardDescription className="text-xs leading-5">{module.desc}</CardDescription>
                    </View>
                    <CardAction>
                      <Text className="text-muted-foreground">↗</Text>
                    </CardAction>
                  </View>
                </CardHeader>
                <CardContent>
                  <Text className="text-xs font-semibold" style={{ color: module.color }}>
                    {module.hint}
                  </Text>
                </CardContent>
              </Card>
            ))}
          </View>
        </View>

        <View className="flex flex-col gap-3">
          <View className="flex flex-col gap-0.5">
            <Text className="text-lg font-black">探索更多</Text>
            <Text className="text-xs text-muted-foreground">竞技、装备、赛事与成长</Text>
          </View>
          <View className="grid grid-cols-2 gap-3">
            {matrix.map((module) => (
              <Card
                key={module.url}
                size="sm"
                onClick={() => navigate(module.url)}
                hoverClass="scale-[0.98] opacity-90"
                hoverStartTime={20}
                hoverStayTime={90}
              >
                <CardHeader>
                  <View className="flex items-center gap-3">
                    <ModuleIcon module={module} />
                    <View className="min-w-0 flex-1">
                      <CardTitle className="font-black">{module.title}</CardTitle>
                      <CardDescription className="mt-0.5 text-xs leading-4">
                        {module.desc}
                      </CardDescription>
                    </View>
                  </View>
                </CardHeader>
              </Card>
            ))}
          </View>
        </View>

        {isMerchant ? <View className="flex flex-col gap-3 border-t border-border/70 pt-6">
          <View className="flex items-center justify-between">
            <View className="flex flex-col gap-0.5">
              <Text className="text-sm font-bold text-muted-foreground">场馆工作台</Text>
              <Text className="text-xs text-muted-foreground/70">仅向场馆与赛事工作人员开放</Text>
            </View>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowVenueTools((current) => !current)}
            >
              <Text>{showVenueTools ? '收起' : '我是场馆方'}</Text>
            </Button>
          </View>
          {showVenueTools ? (
            <View className="grid grid-cols-2 gap-3">
              {venueModules.map((module) => (
                <Card
                  key={module.url}
                  size="sm"
                  onClick={() => navigate(module.url)}
                  hoverClass="scale-[0.98] opacity-90"
                >
                  <CardHeader>
                    <ModuleIcon module={module} />
                    <CardTitle className="mt-2 font-bold text-muted-foreground">
                      {module.title}
                    </CardTitle>
                    <CardDescription className="text-xs">{module.desc}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </View>
          ) : null}
        </View> : null}

        <Text className="block text-center text-xs text-muted-foreground/50">
          羽球门户 v1.1.0
        </Text>
      </View>
    </View>
  );
}
