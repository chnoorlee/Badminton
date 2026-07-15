import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { EQUIPMENT_PRODUCTS } from "@/lib/expanded-mock-data";

export function ShoppingCard() {
  const [showSpecs, setShowSpecs] = useState(false);

  return (
    <section className="h-full flex flex-col overflow-y-auto hide-scrollbar pb-2 [overscroll-behavior:contain] gap-1.5">
      <CardHead title="装备推荐" subtitle="根据你的打法，AI 帮你挑好物" />

      {/* ── 主推球拍 ── */}
      <Panel className="stagger-1">
        <span className="text-[11px] font-extrabold tracking-wide text-[var(--txt)] drop-shadow-[0_0_10px_rgba(34,224,161,.2)] block">
          你常打后场进攻，这支更趁手
        </span>

        <div className="mt-1.5 flex gap-2 items-center">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}
          >
            🏸
            <div className="absolute inset-0 opacity-30" style={{ background: "linear-gradient(135deg, transparent 40%, rgba(34,224,161,0.3))" }} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-bold leading-snug">
              {EQUIPMENT_PRODUCTS.featured.name}
            </div>
            <div className="mt-0.5 text-[14px] font-extrabold text-[var(--accent)] text-glow-accent">
              {EQUIPMENT_PRODUCTS.featured.price}
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {EQUIPMENT_PRODUCTS.featured.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="rounded-[5px] bg-white/8 px-[5px] py-[1px] text-[9px] text-[var(--txt-dim)] border-none h-auto"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <AiQuote>
          {EQUIPMENT_PRODUCTS.featured.reason}
        </AiQuote>
      </GlassPanel>

      {/* Secondary products */}
      <GlassPanel className="stagger-3">
        {EQUIPMENT_PRODUCTS.secondary.map((product, index) => (
          <div key={product.name}>
            {index > 0 ? <Separator className="bg-[var(--line)]" /> : null}
            <div className={index === 0 ? "flex items-center gap-2.5 pb-2" : "flex items-center gap-2.5 pt-2"}>
              <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg text-sm" style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}>
                {product.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11.5px] font-bold">{product.name}</div>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[var(--accent)]">{product.price}</span>
                  <span className="text-[10px] text-[var(--gold)]">{product.rating}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </GlassPanel>
    </section>
  );
}
