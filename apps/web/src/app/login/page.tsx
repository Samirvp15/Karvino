"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("admin@karvino.test");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(110,28,36,0.22),transparent_40%),radial-gradient(circle_at_80%_0%,rgba(74,16,22,0.18),transparent_35%),linear-gradient(160deg,#f7f1ea,#e8d9cb)]" />
      <div className="pointer-events-none absolute -left-16 bottom-10 h-48 w-48 rounded-full bg-[var(--wine)]/10 blur-2xl animate-[softPulse_4s_ease-in-out_infinite]" />

      <form
        onSubmit={onSubmit}
        className="panel relative w-full max-w-md animate-[fadeUp_0.5s_ease] shadow-[0_20px_60px_rgba(31,23,20,0.08)]"
      >
        <p className="font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">
          Karvino
        </p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Accede para gestionar ventas e inventario.
        </p>

        <label className="mt-6 block text-sm">
          Correo
          <input
            className="input mt-1"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="mt-4 block text-sm">
          Contraseña
          <input
            className="input mt-1"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error ? (
          <p className="mt-4 text-sm text-[var(--wine)]">{error}</p>
        ) : null}

        <button
          type="submit"
          className="btn btn-primary mt-6 w-full"
          disabled={submitting}
        >
          {submitting ? "Ingresando..." : "Ingresar"}
        </button>

        <p className="mt-4 text-xs text-[var(--muted)]">
          Demo: admin@karvino.test / password
        </p>
      </form>
    </div>
  );
}
