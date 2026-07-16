"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch, ApiClientError } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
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

  const load = useCallback(async () => {
    const [productsData, salesData] = await Promise.all([
      apiFetch<Paginated<Product>>("/products?per_page=100"),
      apiFetch<Paginated<Sale>>("/sales?per_page=20"),
    ]);
    setProducts(productsData.data);
    setSales(salesData.data);
    if (productsData.data[0] && !selectedProductId) {
      setSelectedProductId(String(productsData.data[0].id));
    }
  }, [selectedProductId]);

  useEffect(() => {
    void load().catch((err) => {
      setError(err instanceof ApiClientError ? err.message : "Error al cargar");
    });
  }, [load]);

  const cartView = useMemo(() => {
    return cart.map((line) => {
      const product = products.find((item) => item.id === line.product_id);
      const unit = Number(product?.sale_price ?? 0);
      return {
        ...line,
        product,
        unit_price: unit,
        subtotal: unit * line.quantity,
      };
    });
  }, [cart, products]);

  const total = cartView.reduce((sum, line) => sum + line.subtotal, 0);
  const itemsCount = cartView.reduce((sum, line) => sum + line.quantity, 0);

  function addToCart() {
    const productId = Number(selectedProductId);
    const qty = Number(quantity);
    if (!productId || qty < 1) return;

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

    try {
      const sale = await apiFetch<Sale>("/sales", {
        method: "POST",
        body: JSON.stringify({ items: cart }),
      });
      setMessage(`Venta ${sale.sale_number} registrada.`);
      setCart([]);
      await load();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "No se pudo crear la venta");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="panel">
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-[var(--wine)]">
          Nueva venta
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Descuenta stock automáticamente y genera kardex SALIDA.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_120px_auto]">
          <select
            className="input"
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
          >
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} (stock {product.stock}) — {formatMoney(product.sale_price)}
              </option>
            ))}
          </select>
          <input
            className="input"
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <button type="button" className="btn btn-ghost" onClick={addToCart}>
            Agregar
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-5">
          <div className="table-wrap">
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
                    <td>{line.product?.name ?? line.product_id}</td>
                    <td>{line.quantity}</td>
                    <td>{formatMoney(line.unit_price)}</td>
                    <td>{formatMoney(line.subtotal)}</td>
                    <td>
                      <button
                        type="button"
                        className="text-sm underline"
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
            <div className="text-sm">
              <p>Ítems: <strong>{itemsCount}</strong></p>
              <p className="text-lg">
                Total: <strong>{formatMoney(total)}</strong>
              </p>
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={cart.length === 0}
            >
              Confirmar venta
            </button>
          </div>

          {error ? <p className="mt-3 text-sm text-[var(--wine)]">{error}</p> : null}
          {message ? <p className="mt-3 text-sm text-[var(--ok)]">{message}</p> : null}
        </form>
      </section>

      <section className="panel">
        <h2 className="font-[family-name:var(--font-display)] text-2xl">Ventas recientes</h2>
        <div className="table-wrap mt-4">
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
                  <td>{sale.sale_number}</td>
                  <td>{formatDate(sale.created_at)}</td>
                  <td>{sale.items_count}</td>
                  <td>{formatMoney(sale.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
