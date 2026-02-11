# Mini E-Commerce API 🚀

A robust, scalable backend API for a mini e-commerce platform built with **NestJS**, **Prisma**, and **PostgreSQL**.

## 🌟 Key Features

### Core Functionality
- **Role-Based Access Control (RBAC):** Secure Admin and Customer roles using JWT and Custom Guards.
- **Transactional Orders:** Uses ACID transactions to ensure stock is only deducted if the order is successful.
- **Fraud Prevention:** Automatically flags accounts that repeatedly cancel orders to prevent stock manipulation.
- **Data Consistency:** Implements "Snapshot Pricing" (saving the price at purchase time) to preserve order history integrity.
- **Cart Management:** Full logic for adding items, updating quantities, and stock validation.

### Bonus Features (Implemented) 🏆
- **Payment Simulation:** Integrated a mock payment gateway that generates transaction records and prevents duplicate payments.
- **Order Lifecycle Management:** Admins can transition orders through `PENDING` -> `SHIPPED` -> `DELIVERED` states with validation logic.
- **Swagger Documentation:** Auto-generated, interactive API documentation.

## 🚀 Live Demo & Documentation

* **Live API Base URL:** [https://e-commerce-api-41va.onrender.com/](https://e-commerce-api-41va.onrender.com/)
* **Swagger Documentation:** [http://localhost:3000/api](http://localhost:3000/api) 
    *(Note: For the deployed version, Swagger is available at [https://e-commerce-api-41va.onrender.com/api](https://e-commerce-api-41va.onrender.com/api))*

## 🛠 Tech Stack

- **Framework:** NestJS (Node.js)
- **Database:** PostgreSQL (NeonDB)
- **ORM:** Prisma
- **Validation:** Zod (via `nestjs-zod`)
- **Authentication:** Passport-JWT & Bcrypt
- **Documentation:** Swagger (OpenAPI)

## ⚙️ Setup Instructions

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/MofakkarHM/E-Commerce-API.git](https://github.com/MofakkarHM/E-Commerce-API.git)
    cd E-Commerce-API
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment**
    - Rename the `.env.example` file to `.env`.
    - Update the variables with your own credentials (database URL, JWT secret).
    
    ```bash
    cp .env.example .env
    ```

4.  **Run Migrations**
    ```bash
    npx prisma migrate dev --name init
    ```

5.  **Start the Server**
    ```bash
    npm run start:dev
    ```

6.  **Access Documentation**
    Open your browser and navigate to:
    `http://localhost:3000/api`

## 🏗 Database Schema (ER Diagram)

Below is the Entity Relationship Diagram (ERD), illustrating the relationships between Users, Products, Carts, and Orders.

![Database ERD](./prisma/ERD.svg)

### Core Entities & Relationships:
- **User:** Primary identity for both `ADMIN` and `CUSTOMER`.
- **Product:** Central inventory unit with `Decimal` pricing and stock tracking.
- **Cart & CartItem:** Persistent shopping session with a 1:1 relationship to the User.
- **Order & OrderItem:** Transactional records. **OrderItem** captures a `priceAtPurchase` snapshot to ensure historical data integrity even if product prices change later.
- **Payment:** Records payment status and transaction IDs linked 1:1 with an Order.

## 🧠 Architectural Decisions

1.  **Why NestJS?**
    Chosen for its modular architecture and Dependency Injection, which ensures the codebase remains maintainable and testable as it scales.

2.  **Transactions for Orders:**
    Instead of simple updates, I used `prisma.$transaction`. This ensures that creating an order, creating order items, deducting stock, and clearing the cart happen atomically. If one fails, they all fail, preventing data corruption.

3.  **Optimistic Concurrency (Fraud Prevention):**
    The system tracks user behavior (`cancellationCount`). If a user cancels more than 3 orders, they are automatically flagged (`isFlagged: true`) and blocked from future purchases.

4.  **Decimal for Prices:**
    Used `@db.Decimal(10, 2)` instead of `Float` to avoid floating-point arithmetic errors common in financial calculations.

## 🤔 Assumptions Made

1.  **Currency:** All prices are stored as Decimals but assumed to be in a single currency (e.g., USD) for simplicity.
2.  **Stock Reservation:** Stock is checked at the moment of order placement. We assume high-concurrency collisions are handled by the database transaction isolation level (Read Committed).
3.  **Cart Persistence:** Carts are persistent (stored in DB) rather than session-based, allowing users to retrieve their cart across different devices.
4.  **Fraud Threshold:** The system hard-limits users after **3 cancellations**. In a real-world scenario, this would likely trigger a "Review" state rather than an immediate ban, but for this assignment, we enforce a strict block.
