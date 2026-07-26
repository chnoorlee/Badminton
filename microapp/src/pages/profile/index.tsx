import { Text, View } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { SportBottomNav } from '@/components/app/sport-navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Network } from '@/network';

interface LocalProfile {
  displayName: string;
  loggedInAt: number;
}

interface IdentityState {
  userId: string;
  authenticated: boolean;
  merchant: { venueId: number; role: string } | null;
  environment: 'development' | 'production';
}

const PROFILE_KEY = 'badminton.profile';

export default function ProfilePage() {
  const [profile, setProfile] = useState<LocalProfile | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [identity, setIdentity] = useState<IdentityState | null>(null);

  const loadIdentity = () => {
    void Network.request<IdentityState>({ url: '/api/auth/me', method: 'GET' })
      .then((response) => setIdentity(response.data))
      .catch(() => setIdentity(null));
  };

  useDidShow(() => {
    const cached = Taro.getStorageSync<LocalProfile>(PROFILE_KEY);
    setProfile(cached || null);
    loadIdentity();
  });

  const login = async () => {
    setLoggingIn(true);
    try {
      await Taro.login();
      const next: LocalProfile = { displayName: '羽球用户', loggedInAt: Date.now() };
      Taro.setStorageSync(PROFILE_KEY, next);
      setProfile(next);
      loadIdentity();
      void Taro.showToast({ title: '登录成功', icon: 'success' });
    } catch {
      void Taro.showToast({ title: '登录未完成', icon: 'none' });
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = () => {
    Taro.removeStorageSync(PROFILE_KEY);
    setProfile(null);
  };

  const entries = [
    { title: '我的约球', desc: '预订、组队与核销记录', icon: '📍', route: '/pages/venue/index' },
    { title: '我的天梯', desc: '比赛战绩与 Elo 变化', icon: '🏆', route: '/pages/rank/index' },
    { title: '收藏内容', desc: '文章、教学与装备清单', icon: '⭐', route: '/pages/feed/index' },
  ];
  const hasServiceIdentity = !profile && Boolean(identity?.authenticated);
  const isLocalPreview = hasServiceIdentity && identity?.environment === 'development';
  const displayName = profile?.displayName
    ?? (isLocalPreview ? '本地体验用户' : hasServiceIdentity ? '已认证用户' : '登录羽球门户');
  const identityDescription = profile
    ? '收藏、订单与战绩将在此同步'
    : isLocalPreview
      ? '当前使用本地体验身份；可继续连接抖音账号'
      : hasServiceIdentity
        ? '服务端身份已认证，可继续完善抖音资料'
        : '使用抖音账号一键登录';

  return (
    <View className="dark sport-page min-h-screen bg-background px-4 pb-28 pt-5 text-foreground">
      <Card>
        <CardHeader>
          <View className="flex items-center gap-4">
            <Avatar size="lg" className="size-14">
              <AvatarFallback className="bg-primary text-lg font-black text-primary-foreground">
                羽
              </AvatarFallback>
            </Avatar>
            <View className="min-w-0 flex-1">
              <View className="flex items-center gap-2">
                <CardTitle className="text-lg font-black">
                  {displayName}
                </CardTitle>
                {profile ? <Badge variant="secondary">普通用户</Badge> : null}
                {isLocalPreview ? <Badge variant="outline">本地预览</Badge> : null}
                {hasServiceIdentity && !isLocalPreview ? <Badge variant="secondary">已认证</Badge> : null}
              </View>
              <CardDescription className="mt-1">
                {identityDescription}
              </CardDescription>
            </View>
          </View>
          <Button
            className="mt-4"
            variant={profile ? 'outline' : 'default'}
            disabled={loggingIn}
            onClick={() => {
              if (loggingIn) return;
              if (profile) logout();
              else void login();
            }}
          >
            <Text>{loggingIn ? '登录中…' : profile ? '退出当前账号' : hasServiceIdentity ? '连接抖音账号' : '抖音一键登录'}</Text>
          </Button>
        </CardHeader>
      </Card>

      <View className="mt-7 flex flex-col gap-3">
        <Text className="text-base font-black">我的羽球</Text>
        {entries.map((entry) => (
          <Card
            key={entry.title}
            size="sm"
            onClick={() => void Taro.navigateTo({ url: entry.route })}
            hoverClass="scale-[0.99] opacity-90"
          >
            <CardHeader>
              <View className="flex items-center gap-3">
                <View className="flex size-10 items-center justify-center rounded-xl bg-muted">
                  <Text className="text-xl">{entry.icon}</Text>
                </View>
                <View className="flex-1">
                  <CardTitle className="font-bold">{entry.title}</CardTitle>
                  <CardDescription className="mt-0.5 text-xs">{entry.desc}</CardDescription>
                </View>
                <Text className="text-muted-foreground">→</Text>
              </View>
            </CardHeader>
          </Card>
        ))}
      </View>

      <Card className="mt-7" size="sm">
        <CardHeader>
          <View className="flex items-center justify-between">
            <View>
              <CardTitle className="font-bold">场馆认证</CardTitle>
              <CardDescription className="mt-0.5 text-xs">认证后开放管理台与裁判工具</CardDescription>
            </View>
            <Badge variant={identity?.merchant ? 'secondary' : 'outline'}>
              {identity?.merchant ? `已认证 · ${identity.merchant.venueId}号馆` : '未认证'}
            </Badge>
          </View>
        </CardHeader>
      </Card>
      <SportBottomNav active="profile" />
    </View>
  );
}
