import { SignalHigh, BatteryFull, Search } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

      {/* Feed tabs */}
      <Tabs defaultValue="推荐" className="w-full">
        <TabsList
          variant="line"
          className="w-full justify-center gap-4 bg-transparent text-sm text-[var(--txt-faint)] p-0 h-auto"
        >
          {["团购", "经验", "同城", "关注"].map((tab) => (
            <TabsTrigger
              key={tab}
              value={tab}
              className="px-0 py-0 text-sm text-[var(--txt-faint)] data-[active]:text-[var(--txt-faint)] after:hidden hover:bg-transparent"
            >
              {tab}
            </TabsTrigger>
          ))}
          <TabsTrigger
            value="推荐"
            className="relative px-0 py-0 text-[15px] font-bold text-white data-[active]:text-white hover:bg-transparent"
          >
            推荐
            <span
              className="absolute after:bg-[var(--accent)] after:h-[3px] after:w-4 after:rounded-[2px] after:bottom-[-7px] after:left-1/2 after:-translate-x-1/2"
            />
            <span
              className="absolute bottom-[-9px] left-1/2 -translate-x-1/2 h-[3px] w-6 rounded-full"
              style={{
                background: "var(--accent)",
                boxShadow: "0 0 8px var(--accent-glow)",
              }}
            />
          </TabsTrigger>
          <span className="absolute right-[18px] flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface-elevated)] backdrop-blur-[8px]">
            <Search size={13} className="text-[var(--txt-faint)]" />
          </span>
        </TabsList>
      </Tabs>

      {/* Gradient separator line */}
      <div
        className="mx-[18px] mt-2 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(34,224,161,0.15), transparent)",
        }}
      />
    </div>
  );
}
