# NestJS + Fastify + MySQL CRUD API

A production-style REST API for **Products** built with:

- **NestJS 11** on the **Fastify** adapter
- **MySQL 8.4** through **TypeORM**
- **class-validator** request validation, **Joi** env validation
- **Swagger / OpenAPI** docs at `/docs`
- **Health check** (`/health`) that pings the database
- **Docker Compose**: API + MySQL + Adminer (DB UI)
- Unit tests (Jest) and an end-to-end **Postman** collection

## Quick start (Docker, recommended)

```bash
docker compose up -d --build
```

| Service  | URL                              |
|----------|----------------------------------|
| API      | http://localhost:3000/api        |
| Swagger  | http://localhost:3000/docs       |
| Health   | http://localhost:3000/health     |
| Adminer  | http://localhost:8080 (server `mysql`, user `app_user`, password `app_password`, db `nest_crud`) |
| MySQL    | localhost:3307 (from your machine) |

On first start MySQL runs `docker/mysql/init/01-schema-and-seed.sql`, which creates the `products` table and 5 sample rows.

Stop: `docker compose down` · Wipe the database too: `docker compose down -v`

## Run locally (without Docker for the API)

```bash
npm install
cp .env.example .env              # already points at the compose MySQL on localhost:3307
docker compose up -d mysql        # or use your own MySQL and edit .env
npm run start:dev
```

## API

Base URL: `http://localhost:3000/api`

| Method | Path              | Description                          |
|--------|-------------------|--------------------------------------|
| POST   | `/products`       | Create a product                     |
| GET    | `/products`       | List (pagination, search, filter, sort) |
| GET    | `/products/:id`   | Get one                              |
| PATCH  | `/products/:id`   | Partial update                       |
| PUT    | `/products/:id`   | Full replace                         |
| DELETE | `/products/:id`   | Delete (204)                         |

List query params: `page` (1), `limit` (10, max 100), `search` (name/sku/description), `isActive` (true/false), `sortBy` (`id|name|price|stock|createdAt`), `order` (`ASC|DESC`).

### Examples

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"sku":"SKU-2001","name":"Webcam","price":1899.00,"stock":30}'

curl "http://localhost:3000/api/products?page=1&limit=5&search=mouse&sortBy=price&order=asc"
curl http://localhost:3000/api/products/1
curl -X PATCH http://localhost:3000/api/products/1 -H "Content-Type: application/json" -d '{"stock":99}'
curl -X DELETE http://localhost:3000/api/products/1
```

Product shape:

```json
{
  "id": 1,
  "sku": "SKU-1001",
  "name": "Wireless Mouse",
  "description": "Ergonomic 2.4GHz wireless mouse",
  "price": 499,
  "stock": 120,
  "isActive": true,
  "createdAt": "2026-12-02T07:00:00.000Z",
  "updatedAt": "2026-12-02T07:00:00.000Z"
}
```

Errors always look like:

```json
{ "statusCode": 404, "error": "Not Found", "message": "Product with id 9 not found", "path": "/api/products/9", "timestamp": "..." }
```

Validation errors return 400 with `message` as a list; a duplicate `sku` returns 409.

## Tests

```bash
npm test          # unit tests
npm run test:api  # Postman CLI end-to-end run against a running API
```

## Project structure

```
src/
  main.ts                         Fastify bootstrap, validation, Swagger, helmet, CORS
  app.module.ts                   Config + TypeORM (MySQL) wiring
  config/env.validation.ts        Joi schema for environment variables
  common/filters/                 Consistent JSON error responses
  health/                         /health with DB ping (Terminus)
  products/
    entities/product.entity.ts    TypeORM entity
    dto/                          Create / Update / Query DTOs
    products.controller.ts        REST endpoints
    products.service.ts           Business logic
docker/mysql/init/                Schema + seed SQL run on first DB start
postman/                          End-to-end Postman collection
Dockerfile                        Multi-stage, non-root runtime image
docker-compose.yml                api + mysql + adminer
```

## Environment variables

See `.env.example`. `DB_SYNCHRONIZE=true` lets TypeORM keep the table in sync with the entity, which is convenient in development. For a real production deployment set it to `false` and manage schema changes with TypeORM migrations.
