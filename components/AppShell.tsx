"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navItems = [
  { href: "/", label: "현황" },
  { href: "/orders", label: "오늘 주문" },
  { href: "/settings", label: "설정" },
  { href: "/trades", label: "거래 기록" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen bg-paper pb-24">
      <header className="border-b border-ink/10 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-xs font-semibold text-steel">TQQQ · 40분할 · 수동 주문</p>
            <h1 className="text-xl font-bold text-ink">무한매수 V4.0 도우미</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-ink/10 bg-white">
        <div className="mx-auto grid max-w-5xl grid-cols-4">
          {navItems.map((item) => (
            <Link
              className={`px-2 py-3 text-center text-xs font-semibold transition ${pathname === item.href ? "bg-ink text-white" : "text-ink/65 hover:bg-paper"}`}
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
