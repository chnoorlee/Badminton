import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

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
        className={`${outfit.variable} h-full overflow-hidden`}
        style={{
          fontFamily:
            '"Outfit","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif',
        }}
      >
        {children}
      </body>
    </html>
  );
}
