# Architecture

## Visión general

Karvino es un monorepo con separación clara entre backend y frontend.

```
[Next.js Frontend] --JWT--> [Laravel Backend /api/v1] --> [PostgreSQL]
                                    |
                                    +--> ProductService
                                    +--> InventoryService
                                    +--> SaleService
                                    +--> KardexService
```

Estructura de carpetas:

```
apps/backend   # Laravel API
apps/frontend  # Next.js UI
```

## Capas backend

| Capa | Responsabilidad |
|------|-----------------|
| Controllers | Orquestación HTTP y respuestas |
| FormRequests | Validación de entrada |
| Services | Reglas de negocio y transacciones |
| Models | Persistencia Eloquent |
| Enums | Tipos de movimiento de kardex |

## Flujo crítico: venta → stock → kardex

1. Validar payload (`items` con `product_id` y `quantity`).
2. Abrir transacción DB.
3. Bloquear productos con `lockForUpdate()`.
4. Validar stock suficiente por ítem.
5. Crear `sales` + `sale_items`.
6. Descontar `products.stock`.
7. Insertar movimientos `kardex_movements` tipo `SALIDA`.
8. Commit; ante cualquier error, rollback total.

## Modelo de datos

Documentación completa: [Diseño de BD](Database.md).

Diagrama interactivo: [dbdiagram.io](https://dbdiagram.io/d/6a583b05c3a90dd98d48901b).

- `users` — autenticación JWT
- `products` — catálogo (soft delete)
- `stock_entries` — ingresos de inventario
- `sales` / `sale_items` — ventas
- `kardex_movements` — historial inmutable de movimientos

## Soft delete

Los productos no se eliminan físicamente (`deleted_at`). Las ventas históricas conservan referencias válidas.

## Auth

JWT (`php-open-source-saver/jwt-auth`) con guard `api`. El frontend guarda el token en `localStorage` y lo envía en `Authorization: Bearer`.
