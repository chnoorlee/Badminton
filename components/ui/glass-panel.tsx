import { cn } from "@/lib/utils";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export function GlassPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "rounded-[16px] border-[var(--line)] px-3 py-3 mb-2.5 overflow-hidden bg-transparent shadow-none",
        "bg-[var(--glass)] shadow-[0_8px_30px_rgba(0,0,0,.3)_inset,0_1px_0_rgba(255,255,255,.06)_inset]",
        "backdrop-blur-[18px]",
        "glass-border-top animate-fade-in-up",
        className
      )}
    >
      {children}
    </Card>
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
    <CardHeader className="mb-2.5 flex items-start justify-between gap-2 px-[2px] py-0">
      <div className="min-w-0">
        <CardTitle
          className="text-[22px] font-extrabold leading-tight tracking-wide text-[var(--txt)] drop-shadow-[0_2px_12px_rgba(0,0,0,.5)] animate-fade-in-up"
          style={{ fontFamily: "var(--font-outfit), sans-serif" }}
        >
          {title}
        </CardTitle>
        <CardDescription className="mt-1 block text-[11px] font-medium tracking-wider text-[var(--accent)] animate-fade-in-up stagger-2">
          {subtitle}
        </CardDescription>
      </div>
    </CardHeader>
  );
}

export function AiQuote({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-2 rounded-[11px] bg-[var(--glass-inner)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--txt-dim)] relative overflow-hidden border-l-2 border-[var(--accent)]">
      <span className="mr-0.5 font-bold text-[var(--accent)]">{"“"}</span>
      {children}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(90deg, transparent, rgba(34,224,161,0.15), transparent)",
          backgroundSize: "200% 100%",
          animation: "shimmer 4s linear infinite",
        }}
      />
    </div>
  );
}
