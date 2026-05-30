"use client";

export function BottomNav() {
  const tabs = [
    { label: "首页", active: true },
    { label: "朋友", active: false },
    { label: "+", active: false, isPlus: true },
    { label: "消息", active: false },
    { label: "我", active: false },
  ];

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40">
      <div
        className="flex items-start justify-around pt-3.5"
        style={{
          height: 78,
          background: "linear-gradient(0deg, #000 60%, transparent)",
        }}
      >
        {tabs.map((tab) =>
          tab.isPlus ? (
            <div
              key={tab.label}
              className="flex h-7 w-[42px] items-center justify-center rounded-lg border-2 border-white text-lg font-bold text-white"
            >
              +
            </div>
          ) : (
            <span
              key={tab.label}
              className={`text-sm ${tab.active ? "font-bold text-white" : "text-[var(--txt-faint)]"}`}
            >
              {tab.label}
            </span>
          )
        )}
      </div>
      {/* Home indicator bar */}
      <div className="absolute bottom-2 left-1/2 h-1 w-[120px] -translate-x-1/2 rounded-full bg-white" />
    </div>
  );
}
