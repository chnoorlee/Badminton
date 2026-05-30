import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
        className={`${geistSans.variable} ${geistMono.variable} h-full overflow-hidden`}
        style={{
          fontFamily:
            '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif',
        }}
      >
        {children}
      </body>
    </html>
  );
}
