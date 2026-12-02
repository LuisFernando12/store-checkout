# Store Checkout API

Store Checkout is a REST API for simulating an e-commerce checkout flow. It uses NestJS, TypeORM, and PostgreSQL to manage users, products, orders, and payments, and can call an external Juntos Se Faz-compatible payment gateway.

## Features

- User registration and JWT-based authentication
- Product creation and retrieval
- Authenticated checkout creation
- Order and payment persistence
- PIX payment creation through the configured payment gateway
- Mock payment gateway for local development and testing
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

MOCK_GATEWAY=true
JUNTOS_SE_FAZ_GATEWAY_URL=http://localhost:8080
JUNTOS_SE_FAZ_GATEWAY_TOKEN=your-gateway-token

CORS_ORIGIN=http://localhost:3001

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=store-checkout

PORT=3000
```

| Variable                      | Description                                                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `JWT_SECRET`                  | Secret used to sign and verify access tokens.                                                                                         |
| `ACCESS_TOKEN_EXPIRES_IN`     | Token lifetime. Supported units are seconds (`s`, `sec`) and minutes (`m`, `min`), for example `120s` or `10min`. Defaults to `120s`. |
| `MOCK_GATEWAY`                | Enables the mock payment gateway when set to `true`. Set to `false` to use the real configured gateway.                               |
| `JUNTOS_SE_FAZ_GATEWAY_URL`   | Base URL of the payment gateway.                                                                                                      |
| `JUNTOS_SE_FAZ_GATEWAY_TOKEN` | Bearer token sent to the payment gateway.                                                                                             |
| `CORS_ORIGIN`                 | Origin allowed to access the API through CORS. Configure it with your frontend URL.                                                   |
| `DB_HOST`                     | PostgreSQL hostname. Use `localhost` when running the API on your machine; Docker Compose sets this to `db` for the API container.    |
| `DB_PORT`                     | PostgreSQL port. Defaults to `5432`.                                                                                                  |
| `DB_USERNAME`                 | PostgreSQL username. Defaults to `postgres`.                                                                                          |
| `DB_PASSWORD`                 | PostgreSQL password. Defaults to `postgres`.                                                                                          |
| `DB_NAME`                     | PostgreSQL database name. Defaults to `store-checkout`.                                                                               |
| `PORT`                        | API listening port. Defaults to `3000`.                                                                                               |     |

The Compose setup creates a local PostgreSQL database named `store-checkout` with the development credentials shown above. Replace those credentials for deployments beyond local development.

### Mock Payment Gateway

The project includes a mock payment gateway to allow local development and testing without requiring credentials from an external payment provider.

Set `MOCK_GATEWAY=true` in your `.env` file to use the mock implementation. Set it to `false` to use the configured external gateway.

The mock implementation returns a predefined PIX code and simulates payment approval and decline without making external requests. The returned PIX code is intended only for testing the checkout flow and QR code rendering; it does not represent a real payment.

When using the real gateway, configure `JUNTOS_SE_FAZ_GATEWAY_URL` and `JUNTOS_SE_FAZ_GATEWAY_TOKEN` with valid credentials.

## Installation and Running

### 1. Configure the environment

Create `.env` as described above. Do not commit real secrets.

### 2. Start the API and PostgreSQL in production mode

```bash
docker compose up --build -d
```

This builds and starts both services. The API is available at `http://localhost:3000`, and PostgreSQL is published on port `5432`. Both ports must be available on your machine. Compose passes the database hostname `db` to the API and waits for PostgreSQL to become healthy before starting it.

To stop the services:

```bash
docker compose down
```

### Run the API in Docker with hot reload

The `api-dev` service mounts the project source and runs `pnpm start:dev`. Start it with the development profile:

```bash
docker compose --profile dev up --build api-dev
```

The development API is available at `http://localhost:3000`. Source changes are watched and reload the API. Stop the current Compose stack with `docker compose down` before switching between `api` and `api-dev`, since both use port `3000`.

### Run the API outside Docker

For local development, keep `DB_HOST=localhost` in `.env` and start only PostgreSQL with:

```bash
docker compose up -d db
```

Then install dependencies:

```bash
pnpm install
```

Start the API in development mode (loads `.env` automatically):

```bash
pnpm start:dev
```

For a local production build:

```bash
pnpm build
pnpm start:prod
```

`start:prod` runs `node --env-file .env dist/main`. Set `PORT` to change the default API port (`3000`).

## API Documentation

Swagger UI is available at:

```text
http://localhost:3000/api/docs
```

Application routes are prefixed with `/api`.

## Main Endpoints

| Method | Endpoint                                    | Authentication | Description                                             |
| ------ | ------------------------------------------- | -------------- | ------------------------------------------------------- |
| `POST` | `/api/user`                                 | No             | Create a user                                           |
| `GET`  | `/api/user/:id`                             | No             | Find a user by ID                                       |
| `POST` | `/api/auth/login`                           | No             | Authenticate and receive a JWT and expiration timestamp |
| `POST` | `/api/product`                              | No             | Create a product (test data setup )                     |
| `GET`  | `/api/product`                              | No             | List products                                           |
| `GET`  | `/api/product/:id`                          | No             | Find a product by ID                                    |
| `GET`  | `/api/order/:id`                            | Bearer token   | Find an order by ID                                     |
| `POST` | `/api/checkout`                             | Bearer token   | Create an order and request a PIX payment               |
| `POST` | `/api/checkout/simulate-approve/:paymentId` | Bearer token   | Request payment approval from the gateway               |
| `POST` | `/api/checkout/simulate-decline/:paymentId` | Bearer token   | Request payment decline from the gateway                |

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

This endpoint is intentionally public and is provided as a convenience
for populating the database with test products. Product management
authorization is outside the scope of this project.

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

### 6. Simulate payment decline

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
