"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { apiFetch, ApiClientError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { Paginated, Product } from "@/types";

const emptyForm = {
  name: "",
  brand: "",
  type: "Tinto",
  presentation: "750ml",
  sale_price: "",
  stock: "0",
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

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
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "No se pudo guardar");
    }
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      brand: product.brand,
      type: product.type,
      presentation: product.presentation,
      sale_price: String(product.sale_price),
      stock: String(product.stock),
    });
  }

  async function removeProduct(id: number) {
    if (!confirm("¿Eliminar este producto?")) return;
    try {
      await apiFetch(`/products/${id}`, { method: "DELETE" });
      await loadProducts();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "No se pudo eliminar");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <section className="panel h-fit">
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-[var(--wine)]">
          {editingId ? "Editar producto" : "Nuevo producto"}
        </h1>
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          {(
            [
              ["name", "Nombre"],
              ["brand", "Marca"],
              ["type", "Tipo"],
              ["presentation", "Presentación"],
              ["sale_price", "Precio de venta"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block text-sm">
              {label}
              <input
                className="input mt-1"
                value={form[key]}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                required
              />
            </label>
          ))}

          {!editingId ? (
            <label className="block text-sm">
              Stock inicial
              <input
                className="input mt-1"
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
                required
              />
            </label>
          ) : null}

          {error ? <p className="text-sm text-[var(--wine)]">{error}</p> : null}

          <div className="flex gap-2 pt-2">
            <button type="submit" className="btn btn-primary">
              {editingId ? "Actualizar" : "Registrar"}
            </button>
            {editingId ? (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancelar
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Catálogo</h2>
            <p className="text-sm text-[var(--muted)]">Lista de vinos registrados</p>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-[var(--muted)]">Cargando...</p>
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
                  <th />
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="font-medium">{product.name}</div>
                      <div className="text-sm text-[var(--muted)]">{product.brand}</div>
                    </td>
                    <td>{product.type}</td>
                    <td>{product.presentation}</td>
                    <td>{formatMoney(product.sale_price)}</td>
                    <td>{product.stock}</td>
                    <td className="space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        className="text-sm text-[var(--wine)] underline"
                        onClick={() => startEdit(product)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="text-sm text-[var(--muted)] underline"
                        onClick={() => void removeProduct(product.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
