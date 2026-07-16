"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

const links = [
  { href: "/products", label: "Productos" },
  { href: "/inventory", label: "Inventario" },
  { href: "/sales", label: "Ventas" },
  { href: "/kardex", label: "Kardex" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/login";

  useEffect(() => {
    if (!loading && !user && !isLogin) {
      router.replace("/login");
    }
    if (!loading && user && isLogin) {
      router.replace("/products");
    }
  }, [loading, user, isLogin, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--ink)]">
        <p className="font-[family-name:var(--font-display)] text-2xl tracking-wide">
          Karvino
        </p>
      </div>
    );
  }

  if (isLogin) {
    return <>{children}</>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(110,28,36,0.12),_transparent_55%),linear-gradient(180deg,#f7f3ee_0%,#efe6dc_100%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6 md:px-8">
        <header className="mb-8 flex flex-col gap-4 border-b border-[var(--line)] pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-[family-name:var(--font-display)] text-3xl tracking-[0.04em] text-[var(--wine)] md:text-4xl">
              Karvino
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Ventas, inventario y kardex de vinos
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-[var(--muted)]">{user.name}</span>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-md border border-[var(--line)] px-3 py-1.5 transition hover:border-[var(--wine)] hover:text-[var(--wine)]"
            >
              Salir
            </button>
          </div>
        </header>

        <nav className="mb-8 flex flex-wrap gap-2">
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-2 text-sm transition ${
                  active
                    ? "bg-[var(--wine)] text-[var(--paper)]"
                    : "bg-white/60 text-[var(--ink)] hover:bg-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <main className="flex-1 animate-[fadeUp_0.45s_ease]">{children}</main>
      </div>
    </div>
  );
}
