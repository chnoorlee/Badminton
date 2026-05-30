"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Navigation, Locate, SignalHigh, BatteryFull } from "lucide-react";
import {
  courts,
  sortCourts,
  bestValueCourtId,
  drivingMinutes,
  type SortKey,
} from "@/lib/courts";
import { MapCanvas } from "@/components/map/map-canvas";
import { CourtSheet } from "@/components/map/court-sheet";

export function MapScreen() {
  const kingId = bestValueCourtId();
  // 默认选中离你最近的一家，进入即可看到一条路线
  const nearestId = sortCourts(courts, "distance")[0].id;
  const [selectedId, setSelectedId] = useState<string | null>(nearestId);
  const [sortKey, setSortKey] = useState<SortKey>("value");

  const sorted = sortCourts(courts, sortKey);
  const selected = courts.find((c) => c.id === selectedId) ?? null;

  return (
    <div className="absolute inset-0">
      {/* 地图 + 价格气泡 + 路线 */}
      <MapCanvas
        courts={courts}
        selectedId={selectedId}
        kingId={kingId}
        onSelect={setSelectedId}
      />

      {/* —— 顶部状态栏 + 标题 —— */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-50">
        <div className="flex h-[50px] items-center justify-between px-[26px] pt-[14px] text-sm font-semibold text-[var(--txt)]">
          <span>9:41</span>
          <div className="flex items-center gap-1.5">
            <SignalHigh size={14} strokeWidth={2.2} />
            <BatteryFull size={18} strokeWidth={2} />
          </div>
        </div>
        <div className="flex items-center gap-2 px-3.5">
          <Link
            href="/"
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--glass)] backdrop-blur-[12px]"
          >
            <ChevronLeft size={18} className="text-[var(--txt)]" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-[17px] font-extrabold leading-tight text-[var(--txt)] drop-shadow-[0_2px_10px_rgba(0,0,0,.5)]">
              附近球馆 · 地图
            </h1>
            <p className="text-[11px] font-medium text-[var(--accent)]">
              以你为中心 · 3km 内 {courts.length} 家
            </p>
          </div>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-[7px] border border-[var(--line)] bg-[var(--glass)] px-2 py-[3px] text-[10px] text-[var(--txt-dim)] backdrop-blur-[6px]">
            <span className="text-[9px] text-[var(--accent)]">✦</span>
            AI 路线
          </span>
        </div>
      </div>

      {/* —— 路线信息条 —— */}
      {selected && (
        <div
          className="absolute inset-x-0 z-40 flex justify-center px-4"
          style={{ top: 100 }}
        >
          <div className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[rgba(9,24,17,0.78)] px-3 py-2 backdrop-blur-[14px] shadow-[0_8px_24px_rgba(0,0,0,.4)]">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]">
              <Navigation size={12} strokeWidth={2.5} className="text-[#06241a]" fill="currentColor" />
            </span>
            <span className="text-[11.5px] text-[var(--txt-dim)]">
              到
              <b className="mx-1 font-bold text-[var(--txt)]">{selected.name}</b>
              <span className="text-[var(--accent)] font-semibold">
                {selected.distanceKm}km
              </span>
              <span className="mx-1 text-[var(--txt-faint)]">·</span>
              驾车约 {drivingMinutes(selected.distanceKm)} 分钟
              <span className="mx-1 text-[var(--txt-faint)]">·</span>
              <span className="font-semibold text-[var(--txt)]">
                ¥{selected.pricePerHour}/小时
              </span>
            </span>
          </div>
        </div>
      )}

      {/* 回到我的位置（清除路线） */}
      <button
        onClick={() => setSelectedId(null)}
        className="absolute right-3 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[rgba(9,24,17,0.78)] backdrop-blur-[12px] shadow-[0_6px_18px_rgba(0,0,0,.4)]"
        style={{ top: 360 }}
        aria-label="回到我的位置"
      >
        <Locate size={18} className="text-[var(--accent)]" />
      </button>

      {/* —— 底部球馆列表 —— */}
      <CourtSheet
        courts={sorted}
        selectedId={selectedId}
        kingId={kingId}
        sortKey={sortKey}
        onSortChange={setSortKey}
        onSelect={setSelectedId}
      />
    </div>
  );
}
