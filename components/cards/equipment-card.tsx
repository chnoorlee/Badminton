import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";

export function EquipmentCard() {
  return (
    <section>
      <CardHead title="装备 · 该换线了" subtitle="懂你拍子的小细节" />

      <GlassPanel>
        <p className="text-[13.5px] leading-relaxed text-[var(--txt-dim)]">
          你这支拍的线已经打了{" "}
          <b className="font-bold text-[var(--txt)]">
            7 周（约 28 场）
          </b>
          ，弹性正在下降 —— 上次那记杀球「啪」声变闷，大概率就是它。
        </p>
        <div className="mt-2 text-[13px]">
          {[
            ["你的打法（双打 · 偏进攻）", "推荐 28–30 磅"],
            ["想要耐打还是弹速", "弹速优先"],
            ["手感偏好", "中杆稍软"],
          ].map(([label, value], i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b border-[var(--line)] py-2.5 last:border-b-0"
            >
              <span className="text-[var(--txt)]">{label}</span>
              <span className="font-bold text-[var(--accent)]">{value}</span>
            </div>
          ))}
        </div>
      </GlassPanel>

      <GlassPanel className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl text-2xl"
            style={{
              background: "linear-gradient(135deg, #2a8f63, #134d34)",
            }}
          >
            🏸
          </div>
          <div className="flex-1">
            <div className="text-[14.5px] font-bold">高弹耐打线 BG-66UM ›</div>
            <div className="mt-1.5 flex flex-wrap gap-[5px]">
              {["弹速好", "击球脆", "双打首选", "性价比高"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-[6px] bg-white/8 px-[7px] py-[2px] text-[10.5px] text-[var(--txt-dim)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
        <AiQuote>
          和你现在的线同价位，弹性高一档，适合你这种发力型选手。
        </AiQuote>
      </GlassPanel>
    </section>
  );
}
