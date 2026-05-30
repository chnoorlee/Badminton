export function CourtBackdrop() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden noise-overlay">
      {/* Court surface */}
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

      {/* Floating glow orbs for depth */}
      <div
        className="absolute rounded-full"
        style={{
          width: 180,
          height: 180,
          top: "8%",
          left: "10%",
          background: "radial-gradient(circle, rgba(34,224,161,0.12) 0%, transparent 70%)",
          animation: "orbFloat1 8s ease-in-out infinite",
          filter: "blur(20px)",
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 140,
          height: 140,
          top: "15%",
          right: "5%",
          background: "radial-gradient(circle, rgba(34,224,161,0.08) 0%, transparent 70%)",
          animation: "orbFloat2 10s ease-in-out infinite",
          filter: "blur(16px)",
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 100,
          height: 100,
          top: "30%",
          left: "45%",
          background: "radial-gradient(circle, rgba(255,207,74,0.06) 0%, transparent 70%)",
          animation: "orbFloat1 12s ease-in-out infinite",
          filter: "blur(14px)",
        }}
      />

      {/* Vignette overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 20%, transparent 0%, rgba(7,14,10,0.3) 100%)",
        }}
      />

      {/* Dark fade from bottom */}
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
