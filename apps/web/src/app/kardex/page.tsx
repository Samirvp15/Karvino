"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch, ApiClientError } from "@/lib/api";
import { formatDate } from "@/lib/format";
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
      });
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
    <section className="panel">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-[var(--wine)]">
            Kardex por producto
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Historial de movimientos con stock anterior y nuevo.
          </p>
        </div>
        <label className="block text-sm md:w-80">
          Producto
          <select
            className="input mt-1"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
          >
            {products.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.brand})
              </option>
            ))}
          </select>
        </label>
      </div>

      {product ? (
        <p className="mt-4 text-sm text-[var(--muted)]">
          Stock actual de <strong>{product.name}</strong>:{" "}
          <span className="text-[var(--ink)]">{product.stock}</span>
        </p>
      ) : null}

      {error ? <p className="mt-4 text-sm text-[var(--wine)]">{error}</p> : null}

      <div className="table-wrap mt-5">
        {loading ? (
          <p className="text-sm text-[var(--muted)]">Cargando movimientos...</p>
        ) : (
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
                  <td>{formatDate(movement.created_at)}</td>
                  <td>
                    <span
                      className={
                        movement.movement_type === "SALIDA"
                          ? "text-[var(--wine)]"
                          : movement.movement_type === "INGRESO"
                            ? "text-[var(--ok)]"
                            : "text-[var(--warn)]"
                      }
                    >
                      {movement.movement_type}
                    </span>
                  </td>
                  <td>{movement.quantity}</td>
                  <td>{movement.stock_before}</td>
                  <td>{movement.stock_after}</td>
                  <td>{movement.reference_label ?? "—"}</td>
                </tr>
              ))}
              {movements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-[var(--muted)]">
                    Sin movimientos
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
