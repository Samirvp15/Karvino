# Diseño de base de datos

Modelo de datos de Karvino (PostgreSQL) para productos, inventario, ventas y kardex.

## Visualizador interactivo

Diagrama ER en dbdiagram.io:

**[Abrir diagrama de Karvino en dbdiagram.io](https://dbdiagram.io/d/6a583b05c3a90dd98d48901b)**

## Tablas de dominio

| Tabla | Propósito |
|-------|-----------|
| `users` | Usuarios del sistema (login JWT) |
| `products` | Catálogo de vinos (soft delete) |
| `stock_entries` | Ingresos de inventario |
| `sales` | Cabecera de ventas |
| `sale_items` | Detalle de productos vendidos |
| `kardex_movements` | Historial inmutable de movimientos de stock |

> Tablas de soporte Laravel (`cache`, `jobs`, `sessions`, etc.) no forman parte del dominio de negocio.

## Diagrama de relaciones

```mermaid
erDiagram
    users ||--o{ sales : "registra"
    products ||--o{ stock_entries : "tiene ingresos"
    products ||--o{ sale_items : "aparece en"
    products ||--o{ kardex_movements : "historial"
    sales ||--|{ sale_items : "contiene"

    users {
        bigint id PK
        string name
        string email UK
        string password
    }

    products {
        bigint id PK
        string name
        string brand
        string type
        string presentation
        decimal sale_price
        int stock
        timestamp deleted_at
    }

    stock_entries {
        bigint id PK
        bigint product_id FK
        int quantity
        string reference
        text notes
    }

    sales {
        bigint id PK
        string sale_number UK
        decimal total
        int items_count
        bigint user_id FK
    }

    sale_items {
        bigint id PK
        bigint sale_id FK
        bigint product_id FK
        int quantity
        decimal unit_price
        decimal subtotal
    }

    kardex_movements {
        bigint id PK
        bigint product_id FK
        string movement_type
        int quantity
        int stock_before
        int stock_after
        string reference_type
        bigint reference_id
        string reference_label
    }
```

## Relaciones (FK)

| Origen | Campo | Destino | Nota |
|--------|-------|---------|------|
| `stock_entries` | `product_id` | `products.id` | FK |
| `sales` | `user_id` | `users.id` | FK, `ON DELETE SET NULL` |
| `sale_items` | `sale_id` | `sales.id` | FK, `ON DELETE CASCADE` |
| `sale_items` | `product_id` | `products.id` | FK |
| `kardex_movements` | `product_id` | `products.id` | FK |

## Cardinalidades

- Un **usuario** puede registrar **muchas ventas**
- Un **producto** puede tener **muchos ingresos** (`stock_entries`)
- Una **venta** tiene **uno o más ítems** (`sale_items`)
- Un **producto** puede aparecer en **muchos ítems de venta**
- Un **producto** tiene **muchos movimientos** de kardex

## Kardex (referencia lógica)

Además de la FK a `products`, el kardex guarda el origen del movimiento:

| `movement_type` | Suele referenciar |
|-----------------|-------------------|
| `AJUSTE_INICIAL` | Producto (stock inicial) |
| `INGRESO` | `stock_entries` |
| `SALIDA` | `sales` |

Campos: `reference_type`, `reference_id`, `reference_label` (referencia polimórfica / trazabilidad).

## Flujo de datos

```text
Producto (stock inicial) → kardex AJUSTE_INICIAL
       ↓
Ingreso stock → stock_entries + products.stock↑ + kardex INGRESO
       ↓
Venta → sales + sale_items + products.stock↓ + kardex SALIDA
```

## Scripts relacionados

- Migraciones: `apps/backend/database/migrations/`
- Semilla PHP: `apps/backend/database/seeders/DatabaseSeeder.php`
- Semilla SQL opcional: `apps/backend/database/seed.sql`
