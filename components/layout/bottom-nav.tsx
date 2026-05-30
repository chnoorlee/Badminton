import { Home, Users, Plus, MessageCircle, User } from "lucide-react";

interface BottomNavProps {
  activeIndex?: number;
  pageCount?: number;
  onDotClick?: (index: number) => void;
  /** 聊天/键盘态淡出隐藏,营造沉浸感 */
  dimmed?: boolean;
}

export function BottomNav({ activeIndex = 0, pageCount = 0, onDotClick, dimmed = false }: BottomNavProps) {
  const tabs = [
    { label: "首页", active: true, icon: Home },
    { label: "朋友", active: false, icon: Users },
    { label: "+", active: false, isPlus: true, icon: Plus },
    { label: "消息", active: false, icon: MessageCircle },
    { label: "我", active: false, icon: User },
  ];

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-50 transition-all duration-300 ease-out"
      style={{
        opacity: dimmed ? 0 : 1,
        transform: dimmed ? "translateY(100%)" : "translateY(0)",
      }}
    >
      <div
        className="flex items-start justify-around pt-3"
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
              style={{
                background: "#fff",
                boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
              }}
            >
              <span className="text-black">+</span>
            </div>
          ) : (
            <div
              key={tab.label}
              className="flex flex-col items-center gap-0.5"
            >
              <tab.icon
                size={17}
                strokeWidth={tab.active ? 2.2 : 1.8}
                className={tab.active ? "text-white" : "text-white/45"}
              />
              <span
                className={`text-[10px] ${tab.active ? "font-bold text-white" : "text-white/45"}`}
              >
                {tab.label}
              </span>
              {tab.active && (
                <span className="h-[3px] w-[3px] rounded-full bg-white" />
              )}
            </div>
          )
        )}
      </div>

      {/* Dot indicators overlaid on nav bar */}
      {pageCount > 1 && (
        <div className="absolute inset-x-0 -top-[8px] flex items-center justify-center gap-[5px] pointer-events-auto">
          {Array.from({ length: pageCount }).map((_, i) => (
            <span
              key={i}
              className={`h-[3px] rounded-[2px] transition-all duration-300 cursor-pointer ${
                i === activeIndex ? "w-[26px] bg-white" : "w-[18px] bg-white/22"
              }`}
              onClick={() => onDotClick?.(i)}
            />
          ))}
        </div>
      )}

      <div className="absolute bottom-2 left-1/2 h-1 w-[120px] -translate-x-1/2 rounded-full bg-white" />
    </div>
  );
}
