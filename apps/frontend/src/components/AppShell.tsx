"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

const SIDEBAR_WIDTH = "240px";

const links = [
  {
    href: "/products",
    label: "Productos",
    hint: "Catálogo",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M8 3h8l1 8a5 5 0 0 1-10 0L8 3Z" stroke="currentColor" strokeWidth="1.7" />
        <path d="M12 16v5M9 21h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/inventory",
    label: "Inventario",
    hint: "Ingresos",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M4 7h16v12H4V7Z" stroke="currentColor" strokeWidth="1.7" />
        <path d="M8 7V5h8v2M12 11v5M9.5 13.5 12 11l2.5 2.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    href: "/sales",
    label: "Ventas",
    hint: "POS",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M4 7h16l-1.2 10.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8L4 7Z" stroke="currentColor" strokeWidth="1.7" />
        <path d="M8 7V5a4 4 0 0 1 8 0v2" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    ),
  },
  {
    href: "/kardex",
    label: "Kardex",
    hint: "Movimientos",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M5 4h14v16H5V4Z" stroke="currentColor" strokeWidth="1.7" />
        <path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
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
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(122,31,43,0.16),transparent_42%),linear-gradient(160deg,#f7f3ee,#e8dfd3)]" />
        <div className="relative text-center">
          <p className="font-[family-name:var(--font-display)] text-4xl tracking-[0.06em] text-[var(--wine)]">
            Karvino
          </p>
          <div className="mx-auto mt-4 h-1 w-24 overflow-hidden rounded-full bg-[var(--line)]">
            <div className="h-full w-1/2 animate-[shimmer_1.2s_linear_infinite] bg-[var(--wine)]" />
          </div>
        </div>
      </div>
    );
  }

  if (isLogin) {
    return <>{children}</>;
  }

  if (!user) {
    return null;
  }

  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(122,31,43,0.08),transparent_45%),linear-gradient(180deg,#f8f4ee_0%,#efe6da_100%)]" />

      {/* Sidebar pegado a la izquierda */}
      <aside
        className="fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-[var(--line)] bg-[var(--surface)] lg:flex"
        style={{ width: SIDEBAR_WIDTH }}
      >
        <div className="border-b border-[var(--line)] px-5 py-5">
          <p className="font-[family-name:var(--font-display)] text-[1.85rem] leading-none tracking-[0.04em] text-[var(--wine)]">
            Karvino
          </p>
          <p className="mt-2 text-xs text-[var(--muted)]">Bodega · ventas · kardex</p>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${active ? "active" : ""}`}
              >
                {link.icon}
                <span className="flex flex-col">
                  <span className="text-sm font-semibold leading-tight">{link.label}</span>
                  <span className={`text-[11px] ${active ? "text-white/75" : "text-[var(--muted)]"}`}>
                    {link.hint}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--line)] p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--wine-soft)] text-xs font-bold text-[var(--wine)]">
              {initials || "K"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-[var(--muted)]">{user.email}</p>
            </div>
          </div>
          <button type="button" onClick={() => void logout()} className="btn btn-ghost w-full btn-sm">
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Contenido a ancho completo */}
      <div
        className="relative flex min-h-screen flex-col lg:pl-[240px]"
      >
        <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-[family-name:var(--font-display)] text-2xl text-[var(--wine)]">
                Karvino
              </p>
              <p className="text-xs text-[var(--muted)]">{user.name}</p>
            </div>
            <button type="button" onClick={() => void logout()} className="btn btn-ghost btn-sm">
              Salir
            </button>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto pb-1">
            {links.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-[var(--wine)] text-white"
                      : "bg-[var(--surface)] text-[var(--muted)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="page-enter flex min-h-0 flex-1 flex-col p-4 md:p-5 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
