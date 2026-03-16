# Full Stack Ecommerce Application

This repository contains a full stack ecommerce starter application with:

- `backend`: Spring Boot REST API for products and orders
- `frontend`: React storefront built with Vite

## Features

- Seeded product catalog
- Cart and checkout flow in React
- Order creation from the frontend
- Persistent order storage using H2
- Order retrieval API
- Local H2 console for inspecting stored data

## Project structure

```text
full_stack/
├── backend/
└── frontend/
```

## Prerequisites

- Java 21
- Maven 3.9+
- Node.js 16+
- npm 8+

## Start the backend

1. Open a terminal.
2. Move into the backend folder:

```bash
cd /Users/s0m0zg3/personal/full_stack/backend
```

3. Start the Spring Boot application:

```bash
mvn -s settings.xml -Dmaven.repo.local=.m2 spring-boot:run
```

4. Wait until you see Spring Boot start on port `8080`.

The backend will be available at:

```text
http://localhost:8080
```

Useful backend URLs:

- `http://localhost:8080/api/products`
- `http://localhost:8080/api/orders`
- `http://localhost:8080/h2-console`

H2 console connection details:

- JDBC URL: `jdbc:h2:file:./data/ecommerce`
- Username: `sa`
- Password: leave blank

## Start the frontend

1. Open a second terminal.
2. Move into the frontend folder:

```bash
cd /Users/s0m0zg3/personal/full_stack/frontend
```

3. Install dependencies if needed:

```bash
npm install
```

4. Start the React development server:

```bash
npm run dev
```

5. Open the frontend in your browser:

```text
http://localhost:5173
```

## Recommended startup order

1. Start the backend first.
2. Start the frontend second.
3. Open `http://localhost:5173`.
4. Browse products, add them to the cart, and submit an order.

## Stop the application

- Backend: press `Ctrl+C` in the backend terminal
- Frontend: press `Ctrl+C` in the frontend terminal

## API endpoints

- `GET /api/products`
- `GET /api/orders`
- `POST /api/orders`

## cURL examples

Fetch all products:

```bash
curl http://127.0.0.1:8080/api/products
```

Fetch all saved orders:

```bash
curl http://127.0.0.1:8080/api/orders
```

Create an order:

```bash
curl -X POST http://127.0.0.1:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer": {
      "firstName": "Ava",
      "lastName": "Patel",
      "email": "ava@example.com",
      "address": "221B Market Street",
      "city": "Mumbai",
      "country": "India"
    },
    "items": [
      {
        "productId": 1,
        "quantity": 2
      },
      {
        "productId": 3,
        "quantity": 1
      }
    ]
  }'
```

Create a smaller single-item order:

```bash
curl -X POST http://127.0.0.1:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "address": "42 Park Avenue",
      "city": "Bengaluru",
      "country": "India"
    },
    "items": [
      {
        "productId": 2,
        "quantity": 1
      }
    ]
  }'
```

Fetch products and pretty-print with `jq` if installed:

```bash
curl -s http://127.0.0.1:8080/api/products | jq
```

Fetch orders and pretty-print with `jq` if installed:

```bash
curl -s http://127.0.0.1:8080/api/orders | jq
```

## Example order request payload

```json
{
  "customer": {
    "firstName": "Ava",
    "lastName": "Patel",
    "email": "ava@example.com",
    "address": "221B Market Street",
    "city": "Mumbai",
    "country": "India"
  },
  "items": [
    {
      "productId": 1,
      "quantity": 2
    }
  ]
}
```

## Notes

- Orders are stored locally in the H2 database under `backend/data/`.
- Maven is started with `settings.xml` so it uses Maven Central cleanly in this environment.
- The frontend expects the backend to be running on `http://localhost:8080`.
