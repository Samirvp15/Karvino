"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { Paginated, Product } from "@/types";

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    const data = await apiFetch<Paginated<Product>>("/products?per_page=100");
    setProducts(data.data);
    if (data.data[0] && !productId) {
      setProductId(String(data.data[0].id));
    }
  }, [productId]);

  useEffect(() => {
    void loadProducts().catch((err) => {
      setError(err instanceof ApiClientError ? err.message : "Error al cargar productos");
    });
  }, [loadProducts]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);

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
      setMessage("Ingreso de stock registrado.");
      setQuantity("1");
      setReference("");
      setNotes("");
      await loadProducts();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "No se pudo registrar el ingreso");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <section className="panel">
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-[var(--wine)]">
          Ingreso de stock
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Registra reposición de inventario. Genera movimiento de kardex tipo INGRESO.
        </p>

        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <label className="block text-sm">
            Producto
            <select
              className="input mt-1"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              required
            >
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} — stock {product.stock}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            Cantidad
            <input
              className="input mt-1"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </label>

          <label className="block text-sm">
            Referencia
            <input
              className="input mt-1"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="OC-1234"
            />
          </label>

          <label className="block text-sm">
            Notas
            <textarea
              className="input mt-1 min-h-24"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          {error ? <p className="text-sm text-[var(--wine)]">{error}</p> : null}
          {message ? <p className="text-sm text-[var(--ok)]">{message}</p> : null}

          <button type="submit" className="btn btn-primary">
            Registrar ingreso
          </button>
        </form>
      </section>

      <section className="panel">
        <h2 className="font-[family-name:var(--font-display)] text-2xl">Stock actual</h2>
        <div className="table-wrap mt-4">
          <table className="data">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Marca</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.brand}</td>
                  <td className="font-semibold">{product.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
