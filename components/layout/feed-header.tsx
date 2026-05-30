export function FeedHeader() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-50">
      {/* Status bar */}
      <div className="flex h-[50px] items-center justify-between px-[26px] pt-[14px] text-sm font-semibold text-[var(--txt)]">
        <span>9:41</span>
        <span>📶 🔋</span>
      </div>

      {/* Feed tabs */}
      <div className="flex items-center justify-center gap-4 text-sm text-[var(--txt-faint)]">
        {["团购", "经验", "同城", "关注"].map((tab) => (
          <span key={tab}>{tab}</span>
        ))}
        <span className="relative text-[15px] font-bold text-white">
          推荐
          <span className="absolute bottom-[-7px] left-1/2 h-[3px] w-4 -translate-x-1/2 rounded-[2px] bg-[var(--accent)]" />
        </span>
        <span className="absolute right-[18px] text-base">🔍</span>
      </div>
    </div>
  );
}
