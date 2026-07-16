export function Alert({
  tone = "info",
  children,
}: {
  tone?: "error" | "success" | "info";
  children: React.ReactNode;
}) {
  return <div className={`alert alert-${tone}`}>{children}</div>;
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="empty">
      <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--wine-soft)] text-[var(--wine)]">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M8 3h8l1 7a5 5 0 0 1-10 0L8 3Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path d="M12 15v6M9 21h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
      <p className="font-semibold text-[var(--ink)]">{title}</p>
      {description ? <p className="max-w-sm text-sm">{description}</p> : null}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-[1.75rem] leading-tight text-[var(--wine)] md:text-[2rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-xl text-sm text-[var(--muted)]">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function StockBadge({ stock }: { stock: number }) {
  const tone =
    stock <= 5 ? "badge-danger" : stock <= 15 ? "badge-warn" : "badge-ok";
  const width = Math.min(100, Math.max(8, (stock / 50) * 100));
  const barColor =
    stock <= 5 ? "var(--danger)" : stock <= 15 ? "var(--warn)" : "var(--ok)";

  return (
    <div className="flex items-center gap-2">
      <span className={`badge ${tone}`}>{stock}</span>
      <div className="stock-bar" title={`Stock: ${stock}`}>
        <span style={{ width: `${width}%`, background: barColor }} />
      </div>
    </div>
  );
}

export function MovementBadge({
  type,
}: {
  type: "AJUSTE_INICIAL" | "INGRESO" | "SALIDA" | string;
}) {
  if (type === "SALIDA") return <span className="badge badge-danger">SALIDA</span>;
  if (type === "INGRESO") return <span className="badge badge-ok">INGRESO</span>;
  return <span className="badge badge-warn">AJUSTE</span>;
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton h-10 w-full" />
      ))}
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-[var(--muted)]">{hint}</span> : null}
    </label>
  );
}
