# Primetrade Backend Developer Assignment

This project is a scalable REST API with Authentication and Role-Based Access Control (RBAC), along with a basic React frontend UI.

## Features

### Backend
- **User Authentication:** Registration and Login with password hashing (bcryptjs) and JWT.
- **RBAC:** Different permissions for `user` and `admin` roles.
- **CRUD Operations:** Full CRUD for a `Task` entity.
- **Validation:** Input validation using Zod.
- **Error Handling:** Centralized error handling middleware.
- **Caching:** Redis integration for caching GET requests (improves performance).
- **Security:** Helmet, CORS, and Rate Limiting.
- **API Documentation:** Swagger UI available at `/api-docs`.
- **Database:** PostgreSQL with a modular schema.

### Frontend
- **React + Vite:** Modern, fast frontend setup.
- **Authentication Flow:** Login and Register pages with JWT persistence.
- **Protected Dashboard:** Access restricted to logged-in users.
- **Task Management:** Create, Read, Update, and Delete tasks.
- **Responsive UI:** Clean and functional design using Vanilla CSS.

## Tech Stack
- **Backend:** Node.js, Express, TypeScript, PostgreSQL, Redis.
- **Frontend:** React, TypeScript, Axios, React Router, Lucide Icons.
- **Infrastructure:** Docker (optional), PostgreSQL (local).

## Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL
- Redis (optional, for caching)
- Docker (optional)

### Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (one is provided, adjust if needed):
   ```env
   DB_USER=postgres
   DB_PASSWORD=your_password
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=primetrade_assignment
   JWT_SECRET=supersecretkey123
   REDIS_URL=redis://localhost:6379
   ```
4. Initialize the database:
   ```bash
   psql -U postgres -f database/schema.sql
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

## Testing
Basic unit and integration tests are implemented using Jest and Supertest. To run the tests:
```bash
cd backend
npm test
```
The tests cover:
- User registration and login flows.
- Task CRUD operations.
- Role-based access control (Admin vs User).
- Input validation.

## Security & Scalability Refinements
- **Redis Caching:** Successfully integrated into the Task routes for improved performance on read operations.
- **Type Safety:** Enhanced type safety for Express 5.x and Zod validation.
- **Input Validation:** Strict validation using Zod schemas in all mutation endpoints.

To ensure the system remains performant as it grows, the following strategies can be implemented:

1. **Microservices Architecture:** As the feature set expands, the application can be broken down into smaller, independent services (e.g., Auth Service, Task Service, Notification Service) to allow independent scaling and deployment.
2. **Horizontal Scaling:** Deploying multiple instances of the API server behind a **Load Balancer** (like Nginx or AWS ELB) to distribute incoming traffic.
3. **Enhanced Caching:** Currently, Redis is used for basic GET request caching. This can be extended to cache session data, frequent queries, and complex aggregations.
4. **Database Optimization:**
   - **Read Replicas:** Using follower databases for read-heavy operations.
   - **Connection Pooling:** Ensuring efficient use of database connections (implemented using `pg-pool`).
   - **Indexing:** Continually monitoring query performance and adding necessary indexes.
5. **Asynchronous Processing:** Using Message Queues (e.g., RabbitMQ, BullMQ) for time-consuming tasks like sending emails or processing large datasets to keep the main request-response cycle fast.
6. **Containerization & Orchestration:** Using Docker and Kubernetes to manage deployments, scaling, and self-healing of services.

## Security Practices
- **Password Hashing:** Using bcryptjs with a high salt round.
- **JWT:** Secure token-based authentication with expiration.
- **Input Sanitization:** Using Zod for strict type checking and validation.
- **Rate Limiting:** Preventing brute-force attacks by limiting requests per IP.
- **Headers:** Using Helmet to set various security-focused HTTP headers.
