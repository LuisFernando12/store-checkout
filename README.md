# Store Checkout API

Store Checkout is a REST API for simulating an e-commerce checkout flow. It uses NestJS, TypeORM, and PostgreSQL to manage users, products, orders, and payments, and can call an external Juntos Se Faz-compatible payment gateway.

## Features

- User registration and JWT-based authentication
- Product creation and retrieval
- Authenticated checkout creation
- Order and payment persistence
- PIX payment creation through the configured payment gateway
- Payment approval and decline simulation endpoints
- Swagger/OpenAPI documentation
- Unit tests with Vitest

## Tech Stack

- NestJS 12 and TypeScript
- PostgreSQL and TypeORM
- JWT authentication and bcrypt password hashing
- Axios for HTTP requests to the payment gateway
- Swagger and Vitest
- Docker Compose for local PostgreSQL

## Project Structure

```text
src/
├── auth/          Login, authentication DTOs, and route guard
├── checkout/      Checkout orchestration, controller, and DTO
├── config/        Password hashing and verification
├── gateway/       Payment gateway integration and interface
├── order/         Order entities, repository, service, and controller
├── payment/       Payment entities, repository, and service
├── product/       Product entities, DTOs, repository, service, and controller
├── token/         JWT generation, module, and expiration value type
└── user/          User entities, DTOs, repository, service, and controller
test/unit/         Unit tests and fake dependencies
```

## Prerequisites

- Node.js 20 or newer
- pnpm
- Docker with the Docker Compose plugin
- A Juntos Se Faz-compatible payment gateway, when exercising checkout and payment simulation

## Environment Variables

For local development, copy `.env.example` to `.env` and set the values:

```dotenv
JWT_SECRET=replace-with-a-long-random-secret
ACCESS_TOKEN_EXPIRES_IN=120m
JUNTOS_SE_FAZ_GATEWAY_URL=http://localhost:8080
JUNTOS_SE_FAZ_GATEWAY_TOKEN=your-gateway-token
```

| Variable | Description |
| --- | --- |
| `JWT_SECRET` | Secret used to sign and verify access tokens. |
| `ACCESS_TOKEN_EXPIRES_IN` | Token lifetime. Supported units are seconds (`s`, `sec`) and minutes (`m`, `min`), for example `120s` or `10min`. Defaults to `120s`. |
| `JUNTOS_SE_FAZ_GATEWAY_URL` | Base URL of the payment gateway. |
| `JUNTOS_SE_FAZ_GATEWAY_TOKEN` | Bearer token sent to the payment gateway. |
| `PORT` | API listening port. Defaults to `3000`. |

The database connection is currently configured in `src/app.module.ts`: host `localhost`, port `5432`, username/password `postgres`, and database `checkout`.

## Installation and Running

### 1. Configure the environment

Create `.env` as described above. Do not commit real secrets.

### 2. Start PostgreSQL

```bash
docker compose up -d
```

This starts PostgreSQL with database `checkout` on port `5432`. That port must be available on your machine.

### 3. Install dependencies

```bash
pnpm install
```

### 4. Start the API

Development mode loads `.env` automatically:

```bash
pnpm start:dev
```

Production mode also loads `.env` automatically:

```bash
pnpm build
pnpm start:prod
```

`start:prod` runs `node --env-file .env dist/main`. The API listens at `http://localhost:3000` by default; set `PORT` to change the port.

## API Documentation

Swagger UI is available at:

```text
http://localhost:3000/api/docs
```

Application routes are prefixed with `/api`.

## Main Endpoints

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/api/user` | No | Create a user |
| `GET` | `/api/user/:id` | No | Find a user by ID |
| `POST` | `/api/auth/login` | No | Authenticate and receive a JWT and expiration timestamp |
| `POST` | `/api/product` | No | Create a product |
| `GET` | `/api/product` | No | List products |
| `GET` | `/api/product/:id` | No | Find a product by ID |
| `GET` | `/api/order/:id` | Bearer token | Find an order by ID |
| `POST` | `/api/checkout` | Bearer token | Create an order and request a PIX payment |
| `POST` | `/api/checkout/simulate-approve/:paymentId` | Bearer token | Request payment approval from the gateway |
| `POST` | `/api/checkout/simulate-decline/:paymentId` | Bearer token | Request payment decline from the gateway |

## Example Flow

### 1. Create a user

```bash
curl -X POST http://localhost:3000/api/user \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ada Lovelace",
    "email": "ada@example.com",
    "password": "secure-password"
  }'
```

### 2. Log in

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ada@example.com",
    "password": "secure-password"
  }'
```

The response contains `accessToken` and `expiresAt`. Use `accessToken` as the Bearer token for authenticated endpoints.

### 3. Create a product

```bash
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mechanical Keyboard",
    "description": "Compact mechanical keyboard",
    "price": 350
  }'
```

Copy the product `id` from the response.

### 4. Create a checkout

```bash
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "productId": "YOUR_PRODUCT_ID",
    "quantityProduct": 1
  }'
```

The response contains an `order` object and a `payment` object. The payment object includes the local payment `id`, gateway `externalId`, status, and PIX `pixCode`.

### 5. Simulate payment approval

Use the local payment `id` from `payment.id`:

```bash
curl -X POST http://localhost:3000/api/checkout/simulate-approve/YOUR_PAYMENT_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Simulate payment decline

Use the local payment `id` from `payment.id`:

```bash
curl -X POST http://localhost:3000/api/checkout/simulate-decline/YOUR_PAYMENT_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

When the gateway rejects the payment, the payment is marked as rejected and the order remains `PENDING`. This allows another payment attempt for the same order.

## Tests and Quality Checks

Run the unit test suite:

```bash
pnpm test
```

Run unit tests with coverage:

```bash
pnpm test:cov
```

Run the linter:

```bash
pnpm lint
```

Format source and test files:

```bash
pnpm format
```

The repository includes a separate Vitest configuration and command for e2e tests (`pnpm test:e2e`), but currently contains no `*.e2e-spec.ts` files.
