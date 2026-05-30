import { cn } from "@/lib/utils";

export function GlassPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-[var(--line)] px-3 py-3 mb-2.5 overflow-hidden",
        "bg-[var(--glass)] shadow-[0_8px_30px_rgba(0,0,0,.3)_inset,0_2px_0_rgba(255,255,255,.04)_inset]",
        "backdrop-blur-[18px]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHead({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-2.5 flex items-start justify-between gap-2 px-[2px]">
      <div className="min-w-0">
        <h2 className="text-[22px] font-extrabold leading-tight tracking-wide text-[var(--txt)] drop-shadow-[0_2px_12px_rgba(0,0,0,.5)]">
          {title}
        </h2>
        <span className="mt-1 block text-[11px] font-medium tracking-wider text-[var(--accent)]">
          {subtitle}
        </span>
      </div>
      <span className="shrink-0 inline-flex items-center gap-1 rounded-[7px] border border-[var(--line)] px-2 py-[2px] text-[10px] text-[var(--txt-dim)] backdrop-blur-[4px]">
        <span className="text-[9px] text-[var(--accent)]">✦</span>
        AI生成
      </span>
    </div>
  );
}

export function AiQuote({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-2 rounded-[11px] bg-[var(--glass-inner)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--txt-dim)]">
      <span className="mr-0.5 font-bold text-[var(--txt-faint)]">{"“"}</span>
      {children}
    </div>
  );
}
