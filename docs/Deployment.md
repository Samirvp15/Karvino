# Deployment / Ejecución local

## Requisitos

- PHP 8.2+
- Composer 2
- Node.js 20+
- Docker (recomendado para PostgreSQL) o PostgreSQL 16 local
- Extensiones PHP: `pdo_pgsql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `json`, `bcmath`

## 1. Base de datos

Opción A — Docker (recomendado):

```bash
docker compose up -d
```

Opción B — PostgreSQL local: crea la base `karvino` y ajusta credenciales en `apps/api/.env`.

```sql
CREATE DATABASE karvino;
```

Credenciales por defecto del compose:

- Host: `127.0.0.1`
- Port: `5432`
- Database: `karvino`
- User: `postgres`
- Password: `postgres`

## 2. Backend (Laravel)

```bash
cd apps/api
cp .env.example .env
composer install
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan serve
```

API disponible en `http://localhost:8000`.

### Alternativa: script SQL

Si prefieres no usar seeders PHP, puedes aplicar migraciones y luego ejecutar:

```bash
psql -U postgres -d karvino -f database/seed.sql
```

(El archivo está en `apps/api/database/seed.sql`. Las migraciones siguen siendo la fuente de verdad del esquema.)

## 3. Frontend (Next.js)

```bash
cd apps/web
cp .env.example .env.local
npm install
npm run dev
```

Web disponible en `http://localhost:3000`.

## Credenciales de prueba

- **Email:** `admin@karvino.test`
- **Password:** `password`

## Tests API

```bash
cd apps/api
php artisan test
```

## Variables de entorno

| App | Archivo |
|-----|---------|
| API | `apps/api/.env.example` |
| Web | `apps/web/.env.example` |

## Empaquetado para entrega

Clonar/descargar el repositorio GitHub y comprimirlo en `.rar` según indicaciones del evaluador.
