import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "羽球懂你卡 · 刷到懂你的瞬间",
  description: "抖音 AI 创变者计划 2026 · 羽毛球「懂你卡片」",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body
        className="h-full overflow-hidden"
        style={{
          fontFamily:
            '"PingFang SC","Hiragino Sans GB","Microsoft YaHei UI","Noto Sans SC","Segoe UI",sans-serif',
        }}
      >
        {children}
      </body>
    </html>
  );
}
