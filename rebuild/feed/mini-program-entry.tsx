"use client";

/**
 * 打开抖音小程序详情页(本轮 mock)。
 * 接入时替换为抖音 schema/deeplink:tt.miniProgram.navigateTo / snssdk schema url。
 */
import type { MiniProgramLink } from "./types";

export function openMiniProgram(link: MiniProgramLink): void {
  const query = link.params
    ? "?" + new URLSearchParams(link.params).toString()
    : "";
  const target = `${link.path}${query}`;
  console.info("[openMiniProgram]", link.appId, target);
  if (typeof window !== "undefined") {
    window.alert(`进入小程序查看详情:${target}`);
  }
}
