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


## Business catalog

The public `GET /api/catalog` endpoint serves the directory's category/subcategory and island/municipality options from four relational lookup tables. The initial seed includes 18 business categories and 80 subcategories (a directory-specific taxonomy), all 10 islands, and the 22 municipalities. Santa Luzia has no separate municipality and is not a business location option. Catalog seeding is non-destructive: stable IDs and existing custom records are preserved. Known English built-in labels are migrated to Portuguese in place; custom labels and business content are not overwritten.

Business create/update requests require `categoryId`, `subcategoryId`, `islandId`, and `municipalityId`. For example: `food-drink`, `cafes-bakeries`, `santiago`, `praia`. The API validates parent/child relationships, stores the subcategory and municipality foreign keys, and derives the parent IDs and display names for responses. `address` is now optional street/neighborhood/landmark detail.

Existing businesses remain intact and visible according to their prior status, with nullable classification fields until their owner edits them. Original sample listings are classified automatically only in the demo profile. Hibernate's existing update mode adds tables and nullable foreign keys to the existing database; always back up your database before updating. The frontend supports dependent selectors in the owner form, directory filtering, and category/location labels on business details.
