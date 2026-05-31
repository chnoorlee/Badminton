const BACKDROPS: Record<string, string> = {
  shopping: "/court-bg-shopping.jpg",
  tournament: "/court-bg-tournament.jpg",
  coaching: "/court-bg-coaching.jpg",
  venue: "/court-bg-venue.jpg",
};

export function CourtBackdrop({ page }: { page: keyof typeof BACKDROPS }) {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden noise-overlay">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={BACKDROPS[page]}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Dark fade from bottom */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(7,14,10,.3) 0%, rgba(7,14,10,.55) 30%, rgba(7,14,10,.85) 65%, #070e0a 100%)",
        }}
      />

      {/* Subtle color tint */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(31,107,74,.15) 0%, rgba(15,58,40,.1) 40%, transparent 100%)",
        }}
      />
    </div>
  );
}
