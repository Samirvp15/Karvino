# Decisiones técnicas

## Monorepo

Se eligió un monorepo (`apps/backend` + `apps/frontend`) para entregar un solo repositorio evaluable, con historial Git unificado y documentación centralizada en `docs/`.

## Laravel + Service Layer

La lógica de negocio no vive en controladores. Servicios dedicados (`ProductService`, `InventoryService`, `SaleService`, `KardexService`) encapsulan transacciones y reglas. Esto mejora claridad, testabilidad y separación de responsabilidades.

## PostgreSQL

Requerido por la prueba. Se usa `ilike` en búsquedas de productos y FKs con integridad referencial. Docker Compose facilita el arranque sin instalar Postgres manualmente.

## JWT

Se implementó autenticación JWT (`php-open-source-saver/jwt-auth`, fork mantenido compatible con Laravel 11) porque el alcance lo exige. Es la única dependencia backend adicional al framework.

## Soft delete en productos

Evita pérdida de trazabilidad histórica en ventas y kardex. El stock ya no se gestiona sobre productos eliminados (route model binding los oculta).

## Kardex inmutable

Los movimientos de kardex solo se insertan; no se editan ni borran. Cada movimiento guarda cantidad, stock anterior/nuevo y referencia (`reference_type` + `reference_id` + `reference_label`).

## Concurrencia de stock

`DB::transaction` + `lockForUpdate()` en ingresos y ventas para reducir condiciones de carrera al descontar/aumentar inventario.

## Frontend minimalista

Next.js + Tailwind + `fetch` nativo. Sin axios, React Query ni librerías UI. Menos superficie de dependencias y más claridad para evaluación.

## UI

Paleta vinícola (vino tinto + papel cálido) con tipografías Fraunces / Source Sans 3, distinta del look genérico “AI purple/Inter”.

## Qué se omitió a propósito (YAGNI)

- Roles/RBAC complejos
- Reportes PDF
- Colas / eventos asíncronos
- Multi-almacén
- Facturación electrónica
