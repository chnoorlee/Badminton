/**
 * 抖音 App 内「店铺 / 商品」跳转接口(预留)。
 * 契约:每个商品一条链接 —— product.douyin_url(由爬虫/运营后台填充)。
 *
 * 接入抖音后在此替换为官方能力:
 *   - 小程序内:tt.miniProgram.navigateTo / tt.navigateToMiniProgram
 *   - 端外 H5:抖音 schema(snssdk1128://…)或短链 deeplink
 * 现在:有 douyin_url 就开链接,没有则提示"待接入"(不阻塞流程)。
 */
import type { Product } from "./api";

export function openDouyinShop(p: Product): void {
  const link = (p.douyin_url ?? "").trim();
  if (typeof window === "undefined") return;

  const tt = (window as unknown as { tt?: { navigateToMiniProgram?: (o: unknown) => void } }).tt;
  if (link && tt?.navigateToMiniProgram) {
    // 真机抖音:跳到小店小程序/商品页(预留,参数按抖音开放平台规范补全)
    tt.navigateToMiniProgram({ appId: "", path: link });
    return;
  }
  if (link) {
    window.open(link, "_blank", "noreferrer");
    return;
  }
  window.alert(`[抖音小店] 该商品的跳转链接待接入\n${p.brand} · ${p.name}`);
}
