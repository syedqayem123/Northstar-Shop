# Full Stack Ecommerce Application

This repository contains a full stack ecommerce starter application with:

- `backend`: Spring Boot REST API for products and orders
- `frontend`: React storefront built with Vite

## Features

- Seeded product catalog
- User registration and login
- Cart and checkout flow in React
- Order creation from the frontend
- Persistent order storage using H2
- User-specific order history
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

### Deploy the backend on Railway

Railway supports Spring Boot deploys from GitHub, and for this monorepo the backend should be deployed from the `/backend` directory. Railway’s monorepo guide says to set a service root directory for isolated monorepos, and the Spring Boot guide supports deploying directly from a GitHub repo. Sources:

- [Railway monorepo guide](https://docs.railway.com/guides/monorepo)
- [Railway Spring Boot guide](https://docs.railway.com/guides/spring-boot)

Steps:

1. Push your latest backend changes to GitHub.
2. In Railway, create a new project.
3. Choose `Deploy from GitHub repo`.
4. Select `syedqayem123/Northstar-Shop`.
5. Open the created service settings.
6. Set the root directory to:

```text
/backend
```

7. Railway will detect the `Dockerfile` in `/backend` and build the backend service from it.
8. In the service `Networking` settings, generate a public domain.
9. Add a Railway volume and mount it to `/data` if you want H2 data to persist across redeploys.
10. Add this environment variable in Railway:

```text
H2_DB_PATH=/data/ecommerce
```

11. Deploy the service.

Important note:

- Without a mounted volume, H2 data may be lost on redeploy or restart because Railway containers are ephemeral.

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
4. Create an account or log in.
5. Browse products, add them to the cart, and submit an order.
6. Review the ordered products in the `My Orders` section.

## Stop the application

- Backend: press `Ctrl+C` in the backend terminal
- Frontend: press `Ctrl+C` in the frontend terminal

## API endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/products`
- `GET /api/orders`
- `GET /api/orders/my?userId={userId}`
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

Register a new user:

```bash
curl -X POST http://127.0.0.1:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Nora",
    "lastName": "Stone",
    "email": "nora@example.com",
    "password": "secret123"
  }'
```

Log in:

```bash
curl -X POST http://127.0.0.1:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nora@example.com",
    "password": "secret123"
  }'
```

Create an order:

```bash
curl -X POST http://127.0.0.1:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "customer": {
      "firstName": "Nora",
      "lastName": "Stone",
      "email": "nora@example.com",
      "address": "11 Lake Road",
      "city": "Pune",
      "country": "India"
    },
    "items": [
      {
        "productId": 2,
        "quantity": 1
      },
      {
        "productId": 4,
        "quantity": 1
      }
    ]
  }'
```

Fetch orders for one logged-in user:

```bash
curl "http://127.0.0.1:8080/api/orders/my?userId=1"
```

Fetch products and pretty-print with `jq` if installed:

```bash
curl -s http://127.0.0.1:8080/api/products | jq
```

Fetch orders and pretty-print with `jq` if installed:

```bash
curl -s http://127.0.0.1:8080/api/orders | jq
```

Fetch one user's order history and pretty-print with `jq` if installed:

```bash
curl -s "http://127.0.0.1:8080/api/orders/my?userId=1" | jq
```

## Example order request payload

```json
{
  "userId": 1,
  "customer": {
    "firstName": "Nora",
    "lastName": "Stone",
    "email": "nora@example.com",
    "address": "11 Lake Road",
    "city": "Pune",
    "country": "India"
  },
  "items": [
    {
      "productId": 2,
      "quantity": 1
    },
    {
      "productId": 4,
      "quantity": 1
    }
  ]
}
```

## Notes

- Orders are stored locally in the H2 database under `backend/data/`.
- Authentication in this starter app is a lightweight demo flow intended for local development.
- Maven is started with `settings.xml` so it uses Maven Central cleanly in this environment.
- The frontend expects the backend to be running on `http://localhost:8080`.
- On Railway, the backend listens on the platform-provided `PORT` automatically.
