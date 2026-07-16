"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api";
import { Alert, Field } from "@/components/ui";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("admin@karvino.test");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await login(email, password);
      router.replace("/products");
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "No se pudo iniciar sesión.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,#3d1016_0%,#7a1f2b_42%,#8b6914_100%)]" />
      <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-white/10 blur-3xl animate-[softPulse_5s_ease-in-out_infinite]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#8b6914]/25 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-5xl items-center gap-8 px-4 py-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="hidden text-white lg:block">
          <p className="font-[family-name:var(--font-display)] text-6xl leading-none tracking-[0.04em]">
            Karvino
          </p>
          <p className="mt-5 max-w-md text-lg text-white/80">
            Controla catálogo, inventario, ventas y kardex en un solo flujo.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-white/75">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f0d9a0]" />
              Stock validado al vender
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f0d9a0]" />
              Kardex automático por movimiento
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f0d9a0]" />
              Trazabilidad por producto
            </li>
          </ul>
        </section>

        <form
          onSubmit={onSubmit}
          className="panel relative w-full animate-[fadeUp_0.5s_ease] border-white/30 bg-[color-mix(in_srgb,var(--surface)_94%,white)]"
        >
          <p className="font-[family-name:var(--font-display)] text-3xl text-[var(--wine)] lg:hidden">
            Karvino
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl text-[var(--ink)]">
            Iniciar sesión
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Ingresa con tu cuenta de bodega.
          </p>

          <div className="mt-6 space-y-4">
            <Field label="Correo">
              <input
                className="input"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>

            <Field label="Contraseña">
              <div className="relative">
                <input
                  className="input pr-20"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-[var(--muted)] hover:text-[var(--wine)]"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Ocultar" : "Ver"}
                </button>
              </div>
            </Field>
          </div>

          {error ? (
            <div className="mt-4">
              <Alert tone="error">{error}</Alert>
            </div>
          ) : null}

          <button
            type="submit"
            className="btn btn-primary mt-6 w-full"
            disabled={submitting}
          >
            {submitting ? "Ingresando..." : "Entrar a Karvino"}
          </button>

          <p className="mt-4 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--muted)]">
            Demo: <strong>admin@karvino.test</strong> / <strong>password</strong>
          </p>
        </form>
      </div>
    </div>
  );
}
