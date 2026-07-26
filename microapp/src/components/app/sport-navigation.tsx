import { Text, View } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { House, MapPin, MessageCircle, UserRound, Users } from 'lucide-taro';

type NavigationKey = 'home' | 'venue' | 'match' | 'community' | 'profile';

const navigation = [
  { key: 'home', label: '首页', url: '/pages/index/index', icon: House },
  { key: 'venue', label: '场馆', url: '/pages/venue/index', icon: MapPin },
  { key: 'match', label: '对手', url: '/pages/matchmaking/index', icon: Users },
  { key: 'community', label: '社区', url: '/pages/community/index', icon: MessageCircle },
  { key: 'profile', label: '我的', url: '/pages/profile/index', icon: UserRound },
] as const;

export function SportBottomNav({ active }: { active: NavigationKey }) {
  return (
    <View className="sport-bottom-nav sport-glass safe-bottom fixed bottom-3 z-40 flex min-h-16 items-center justify-around rounded-2xl px-1 pt-2">
      {navigation.map((item) => {
        const selected = item.key === active;
        const Icon = item.icon;
        return (
          <View
            key={item.key}
            aria-label={item.label}
            className={`flex min-h-12 min-w-14 flex-col items-center justify-center gap-1 rounded-xl px-2 ${selected ? 'bg-primary/10' : ''}`}
            hoverClass="bg-muted/80"
            onClick={() => {
              if (!selected) void Taro.redirectTo({ url: item.url });
            }}
          >
            <Icon size={20} strokeWidth={selected ? 2.5 : 2} color={selected ? '#B9F44A' : '#90A49A'} />
            <Text className={`text-xs font-semibold ${selected ? 'text-primary' : 'text-muted-foreground'}`}>
              {item.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
