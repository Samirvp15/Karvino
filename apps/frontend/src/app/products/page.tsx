"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch, ApiClientError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import {
  Alert,
  EmptyState,
  Field,
  PageHeader,
  SkeletonRows,
  StockBadge,
} from "@/components/ui";
import type { Paginated, Product } from "@/types";

const emptyForm = {
  name: "",
  brand: "",
  type: "Tinto",
  presentation: "750ml",
  sale_price: "",
  stock: "0",
};

const WINE_TYPES = ["Tinto", "Blanco", "Rosado", "Espumante", "Otros"];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<Paginated<Product>>("/products?per_page=50");
      setProducts(data.data);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Error al cargar");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(term) ||
        product.brand.toLowerCase().includes(term) ||
        product.type.toLowerCase().includes(term),
    );
  }, [products, search]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);

    try {
      if (editingId) {
        await apiFetch(`/products/${editingId}`, {
          method: "PUT",
          body: JSON.stringify({
            name: form.name,
            brand: form.brand,
            type: form.type,
            presentation: form.presentation,
            sale_price: Number(form.sale_price),
          }),
        });
        setSuccess("Producto actualizado.");
      } else {
        await apiFetch("/products", {
          method: "POST",
          body: JSON.stringify({
            name: form.name,
            brand: form.brand,
            type: form.type,
            presentation: form.presentation,
            sale_price: Number(form.sale_price),
            stock: Number(form.stock),
          }),
        });
        setSuccess("Producto registrado.");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setSuccess(null);
    setError(null);
    setForm({
      name: product.name,
      brand: product.brand,
      type: product.type,
      presentation: product.presentation,
      sale_price: String(product.sale_price),
      stock: String(product.stock),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeProduct(id: number) {
    if (!confirm("¿Eliminar este producto? Se aplicará soft delete.")) return;
    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      setSuccess("Producto eliminado.");
      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }
      await loadProducts();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "No se pudo eliminar");
    }
  }

  return (
    <div className="section-stack">
      <section className="section-form panel">
        <PageHeader
          title={editingId ? "Editar vino" : "Nuevo vino"}
          description={
            editingId
              ? "Actualiza datos comerciales. El stock se gestiona en Inventario."
              : "Registra un vino con stock inicial (genera kardex AJUSTE_INICIAL)."
          }
        />

        <form onSubmit={onSubmit} className="space-y-3">
          <div className="form-grid">
            <Field label="Nombre">
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Malbec Reserva"
                required
              />
            </Field>
            <Field label="Marca">
              <input
                className="input"
                value={form.brand}
                onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))}
                placeholder="Catena Zapata"
                required
              />
            </Field>
            <Field label="Tipo">
              <select
                className="input"
                value={form.type}
                onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
              >
                {WINE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Presentación">
              <input
                className="input"
                value={form.presentation}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, presentation: e.target.value }))
                }
                placeholder="750ml"
                required
              />
            </Field>
            <Field label="Precio de venta (PEN)">
              <input
                className="input"
                type="number"
                min={0.01}
                step="0.01"
                value={form.sale_price}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, sale_price: e.target.value }))
                }
                required
              />
            </Field>
            {!editingId ? (
              <Field label="Stock inicial">
                <input
                  className="input"
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
                  required
                />
              </Field>
            ) : null}
          </div>

          {error ? <Alert tone="error">{error}</Alert> : null}
          {success ? <Alert tone="success">{success}</Alert> : null}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Guardando..." : editingId ? "Actualizar" : "Registrar"}
            </button>
            {editingId ? (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                  setSuccess(null);
                }}
              >
                Cancelar
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="section-results">
        <div className="panel-flush">
          <div className="flex flex-col gap-3 border-b border-[var(--line)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl">
                Resultados · catálogo
              </h2>
              <p className="text-sm text-[var(--muted)]">
                {products.length} vino{products.length === 1 ? "" : "s"} registrado
                {products.length === 1 ? "" : "s"}
              </p>
            </div>
            <input
              className="input max-w-sm"
              placeholder="Buscar por nombre, marca o tipo…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <SkeletonRows rows={6} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title={search ? "Sin resultados" : "Aún no hay productos"}
              description={
                search
                  ? "Prueba con otro término de búsqueda."
                  : "Registra el primer vino desde el formulario superior."
              }
            />
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Tipo</th>
                    <th>Presentación</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="font-semibold">{product.name}</div>
                        <div className="text-sm text-[var(--muted)]">{product.brand}</div>
                      </td>
                      <td>
                        <span className="badge badge-muted">{product.type}</span>
                      </td>
                      <td>{product.presentation}</td>
                      <td className="font-medium">{formatMoney(product.sale_price)}</td>
                      <td>
                        <StockBadge stock={product.stock} />
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => startEdit(product)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => void removeProduct(product.id)}
                          >
                            Eliminar
                          </button>
                        </div>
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
