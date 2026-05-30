"use client";

export function FeedHeader() {
  return (
    <>
      {/* Status bar */}
      <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-[26px] pt-[14px] h-[50px] text-sm font-semibold text-[var(--txt)]">
        <span>9:41</span>
        <span>📶 🔋</span>
      </div>

      {/* Feed tabs */}
      <div className="absolute inset-x-0 top-[54px] z-30 flex items-center justify-center gap-4 text-sm text-[var(--txt-faint)]">
        {["团购", "经验", "同城", "关注"].map((tab) => (
          <span key={tab}>{tab}</span>
        ))}
        <span className="relative text-[15px] font-bold text-white">
          推荐
          <span className="absolute bottom-[-7px] left-1/2 h-[3px] w-4 -translate-x-1/2 rounded-[2px] bg-[var(--accent)]" />
        </span>
        <span className="absolute right-[18px] text-base">🔍</span>
      </div>
    </>
  );
}
