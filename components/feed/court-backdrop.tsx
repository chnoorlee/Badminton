export function CourtBackdrop() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-[-20%_-20%_auto_-20%] h-[62%]"
        style={{
          background:
            "linear-gradient(180deg, #2a8f63 0%, #1c6e4a 55%, #134d34 100%)",
          transform: "perspective(520px) rotateX(42deg)",
          transformOrigin: "top",
        }}
      >
        <svg
          viewBox="0 0 400 300"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-70"
        >
          <g stroke="rgba(255,255,255,.55)" strokeWidth="1.5" fill="none">
            <rect x="60" y="20" width="280" height="260" />
            <line x1="60" y1="70" x2="340" y2="70" />
            <line x1="60" y1="230" x2="340" y2="230" />
            <line x1="200" y1="20" x2="200" y2="70" />
            <line x1="200" y1="230" x2="200" y2="280" />
            <line x1="120" y1="70" x2="120" y2="230" />
            <line x1="280" y1="70" x2="280" y2="230" />
            <line
              x1="60"
              y1="150"
              x2="340"
              y2="150"
              strokeDasharray="4 6"
            />
          </g>
        </svg>
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(8,17,12,.05) 0%, rgba(8,17,12,.45) 38%, rgba(7,14,10,.92) 70%, #070e0a 100%)",
        }}
      />
    </div>
  );
}
