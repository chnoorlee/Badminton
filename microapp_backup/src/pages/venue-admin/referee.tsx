
/**
 * 场馆端 · 裁判计分台
 */
import { View, Text } from '@tarojs/components';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { Network } from '@/network';

const REASONS = [
  { key: 'smash', label: '扣杀' }, { key: 'drop', label: '吊球' },
  { key: 'net', label: '网前' }, { key: 'clear', label: '高远球' },
  { key: 'error', label: '对方失误' }, { key: 'other', label: '其他' },
];

interface Match { id: number; side_a: string; side_b: string; score_a: number; score_b: number; status: string; }

export default function RefereePage() {
  const [aName, setAName] = useState('选手 A');
  const [bName, setBName] = useState('选手 B');
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);

  const createMatch = async () => {
    try {
      const res = await Network.request({
        url: '/api/venue/matches', method: 'POST',
        data: { side_a: aName, side_b: bName, target_points: 21, win_by: 2, cap_points: 30, best_of: 3 },
      });
      setActiveMatch((res as { data: Match }).data);
      setScoreA(0); setScoreB(0);
    } catch { /* ignore */ }
  };

  const score = async (side: string) => {
    if (!activeMatch) return;
    if (side === 'a') setScoreA((s) => s + 1);
    else setScoreB((s) => s + 1);
  };

  return (
    <View className="min-h-screen bg-[#0f0f12] px-4 py-4">
      <Text className="block text-xl font-extrabold italic text-white">🏸 裁判计分台</Text>
      {!activeMatch ? (
        <View className="mt-6 space-y-3">
          <Input value={aName} onInput={(e) => setAName(e.detail.value)} placeholder="选手 A 姓名" className="rounded-lg" />
          <Input value={bName} onInput={(e) => setBName(e.detail.value)} placeholder="选手 B 姓名" className="rounded-lg" />
          <Button onClick={() => { void createMatch(); }} className="rounded-lg py-2 font-bold text-white w-full"
            style={{ background: '#FF2D2D' }}>开始对局</Button>
        </View>
      ) : (
        <View className="mt-4">
          <View className="flex">
            <View className="flex-1 flex flex-col items-center gap-3">
              <Text className="text-lg font-bold text-white">{activeMatch.side_a}</Text>
              <Text className="text-6xl font-black text-[#FF2D2D]">{scoreA}</Text>
              <View className="grid grid-cols-2 gap-1.5">
                {REASONS.map((r) => (
                  <Button key={r.key} onClick={() => score('a')}
                    className="rounded-lg border border-[#FF2D2D]/30 bg-white/5 px-2 py-1 text-xs font-bold text-white">{r.label}</Button>
                ))}
              </View>
            </View>
            <View className="flex-1 flex flex-col items-center gap-3">
              <Text className="text-lg font-bold text-white">{activeMatch.side_b}</Text>
              <Text className="text-6xl font-black text-[#38bdf8]">{scoreB}</Text>
              <View className="grid grid-cols-2 gap-1.5">
                {REASONS.map((r) => (
                  <Button key={r.key} onClick={() => score('b')}
                    className="rounded-lg border border-[#38bdf8]/30 bg-white/5 px-2 py-1 text-xs font-bold text-white">{r.label}</Button>
                ))}
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
