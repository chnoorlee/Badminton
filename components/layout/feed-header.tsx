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
            className="relative px-0 py-0 text-[15px] font-bold text-white data-[active]:text-white after:bg-[var(--accent)] after:h-[3px] after:w-4 after:rounded-[2px] after:bottom-[-7px] hover:bg-transparent"
          >
            推荐
          </TabsTrigger>
          <span className="absolute right-[18px]">
            <Search size={16} className="text-[var(--txt-faint)]" />
          </span>
        </TabsList>
      </Tabs>
    </div>
  );
}
