import { SignalHigh, BatteryFull, Search } from "lucide-react";

export function FeedHeader() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-50">
      {/* Status bar */}
      <div className="flex h-[50px] items-center justify-between px-[26px] pt-[14px] text-sm font-semibold text-[var(--txt)]">
        <span>9:41</span>
        <div className="flex items-center gap-1.5">
          <SignalHigh size={14} strokeWidth={2.2} />
          <BatteryFull size={18} strokeWidth={2} />
        </div>
      </div>

      {/* TikTok-style tabs: 关注 | 推荐 */}
      <div className="relative flex items-center justify-center gap-5">
        <span className="text-[15px] text-white/60">关注</span>
        <span className="text-[15px] text-white/30">|</span>
        <span className="relative text-[16px] font-bold text-white">
          推荐
          <span
            className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 h-[3px] w-5 rounded-full"
            style={{
              background: "var(--accent)",
              boxShadow: "0 0 8px var(--accent-glow)",
            }}
          />
        </span>
        <span className="absolute right-[18px] flex h-8 w-8 items-center justify-center rounded-full bg-white/10 backdrop-blur-[8px]">
          <Search size={15} className="text-white/70" />
        </span>
      </div>
    </div>
  );
}
