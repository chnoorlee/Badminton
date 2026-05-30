import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";

export function ReviewCard() {
  return (
    <section>
      <CardHead
        title="今天这球 · 复盘"
        subtitle="检测到你打了 92 分钟"
      />

      <GlassPanel>
        <ul>
          <li className="flex items-start gap-2 py-1 text-[12px] leading-snug">
            <span className="mt-px shrink-0 text-[12px] text-[var(--accent)]">✓</span>
            <div className="min-w-0">
              <b className="font-bold">今日高光</b>：网前搓球成功率比上周 ↑18%
              <span className="ml-1 text-[10px] font-normal text-[var(--txt-faint)]">
                手感越来越细腻了
              </span>
            </div>
          </li>
          <li className="flex items-start gap-2 py-1 text-[12px] leading-snug">
            <span className="mt-px shrink-0 text-[12px] text-[var(--gold)]">!</span>
            <div className="min-w-0">
              <b className="font-bold">就改这一个</b>：反手过渡球总下网
              <span className="ml-1 text-[10px] font-normal text-[var(--txt-faint)]">
                8 次里下网 5 次
              </span>
            </div>
          </li>
        </ul>
      </GlassPanel>

      <GlassPanel>
        <div className="mb-2 text-[12px] font-bold text-[var(--accent)]">
          反手过渡 · 30 秒拆解
        </div>
        <ol>
          {[
            "引拍放松，拍面提前朝向出球方向",
            "击球点放在身体右前、别等球落到身侧",
            "手腕是「收」不是「抡」，送一下即可",
          ].map((step, i) => (
            <li
              key={i}
              className="flex items-center gap-2 py-1 text-[12px] text-[var(--txt)]"
            >
              <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[rgba(34,224,161,.16)] text-[10px] font-bold text-[var(--accent)]">
                {i + 1}
              </span>
              <span className="min-w-0">{step}</span>
            </li>
          ))}
        </ol>
        <AiQuote>
          和你今天的击球点对比：你普遍晚了半拍 → 先解决这个。
        </AiQuote>
      </GlassPanel>
    </section>
  );
}
