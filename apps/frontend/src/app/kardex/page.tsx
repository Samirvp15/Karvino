"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch, ApiClientError } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import {
  Alert,
  EmptyState,
  Field,
  MovementBadge,
  PageHeader,
  SkeletonRows,
  StockBadge,
} from "@/components/ui";
import type { KardexMovement, Paginated, Product } from "@/types";

type KardexResponse = {
  product: Product;
  movements: Paginated<KardexMovement>;
};

export default function KardexPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState("");
  const [product, setProduct] = useState<Product | null>(null);
  const [movements, setMovements] = useState<KardexMovement[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    void apiFetch<Paginated<Product>>("/products?per_page=100")
      .then((data) => {
        setProducts(data.data);
        if (data.data[0]) {
          setProductId(String(data.data[0].id));
        }
      })
      .catch((err) => {
        setError(err instanceof ApiClientError ? err.message : "Error al cargar productos");
      })
      .finally(() => setBooting(false));
  }, []);

  const loadKardex = useCallback(async (id: string) => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<KardexResponse>(`/kardex/${id}?per_page=50`);
      setProduct(data.product);
      setMovements(data.movements.data);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Error al cargar kardex");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (productId) {
      void loadKardex(productId);
    }
  }, [productId, loadKardex]);

  return (
    <div className="section-stack">
      <section className="section-form panel">
        <PageHeader
          title="Kardex por producto"
          description="Selecciona un producto arriba para ver su historial de movimientos abajo."
        />

        <div className="form-grid">
          <Field label="Producto">
            <select
              className="input"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              disabled={booting || products.length === 0}
            >
              {products.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.brand})
                </option>
              ))}
            </select>
          </Field>
        </div>

        {product ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-sm">
            <span className="font-semibold">{product.name}</span>
            <span className="text-[var(--muted)]">{product.brand}</span>
            <span className="badge badge-muted">{product.type}</span>
            <span className="text-[var(--muted)]">{formatMoney(product.sale_price)}</span>
            <StockBadge stock={product.stock} />
          </div>
        ) : null}

        {error ? (
          <div className="mt-3">
            <Alert tone="error">{error}</Alert>
          </div>
        ) : null}
      </section>

      <section className="section-results">
        <div className="panel-flush">
          <div className="border-b border-[var(--line)] px-4 py-4">
            <h2 className="font-[family-name:var(--font-display)] text-xl">
              Resultados · movimientos
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Fecha, tipo, cantidad, stock anterior/nuevo y referencia
            </p>
          </div>

          {booting || loading ? (
            <SkeletonRows rows={6} />
          ) : movements.length === 0 ? (
            <EmptyState
              title="Sin movimientos"
              description="Este producto aún no tiene historial de kardex."
            />
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Tipo</th>
                    <th>Cantidad</th>
                    <th>Stock ant.</th>
                    <th>Stock nuevo</th>
                    <th>Referencia</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((movement) => (
                    <tr key={movement.id}>
                      <td className="whitespace-nowrap text-[var(--muted)]">
                        {formatDate(movement.created_at)}
                      </td>
                      <td>
                        <MovementBadge type={movement.movement_type} />
                      </td>
                      <td className="font-semibold">{movement.quantity}</td>
                      <td>{movement.stock_before}</td>
                      <td className="font-semibold">{movement.stock_after}</td>
                      <td>
                        <code className="rounded bg-[var(--surface-2)] px-2 py-0.5 text-xs">
                          {movement.reference_label ?? "—"}
                        </code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
