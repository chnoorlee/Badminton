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
        "rounded-[20px] border border-[var(--line)] p-4 mb-3",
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
    <div className="mb-3.5 flex items-start justify-between">
      <div>
        <h2 className="text-[27px] font-extrabold leading-tight tracking-wide text-[var(--txt)] drop-shadow-[0_2px_12px_rgba(0,0,0,.5)]">
          {title}
        </h2>
        <span className="mt-1.5 block text-[13px] font-medium tracking-wider text-[var(--accent)]">
          {subtitle}
        </span>
      </div>
      <span className="inline-flex items-center gap-1 rounded-[7px] border border-[var(--line)] px-2 py-[3px] text-[11px] text-[var(--txt-dim)] backdrop-blur-[4px]">
        <span className="text-[10px] text-[var(--accent)]">✦</span>
        AI生成
      </span>
    </div>
  );
}

export function AiQuote({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3 rounded-[11px] bg-[var(--glass-inner)] px-3 py-2.5 text-[12.5px] leading-relaxed text-[var(--txt-dim)]">
      <span className="mr-1 font-bold text-[var(--txt-faint)]">{"“"}</span>
      {children}
    </div>
  );
}
