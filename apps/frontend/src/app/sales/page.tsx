"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch, ApiClientError } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import {
  Alert,
  EmptyState,
  Field,
  PageHeader,
  SkeletonRows,
  StockBadge,
} from "@/components/ui";
import type { Paginated, Product, Sale } from "@/types";

type CartLine = {
  product_id: number;
  quantity: number;
};

export default function SalesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [productsData, salesData] = await Promise.all([
      apiFetch<Paginated<Product>>("/products?per_page=100"),
      apiFetch<Paginated<Sale>>("/sales?per_page=20"),
    ]);
    setProducts(productsData.data);
    setSales(salesData.data);
    setSelectedProductId((current) =>
      current || (productsData.data[0] ? String(productsData.data[0].id) : ""),
    );
  }, []);

  useEffect(() => {
    setLoading(true);
    void load()
      .catch((err) => {
        setError(err instanceof ApiClientError ? err.message : "Error al cargar");
      })
      .finally(() => setLoading(false));
  }, [load]);

  const selected = products.find((item) => String(item.id) === selectedProductId);

  const cartView = useMemo(() => {
    return cart.map((line) => {
      const product = products.find((item) => item.id === line.product_id);
      const unit = Number(product?.sale_price ?? 0);
      return {
        ...line,
        product,
        unit_price: unit,
        subtotal: unit * line.quantity,
        available: product?.stock ?? 0,
      };
    });
  }, [cart, products]);

  const total = cartView.reduce((sum, line) => sum + line.subtotal, 0);
  const itemsCount = cartView.reduce((sum, line) => sum + line.quantity, 0);
  const overStock = cartView.some((line) => line.quantity > line.available);

  function addToCart() {
    const productId = Number(selectedProductId);
    const qty = Number(quantity);
    if (!productId || qty < 1) return;

    const product = products.find((item) => item.id === productId);
    if (!product) return;

    const existingQty = cart.find((line) => line.product_id === productId)?.quantity ?? 0;
    if (existingQty + qty > product.stock) {
      setError(
        `Stock insuficiente para ${product.name}. Disponible: ${product.stock}.`,
      );
      return;
    }

    setError(null);
    setCart((prev) => {
      const existing = prev.find((line) => line.product_id === productId);
      if (existing) {
        return prev.map((line) =>
          line.product_id === productId
            ? { ...line, quantity: line.quantity + qty }
            : line,
        );
      }
      return [...prev, { product_id: productId, quantity: qty }];
    });
    setQuantity("1");
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);

    try {
      const sale = await apiFetch<Sale>("/sales", {
        method: "POST",
        body: JSON.stringify({ items: cart }),
      });
      setMessage(`Venta ${sale.sale_number} registrada correctamente.`);
      setCart([]);
      await load();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "No se pudo crear la venta");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="section-stack">
      <section className="section-form panel">
        <PageHeader
          title="Nueva venta"
          description="Arma el carrito arriba. Al confirmar se descuenta stock y se registra kardex SALIDA."
        />

        <div className="form-grid">
          <Field label="Producto">
            <select
              className="input"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              disabled={products.length === 0}
            >
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} · stock {product.stock} · {formatMoney(product.sale_price)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Cantidad">
            <input
              className="input"
              type="number"
              min={1}
              max={selected?.stock ?? undefined}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </Field>
          <div className="flex items-end">
            <button
              type="button"
              className="btn btn-ghost w-full"
              onClick={addToCart}
              disabled={!selected || selected.stock < 1}
            >
              Agregar al carrito
            </button>
          </div>
          {selected ? (
            <div className="flex items-end pb-2 text-sm text-[var(--muted)]">
              Disponible: <span className="ml-2"><StockBadge stock={selected.stock} /></span>
            </div>
          ) : null}
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          {cartView.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--line)]">
              <EmptyState
                title="Carrito vacío"
                description="Agrega uno o más vinos para registrar la venta."
              />
            </div>
          ) : (
            <div className="table-wrap rounded-xl border border-[var(--line)]">
              <table className="data">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cant.</th>
                    <th>P. unit.</th>
                    <th>Subtotal</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {cartView.map((line) => (
                    <tr key={line.product_id}>
                      <td>
                        <div className="font-medium">{line.product?.name}</div>
                        {line.quantity > line.available ? (
                          <span className="badge badge-danger mt-1">Sin stock</span>
                        ) : null}
                      </td>
                      <td>{line.quantity}</td>
                      <td>{formatMoney(line.unit_price)}</td>
                      <td className="font-semibold">{formatMoney(line.subtotal)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            setCart((prev) =>
                              prev.filter((item) => item.product_id !== line.product_id),
                            )
                          }
                        >
                          Quitar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--surface-2)] px-4 py-3">
            <div>
              <p className="text-sm text-[var(--muted)]">
                {itemsCount} unidad{itemsCount === 1 ? "" : "es"} en carrito
              </p>
              <p className="font-[family-name:var(--font-display)] text-2xl text-[var(--wine)]">
                {formatMoney(total)}
              </p>
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={cart.length === 0 || saving || overStock}
            >
              {saving ? "Procesando..." : "Confirmar venta"}
            </button>
          </div>

          {error ? <Alert tone="error">{error}</Alert> : null}
          {message ? <Alert tone="success">{message}</Alert> : null}
        </form>
      </section>

      <section className="section-results">
        <div className="panel-flush">
          <div className="border-b border-[var(--line)] px-4 py-4">
            <h2 className="font-[family-name:var(--font-display)] text-xl">
              Resultados · ventas recientes
            </h2>
            <p className="text-sm text-[var(--muted)]">Últimos movimientos de salida</p>
          </div>

          {loading ? (
            <SkeletonRows rows={6} />
          ) : sales.length === 0 ? (
            <EmptyState title="Sin ventas" description="Las ventas confirmadas aparecerán aquí." />
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Nro</th>
                    <th>Fecha</th>
                    <th>Cant.</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale.id}>
                      <td className="font-medium">{sale.sale_number}</td>
                      <td className="text-[var(--muted)]">{formatDate(sale.created_at)}</td>
                      <td>{sale.items_count}</td>
                      <td className="font-semibold">{formatMoney(sale.total)}</td>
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
