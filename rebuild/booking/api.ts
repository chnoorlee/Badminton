/** 定场(C 端消费者预定) API 客户端。服务端 FastAPI 默认 http://localhost:8077。 */
const API_BASE = process.env.NEXT_PUBLIC_FEED_API ?? "http://localhost:8077";

export interface BookingVenue {
  id: number;
  name: string;
  distance_km: number | null;
  price_per_hour: number | null;
}

export interface BookingConfig {
  venues: BookingVenue[];
  slots: string[];
}

export interface BookingCourt {
  no: number;
  status: string;
}

export interface Booking {
  id: number;
  venue_id: number;
  court_no: number;
  book_date: string;
  slot: string;
  booker: string;
  phone: string;
  status: string; // 已预定 / 已取消
}

export interface CreateBookingResult {
  ok: boolean;
  booking?: Booking;
  error?: string;
  conflict?: Booking;
}

async function bget<T>(path: string): Promise<T> {
  const r = await fetch(`${API_BASE}${path}`);
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}
async function bpost<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

export const bookingApi = {
  config: () => bget<BookingConfig>("/venue/booking/config"),
  courts: (venueId: number) => bget<BookingCourt[]>(`/venue/booking/courts?venue_id=${venueId}`),
  /** 某馆某日已占的预定(用于置灰) */
  dayBookings: (venueId: number, date: string) =>
    bget<Booking[]>(`/venue/bookings?venue_id=${venueId}&date=${date}`),
  /** 我的预定(按预定人查) */
  mine: (booker: string) => bget<Booking[]>(`/venue/bookings?booker=${encodeURIComponent(booker)}`),
  create: (b: {
    venue_id: number;
    court_no: number;
    date: string;
    slot: string;
    booker: string;
    phone: string;
  }) => bpost<CreateBookingResult>("/venue/bookings", b),
  cancel: (id: number) => bpost<Booking>(`/venue/bookings/${id}/cancel`),
};
