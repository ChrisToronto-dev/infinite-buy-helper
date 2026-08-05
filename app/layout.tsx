import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "무한매수 V4.0 도우미",
  description: "TQQQ 40분할 수동 주문 계산기",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
