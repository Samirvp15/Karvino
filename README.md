# Karvino

Sistema de ventas, inventario y kardex de vinos.

## Stack

- **Backend:** Laravel 11 (PHP 8.2+) + JWT
- **Frontend:** Next.js 15 + TypeScript + Tailwind CSS
- **Base de datos:** PostgreSQL 16

## Estructura

```
karvino/
├── apps/backend   # API REST Laravel
├── apps/frontend  # Frontend Next.js
├── docs/          # Documentación técnica
└── docker-compose.yml
```

## Inicio rápido

Ver guía completa en [docs/Deployment.md](docs/Deployment.md).

```bash
# 1) PostgreSQL
docker compose up -d

# 2) Backend
cd apps/backend
cp .env.example .env
composer install
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan serve

# 3) Frontend (otra terminal)
cd apps/frontend
cp .env.example .env.local
npm install
npm run dev
```

- Frontend: http://localhost:3000  
- Backend API: http://localhost:8000/api/v1  

## Credenciales de prueba

| Campo | Valor |
|-------|-------|
| Email | `admin@karvino.test` |
| Password | `password` |

## Documentación

- [Arquitectura](docs/Architecture.md)
- [Diseño de BD](docs/Database.md)
- [API](docs/API.md)
- [Despliegue / ejecución](docs/Deployment.md)
- [Decisiones técnicas](docs/Technical-Decisions.md)
