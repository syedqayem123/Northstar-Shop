# Full Stack Ecommerce Application

This repository contains a starter ecommerce application with:

- `backend`: Spring Boot REST API for catalog and order placement
- `frontend`: React storefront built with Vite

## Features

- Product listing API with seeded sample products
- Order creation API with request validation
- React product catalog UI
- Cart management and quantity updates
- Checkout form connected to the Spring Boot backend

## Run the backend

```bash
cd backend
mvn spring-boot:run
```

The API will be available at `http://localhost:8080/api`.

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## API endpoints

- `GET /api/products`
- `POST /api/orders`

## Example order payload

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
