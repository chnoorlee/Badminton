export function IPhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex items-center justify-center min-h-dvh p-6"
      style={{
        background:
          "radial-gradient(120% 80% at 50% 0%, #15241d 0%, #0a120e 60%, #060a08 100%)",
      }}
    >
      {/* Phone body */}
      <div
        className="relative bg-black shrink-0"
        style={{
          width: 392,
          height: 820,
          borderRadius: 46,
          padding: 11,
          boxShadow:
            "0 0 0 2px #2a2a2a, 0 40px 90px rgba(0,0,0,.7), 0 0 80px rgba(34,224,161,0.03)",
        }}
      >
        {/* Dynamic island */}
        <div
          className="absolute z-[60]"
          style={{
            top: 12,
            left: "50%",
            transform: "translateX(-50%)",
            width: 118,
            height: 32,
            background: "#000",
            borderRadius: 20,
          }}
        />

        {/* Screen */}
        <div
          className="relative h-full w-full overflow-hidden bg-[#08110c]"
          style={{ borderRadius: 36 }}
        >
          {children}

          {/* Screen edge glow */}
          <div
            className="pointer-events-none absolute inset-0 z-[55]"
            style={{
              borderRadius: 36,
              boxShadow:
                "inset 0 0 30px rgba(34,224,161,0.04), inset 0 0 60px rgba(0,0,0,0.15)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
