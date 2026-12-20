# Conecta Cabo Verde - Backend

Backend API for a local business discovery platform, with a Next.js frontend in `frontend/`.

## Start the local web app

On Windows, extract this branch and double-click `START-DEMO.cmd` (Java 21 and Node.js 22+ required). The launcher starts the original Spring Boot API with an isolated local H2 demo database, starts the frontend, and opens the browser. See [frontend/README.md](frontend/README.md) for testing the user registration, owner business management, admin approval and user management flow.

## 🚀 Features

- User registration and login
- JWT authentication
- Role-based authorization (ADMIN / BUSINESS_OWNER)
- Business creation and management
- Ownership-based access control
- Admin approval system (PENDING → APPROVED / REJECTED)
- Global exception handling
- Automatic timestamps

## 🛠 Tech Stack

- Java 21
- Spring Boot
- Spring Security
- JWT
- PostgreSQL
- Maven

## 🔐 Security

- JWT authentication
- Role-based access control
- Business ownership enforcement

## 📦 API Examples

- POST /api/users → Register
- POST /api/users/login → Login
- POST /api/businesses → Create business
- GET /api/businesses/my → Get my businesses
- PUT /api/businesses/{id} → Update business
- PUT /api/businesses/{id}/approve → Admin approve
- PUT /api/businesses/{id}/reject → Admin reject

## 📌 Status

Backend MVP with frontend integration in development.

