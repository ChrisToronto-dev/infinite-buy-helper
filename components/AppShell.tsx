import Link from "next/link";
import type { ReactNode } from "react";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/orders", label: "Today Orders" },
  { href: "/settings", label: "Settings" },
  { href: "/trades", label: "Trades" },
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper pb-24">
      <header className="border-b border-ink/10 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-steel">TQQQ 40 Split</p>
            <h1 className="text-xl font-bold text-ink">Infinite Buy Helper</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-ink/10 bg-white">
        <div className="mx-auto grid max-w-5xl grid-cols-4">
          {navItems.map((item) => (
            <Link
              className="px-2 py-3 text-center text-xs font-semibold text-ink/70 transition hover:bg-paper hover:text-ink"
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
