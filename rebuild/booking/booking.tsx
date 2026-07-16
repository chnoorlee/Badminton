"use client";

/**
 * 定场(C 端消费者)。
 * 流程:选球馆 → 选日期 → 选时段 → 选空场 → 填预定人 → 下单。
 * 已被占的场地在当前时段置灰;底部"我的预定"可取消。数据走 /venue/booking/* 与 /venue/bookings。
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  bookingApi,
  type Booking,
  type BookingCourt,
  type BookingVenue,
} from "./api";

function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

const WEEK = ["日", "一", "二", "三", "四", "五", "六"];

export default function BookingPage() {
  const [venues, setVenues] = useState<BookingVenue[]>([]);
  const [slots, setSlots] = useState<string[]>([]);
  const [courts, setCourts] = useState<BookingCourt[]>([]);
  const [dayBookings, setDayBookings] = useState<Booking[]>([]);

  const [venueId, setVenueId] = useState<number | null>(null);
  const [date, setDate] = useState<string>(() => ymd(new Date()));
  const [slot, setSlot] = useState<string>("");
  const [courtNo, setCourtNo] = useState<number | null>(null);

  const [booker, setBooker] = useState("");
  const [phone, setPhone] = useState("");
  const [mine, setMine] = useState<Booking[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // 下 7 天日期
  const days = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      return { value: ymd(d), label: `${d.getMonth() + 1}/${d.getDate()}`, week: WEEK[d.getDay()] };
    });
  }, []);

  // 初始化:配置 + 恢复本地身份
  useEffect(() => {
    bookingApi.config().then((c) => {
      setVenues(c.venues);
      setSlots(c.slots);
      if (c.venues[0]) setVenueId(c.venues[0].id);
      if (c.slots[0]) setSlot(c.slots[0]);
    });
    if (typeof window !== "undefined") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBooker(localStorage.getItem("booking.booker") ?? "");
      setPhone(localStorage.getItem("booking.phone") ?? "");
    }
  }, []);

  const refreshMine = useCallback(() => {
    if (booker) bookingApi.mine(booker).then(setMine).catch(() => setMine([]));
    else setMine([]);
  }, [booker]);

  // 选馆/选日 → 拉场地 + 当日预定
  useEffect(() => {
    if (venueId == null) return;
    bookingApi.courts(venueId).then(setCourts).catch(() => setCourts([]));
    bookingApi.dayBookings(venueId, date).then(setDayBookings).catch(() => setDayBookings([]));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCourtNo(null);
  }, [venueId, date]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(refreshMine, [refreshMine]);

  // 当前时段已占的场地号
  const occupied = useMemo(() => {
    const s = new Set<number>();
    dayBookings.forEach((b) => {
      if (b.status === "已预定" && b.slot === slot) s.add(b.court_no);
    });
    return s;
  }, [dayBookings, slot]);

  async function submit() {
    setMsg(null);
    if (venueId == null || !slot || courtNo == null) {
      setMsg({ ok: false, text: "请把球馆 / 日期 / 时段 / 场地都选上" });
      return;
    }
    if (!booker.trim()) {
      setMsg({ ok: false, text: "请填写预定人姓名" });
      return;
    }
    if (typeof window !== "undefined") {
      localStorage.setItem("booking.booker", booker.trim());
      localStorage.setItem("booking.phone", phone.trim());
    }
    const res = await bookingApi.create({
      venue_id: venueId,
      court_no: courtNo,
      date,
      slot,
      booker: booker.trim(),
      phone: phone.trim(),
    });
    if (res.ok && res.booking) {
      setMsg({ ok: true, text: `预定成功:#${res.booking.court_no} 场 · ${date} ${slot}` });
      setCourtNo(null);
      bookingApi.dayBookings(venueId, date).then(setDayBookings);
      refreshMine();
    } else {
      setMsg({ ok: false, text: res.error ?? "预定失败" });
    }
  }

  async function cancel(id: number) {
    await bookingApi.cancel(id);
    refreshMine();
    if (venueId != null) bookingApi.dayBookings(venueId, date).then(setDayBookings);
  }

  const venueName = (id: number) => venues.find((v) => v.id === id)?.name ?? `馆${id}`;

  return (
    <div className="min-h-screen bg-[#0f0f12] text-white">
      <div className="mx-auto max-w-2xl px-5 py-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm text-white/60 hover:text-white">← 返回门户</Link>
          <h1 className="text-2xl font-black italic">📍 定场</h1>
        </div>

        {/* 选球馆 */}
        <Section title="① 选球馆">
          <div className="flex flex-wrap gap-2">
            {venues.map((v) => (
              <Chip key={v.id} active={v.id === venueId} onClick={() => setVenueId(v.id)}>
                {v.name}
                {v.distance_km != null && <span className="ml-1 text-[10px] opacity-60">{v.distance_km}km</span>}
              </Chip>
            ))}
          </div>
        </Section>

        {/* 选日期 */}
        <Section title="② 选日期">
          <div className="flex flex-wrap gap-2">
            {days.map((d) => (
              <Chip key={d.value} active={d.value === date} onClick={() => setDate(d.value)}>
                {d.label}<span className="ml-1 text-[10px] opacity-60">周{d.week}</span>
              </Chip>
            ))}
          </div>
        </Section>

        {/* 选时段 */}
        <Section title="③ 选时段">
          <div className="flex flex-wrap gap-2">
            {slots.map((s) => (
              <Chip key={s} active={s === slot} onClick={() => setSlot(s)}>{s}</Chip>
            ))}
          </div>
        </Section>

        {/* 选场地 */}
        <Section title="④ 选场地(灰 = 该时段已被预定)">
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
            {courts.map((c) => {
              const taken = occupied.has(c.no);
              const active = c.no === courtNo;
              return (
                <button
                  key={c.no}
                  disabled={taken}
                  onClick={() => setCourtNo(c.no)}
                  className={
                    "aspect-square rounded-lg text-sm font-bold transition " +
                    (taken
                      ? "cursor-not-allowed bg-white/5 text-white/25"
                      : active
                        ? "bg-[#38bdf8] text-black"
                        : "bg-white/10 text-white hover:bg-white/20")
                  }
                >
                  {c.no}
                </button>
              );
            })}
          </div>
        </Section>

        {/* 预定人 + 提交 */}
        <Section title="⑤ 预定人">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={booker}
              onChange={(e) => setBooker(e.target.value)}
              placeholder="姓名"
              className="flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm outline-none focus:border-[#38bdf8]"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="手机号(选填)"
              className="flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm outline-none focus:border-[#38bdf8]"
            />
          </div>
          <button
            onClick={submit}
            className="mt-3 w-full rounded-lg bg-[#38bdf8] py-2.5 text-sm font-extrabold text-black transition hover:brightness-110"
          >
            确认预定 {courtNo != null && slot ? `· #${courtNo} 场 ${slot}` : ""}
          </button>
          {msg && (
            <div className={"mt-2 rounded-lg px-3 py-2 text-sm " + (msg.ok ? "bg-[#22e0a1]/15 text-[#22e0a1]" : "bg-[#FF2D2D]/15 text-[#ff6a6a]")}>
              {msg.text}
            </div>
          )}
        </Section>

        {/* 我的预定 */}
        <Section title="我的预定">
          {mine.length === 0 ? (
            <div className="text-sm text-white/40">{booker ? "暂无预定" : "填写姓名后显示你的预定"}</div>
          ) : (
            <div className="space-y-2">
              {mine.map((b) => (
                <div key={b.id} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
                  <span className="font-bold">{venueName(b.venue_id)}</span>
                  <span className="text-white/70">#{b.court_no} 场</span>
                  <span className="text-white/50">{b.book_date} {b.slot}</span>
                  <span className={"ml-auto rounded px-2 py-0.5 text-[11px] " + (b.status === "已预定" ? "bg-[#22e0a1]/15 text-[#22e0a1]" : "bg-white/10 text-white/40")}>
                    {b.status}
                  </span>
                  {b.status === "已预定" && (
                    <button onClick={() => cancel(b.id)} className="rounded border border-white/20 px-2 py-0.5 text-[11px] text-white/70 hover:border-[#FF2D2D] hover:text-white">
                      取消
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <div className="mb-2 text-xs font-bold uppercase tracking-wide text-white/40">{title}</div>
      {children}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={
        "rounded-full px-3 py-1.5 text-sm transition " +
        (active ? "bg-[#38bdf8] font-bold text-black" : "border border-white/15 text-white/80 hover:border-white/40")
      }
    >
      {children}
    </button>
  );
}
