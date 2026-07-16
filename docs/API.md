# API

Base URL: `http://localhost:8000/api/v1`

Formato de respuesta:

```json
{
  "success": true,
  "data": {},
  "error": null
}
```

Error:

```json
{
  "success": false,
  "data": null,
  "error": {
    "message": "Descripción",
    "details": null
  }
}
```

## Auth

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| POST | `/auth/login` | No | Login JWT |
| GET | `/auth/me` | Sí | Usuario actual |
| POST | `/auth/logout` | Sí | Invalidar token |
| POST | `/auth/refresh` | Sí | Renovar token |

### Login

```json
{ "email": "admin@karvino.test", "password": "password" }
```

## Products

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/products` | Listar (query: `search`, `per_page`) |
| POST | `/products` | Crear |
| GET | `/products/{id}` | Detalle |
| PUT | `/products/{id}` | Editar |
| DELETE | `/products/{id}` | Soft delete |

### Crear producto

```json
{
  "name": "Malbec Reserva",
  "brand": "Catena Zapata",
  "type": "Tinto",
  "presentation": "750ml",
  "sale_price": 89.9,
  "stock": 40
}
```

## Inventory

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/inventory/entries` | Registrar ingreso |

```json
{
  "product_id": 1,
  "quantity": 10,
  "reference": "OC-1001",
  "notes": "Reposición"
}
```

## Sales

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/sales` | Listar |
| POST | `/sales` | Crear venta |
| GET | `/sales/{id}` | Detalle |

```json
{
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 2, "quantity": 1 }
  ]
}
```

Si no hay stock suficiente responde `422`.

## Kardex

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/kardex/{product}` | Historial por producto |

Tipos de movimiento: `AJUSTE_INICIAL`, `INGRESO`, `SALIDA`.
