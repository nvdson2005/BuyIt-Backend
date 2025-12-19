# BuyIt Backend API Documentation

This document provides an overview of the API endpoints for the BuyIt backend application. The API is organized into several routers and controllers, each responsible for different aspects of the system.

## Table of Contents
- [Authentication](#authentication)
- [Buyer](#buyer)
- [Product](#product)
- [Shop](#shop)
- [User](#user)

---

## Authentication
**Router:** `authRouter.js`  
**Controller:** `authController.js`

### Endpoints
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and receive a JWT token
- `POST /api/auth/logout` — Logout the current user

---

## Buyer
**Router:** `buyerRouter.js`  
**Controller:** `buyerController.js`

### Endpoints
- `GET /api/buyer/profile` — Get buyer profile information
- `PUT /api/buyer/profile` — Update buyer profile
- `GET /api/buyer/orders` — List all orders for the buyer
- `POST /api/buyer/orders` — Create a new order

---

## Product
**Router:** `productRouter.js`  
**Controller:** `productController.js`

### Endpoints
- `GET /api/products` — List all products
- `GET /api/products/:id` — Get details of a specific product
- `POST /api/products` — Create a new product
- `PUT /api/products/:id` — Update a product
- `DELETE /api/products/:id` — Delete a product

---

## Shop
**Router:** `shopRouter.js`  
**Controller:** `shopController.js`

### Endpoints
- `GET /api/shops` — List all shops
- `GET /api/shops/:id` — Get details of a specific shop
- `POST /api/shops` — Create a new shop
- `PUT /api/shops/:id` — Update shop information
- `DELETE /api/shops/:id` — Delete a shop

---

## User
**Router:** `userRouter.js`  
**Controller:** `userController.js`

### Endpoints
- `GET /api/users` — List all users
- `GET /api/users/:id` — Get details of a specific user
- `PUT /api/users/:id` — Update user information
- `DELETE /api/users/:id` — Delete a user


## Notes


For further details or questions, please refer to the source code in the `src/controllers` and `src/routes` directories.



# Detailed Request and Response Formats

## Authentication

### POST `/api/auth/register`
**Request:**
```json
{
	"username": "string",
	"email": "string",
	"password": "string"
}
```
**Response:**
```json
{
	"message": "User registered successfully",
	"user": {
		"id": "integer",
		"username": "string",
		"email": "string"
	}
}
```

### POST `/api/auth/login`
**Request:**
```json
{
	"email": "string",
	"password": "string"
}
```
**Response:**
```json
{
	"token": "jwt_token",
	"user": {
		"id": "integer",
		"username": "string",
		"email": "string"
	}
}
```

### POST `/api/auth/logout`
**Request:**  
No body required.  
**Response:**
```json
{
	"message": "Logged out successfully"
}
```

---

## Buyer

### GET `/api/buyer/profile`
**Request:**  
JWT token in header.  
**Response:**
```json
{
	"id": "integer",
	"username": "string",
	"email": "string",
	"profile": {
		// profile fields
	}
}
```

### PUT `/api/buyer/profile`
**Request:**
```json
{
	"profile": {
		// updated profile fields
	}
}
```
**Response:**
```json
{
	"message": "Profile updated",
	"profile": {
		// updated profile fields
	}
}
```

### GET `/api/buyer/orders`
**Request:**  
JWT token in header.  
**Response:**
```json
[
	{
		"orderId": "integer",
		"productId": "integer",
		"quantity": "integer",
		"status": "string"
	}
	// ...more orders
]
```

### POST `/api/buyer/orders`
**Request:**
```json
{
	"productId": "integer",
	"quantity": "integer"
}
```
**Response:**
```json
{
	"message": "Order created",
	"order": {
		"orderId": "integer",
		"productId": "integer",
		"quantity": "integer",
		"status": "string"
	}
}
```

---

## Product

### GET `/api/products`
**Request:**  
No body required.  
**Response:**
```json
[
	{
		"id": "integer",
		"name": "string",
		"price": "number",
		"description": "string",
		"shopId": "integer"
	}
	// ...more products
]
```

### GET `/api/products/:id`
**Request:**  
No body required.  
**Response:**
```json
{
	"id": "integer",
	"name": "string",
	"price": "number",
	"description": "string",
	"shopId": "integer"
}
```

### POST `/api/products`
**Request:**
```json
{
	"name": "string",
	"price": "number",
	"description": "string",
	"shopId": "integer"
}
```
**Response:**
```json
{
	"message": "Product created",
	"product": {
		"id": "integer",
		"name": "string",
		"price": "number",
		"description": "string",
		"shopId": "integer"
	}
}
```

### PUT `/api/products/:id`
**Request:**
```json
{
	"name": "string",
	"price": "number",
	"description": "string"
}
```
**Response:**
```json
{
	"message": "Product updated",
	"product": {
		"id": "integer",
		"name": "string",
		"price": "number",
		"description": "string"
	}
}
```

### DELETE `/api/products/:id`
**Request:**  
No body required.  
**Response:**
```json
{
	"message": "Product deleted"
}
```

---

## Shop

### GET `/api/shops`
**Request:**  
No body required.  
**Response:**
```json
[
	{
		"id": "integer",
		"name": "string",
		"ownerId": "integer",
		"location": "string"
	}
	// ...more shops
]
```

### GET `/api/shops/:id`
**Request:**  
No body required.  
**Response:**
```json
{
	"id": "integer",
	"name": "string",
	"ownerId": "integer",
	"location": "string"
}
```

### POST `/api/shops`
**Request:**
```json
{
	"name": "string",
	"ownerId": "integer",
	"location": "string"
}
```
**Response:**
```json
{
	"message": "Shop created",
	"shop": {
		"id": "integer",
		"name": "string",
		"ownerId": "integer",
		"location": "string"
	}
}
```

### PUT `/api/shops/:id`
**Request:**
```json
{
	"name": "string",
	"location": "string"
}
```
**Response:**
```json
{
	"message": "Shop updated",
	"shop": {
		"id": "integer",
		"name": "string",
		"location": "string"
	}
}
```

### DELETE `/api/shops/:id`
**Request:**  
No body required.  
**Response:**
```json
{
	"message": "Shop deleted"
}
```

---

## User

### GET `/api/users`
**Request:**  
No body required.  
**Response:**
```json
[
	{
		"id": "integer",
		"username": "string",
		"email": "string"
	}
	// ...more users
]
```

### GET `/api/users/:id`
**Request:**  
No body required.  
**Response:**
```json
{
	"id": "integer",
	"username": "string",
	"email": "string"
}
```

### PUT `/api/users/:id`
**Request:**
```json
{
	"username": "string",
	"email": "string"
}
```
**Response:**
```json
{
	"message": "User updated",
	"user": {
		"id": "integer",
		"username": "string",
		"email": "string"
	}
}
```

### DELETE `/api/users/:id`
**Request:**  
No body required.  
**Response:**
```json
{
	"message": "User deleted"
}
```
