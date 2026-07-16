"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { apiFetch, ApiClientError } from "@/lib/api";
import {
  Alert,
  EmptyState,
  Field,
  PageHeader,
  SkeletonRows,
  StockBadge,
} from "@/components/ui";
import type { Paginated, Product } from "@/types";

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const selected = products.find((item) => String(item.id) === productId);

  const loadProducts = useCallback(async () => {
    const data = await apiFetch<Paginated<Product>>("/products?per_page=100");
    setProducts(data.data);
    setProductId((current) => current || (data.data[0] ? String(data.data[0].id) : ""));
  }, []);

  useEffect(() => {
    setLoading(true);
    void loadProducts()
      .catch((err) => {
        setError(err instanceof ApiClientError ? err.message : "Error al cargar productos");
      })
      .finally(() => setLoading(false));
  }, [loadProducts]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);

    try {
      await apiFetch("/inventory/entries", {
        method: "POST",
        body: JSON.stringify({
          product_id: Number(productId),
          quantity: Number(quantity),
          reference: reference || null,
          notes: notes || null,
        }),
      });
      setMessage(
        `Ingreso de ${quantity} u. registrado${selected ? ` en ${selected.name}` : ""}.`,
      );
      setQuantity("1");
      setReference("");
      setNotes("");
      await loadProducts();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "No se pudo registrar el ingreso");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="section-stack">
      <section className="section-form panel">
        <PageHeader
          title="Ingreso de stock"
          description="Reposición de inventario. Genera movimiento kardex tipo INGRESO."
        />

        <form onSubmit={onSubmit} className="space-y-3">
          <div className="form-grid">
            <Field label="Producto">
              <select
                className="input"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                required
                disabled={loading || products.length === 0}
              >
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} — stock {product.stock}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Cantidad a ingresar">
              <input
                className="input"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </Field>
            <Field label="Referencia">
              <input
                className="input"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="OC-1234"
              />
            </Field>
            <Field label="Notas">
              <input
                className="input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Proveedor, lote…"
              />
            </Field>
          </div>

          {selected ? (
            <div className="rounded-xl bg-[var(--surface-2)] px-3 py-2 text-sm">
              Stock actual: <strong>{selected.stock}</strong>
              {Number(quantity) > 0 ? (
                <>
                  {" "}
                  → nuevo: <strong>{selected.stock + Number(quantity || 0)}</strong>
                </>
              ) : null}
            </div>
          ) : null}

          {error ? <Alert tone="error">{error}</Alert> : null}
          {message ? <Alert tone="success">{message}</Alert> : null}

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || products.length === 0}
            >
              {saving ? "Registrando..." : "Registrar ingreso"}
            </button>
          </div>
        </form>
      </section>

      <section className="section-results">
        <div className="panel-flush">
          <div className="border-b border-[var(--line)] px-4 py-4">
            <h2 className="font-[family-name:var(--font-display)] text-xl">
              Resultados · stock actual
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Inventario disponible (ordenado por stock bajo)
            </p>
          </div>

          {loading ? (
            <SkeletonRows rows={6} />
          ) : products.length === 0 ? (
            <EmptyState
              title="Sin productos"
              description="Primero registra vinos en Productos."
            />
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Marca</th>
                    <th>Tipo</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {[...products]
                    .sort((a, b) => a.stock - b.stock)
                    .map((product) => (
                      <tr
                        key={product.id}
                        className={
                          String(product.id) === productId
                            ? "bg-[color-mix(in_srgb,var(--wine-soft)_55%,transparent)]"
                            : undefined
                        }
                      >
                        <td className="font-medium">{product.name}</td>
                        <td className="text-[var(--muted)]">{product.brand}</td>
                        <td>
                          <span className="badge badge-muted">{product.type}</span>
                        </td>
                        <td>
                          <StockBadge stock={product.stock} />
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
