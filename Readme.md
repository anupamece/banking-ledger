# Banking Ledger API

A secure REST API for a basic banking ledger system built with Node.js, Express.js, MongoDB, and Mongoose.

This project focuses on core backend banking concepts such as user authentication, account creation, ledger-based balance calculation, idempotent transactions, and protected API routes.

## Live Links

- GitHub Repository: `Add your GitHub repo link here`
- Live API URL: `Add your deployed API link here`
- Postman Collection: `Add your Postman documentation link here`

## Features

- User registration and login
- Password hashing with bcrypt
- JWT-based authentication
- Protected routes using auth middleware
- Bank account creation
- Ledger-based balance calculation
- Immutable credit and debit ledger entries
- Money transfer between accounts
- Idempotency key support to prevent duplicate transaction processing
- MongoDB transaction sessions for safer transfer processing
- System-user route for adding initial funds
- Email notifications using Nodemailer

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token
- bcryptjs
- cookie-parser
- dotenv
- Nodemailer

## Project Structure

```txt
banking/
|-- server.js
|-- package.json
|-- .env.example
`-- src/
    |-- app.js
    |-- config/
    |   `-- db.js
    |-- controllers/
    |   |-- accountController.js
    |   |-- authController.js
    |   `-- transactionController.js
    |-- middleware/
    |   `-- authMiddleware.js
    |-- models/
    |   |-- accountModel.js
    |   |-- ledgerModel.js
    |   |-- transactionModel.js
    |   `-- userModel.js
    |-- routes/
    |   |-- accountRoute.js
    |   |-- authRoute.js
    |   `-- transactionRoute.js
    `-- services/
        `-- emailService.js
```

## How The Ledger Works

This API does not directly store an account balance in the account document.

Instead, every movement of money creates ledger entries:

- `CREDIT` increases an account balance
- `DEBIT` decreases an account balance

The current balance is calculated by aggregating all ledger entries for an account:

```txt
balance = total credits - total debits
```

This approach is useful because the transaction history remains traceable and the balance can be derived from immutable records.

## Getting Started

### 1. Clone The Repository

```bash
git clone YOUR_GITHUB_REPO_URL
cd banking
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Create Environment File

Create a `.env` file in the root directory and add the following variables:

```env
PORT=3000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

EMAIL_USER=your_email@gmail.com
CLIENT_ID=your_google_oauth_client_id
CLIENT_SECRET=your_google_oauth_client_secret
REFRESH_TOKEN=your_google_refresh_token
```

You can also copy the example file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### 4. Start The Server

For development:

```bash
npm run dev
```

For production:

```bash
npm start
```

The server will run on:

```txt
http://localhost:3000
```

## Environment Variables

| Variable | Description |
| --- | --- |
| `PORT` | Port number for the Express server |
| `MONGO_URL` | MongoDB connection string |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `EMAIL_USER` | Gmail address used for sending emails |
| `CLIENT_ID` | Google OAuth client ID |
| `CLIENT_SECRET` | Google OAuth client secret |
| `REFRESH_TOKEN` | Google OAuth refresh token |

## API Endpoints

Base URL for local development:

```txt
http://localhost:3000
```

Base URL after deployment:

```txt
https://your-deployed-api-url.com
```

## Health Check

### GET `/`

Checks whether the API is running.

Example response:

```txt
Welcome to the banking-Ledger API
```

## Authentication

### POST `/api/auth/register`

Registers a new user.

Request body:

```json
{
  "name": "Anupam Test",
  "email": "anupam@example.com",
  "password": "password123"
}
```

Example response:

```json
{
  "user": {
    "_id": "USER_ID",
    "name": "Anupam Test",
    "email": "anupam@example.com"
  },
  "token": "JWT_TOKEN"
}
```

### POST `/api/auth/login`

Logs in an existing user.

Request body:

```json
{
  "email": "anupam@example.com",
  "password": "password123"
}
```

Example response:

```json
{
  "user": {
    "_id": "USER_ID",
    "name": "Anupam Test",
    "email": "anupam@example.com"
  },
  "token": "JWT_TOKEN"
}
```

Use the returned token in protected routes:

```txt
Authorization: Bearer JWT_TOKEN
```

## Accounts

### POST `/api/accounts`

Creates a bank account for the authenticated user.

Headers:

```txt
Authorization: Bearer JWT_TOKEN
```

Example response:

```json
{
  "account": {
    "user": "USER_ID",
    "status": "ACTIVE",
    "currency": "INR",
    "_id": "ACCOUNT_ID",
    "createdAt": "2026-06-15T00:00:00.000Z",
    "updatedAt": "2026-06-15T00:00:00.000Z"
  }
}
```

## Transactions

### POST `/api/transactions`

Transfers money from one account to another.

Headers:

```txt
Authorization: Bearer JWT_TOKEN
```

Request body:

```json
{
  "fromAccount": "SENDER_ACCOUNT_ID",
  "toAccount": "RECEIVER_ACCOUNT_ID",
  "amount": 500,
  "idempotencyKey": "transfer-001"
}
```

Example response:

```json
{
  "message": "Transaction successful",
  "transaction": {
    "_id": "TRANSACTION_ID",
    "fromAccount": "SENDER_ACCOUNT_ID",
    "toAccount": "RECEIVER_ACCOUNT_ID",
    "amount": 500,
    "idempotencyKey": "transfer-001",
    "status": "COMPLETED"
  }
}
```

If the same `idempotencyKey` is used again, the API prevents duplicate processing.

### GET `/api/transactions/get-balance`

Fetches the current balance for an account.

Headers:

```txt
Authorization: Bearer JWT_TOKEN
```

Request body:

```json
{
  "accountId": "ACCOUNT_ID"
}
```

Example response:

```json
{
  "account_balance": "your account has 1500 remaining balance"
}
```

### POST `/api/transactions/system/initial-funds`

Adds initial funds to an account.

This route is protected and only works for users where `systemUser` is set to `true` in the database.

Headers:

```txt
Authorization: Bearer SYSTEM_USER_JWT_TOKEN
```

Request body:

```json
{
  "toAccount": "ACCOUNT_ID",
  "amount": 2000,
  "idempotencyKey": "initial-funds-001"
}
```

Example response:

```json
{
  "message": "Initial funds transaction successful",
  "transaction": {
    "_id": "TRANSACTION_ID",
    "fromAccount": "SYSTEM_ACCOUNT_ID",
    "toAccount": "ACCOUNT_ID",
    "amount": 2000,
    "idempotencyKey": "initial-funds-001",
    "status": "COMPLETED"
  }
}
```

## Suggested Demo Flow For Interviewers

1. Open the deployed API root URL.
2. Register two users.
3. Log in as each user and copy their JWT tokens.
4. Create one account for each user.
5. Log in as a system user.
6. Add initial funds to the first user's account.
7. Transfer money from the first account to the second account.
8. Check both account balances.
9. Send the same transaction request again with the same `idempotencyKey` to verify duplicate transaction prevention.

## Deployment Notes

This project can be deployed on platforms such as Render, Railway, Fly.io, or any Node.js hosting provider.

Recommended deployment settings:

```txt
Build Command: npm install
Start Command: npm start
```

Required environment variables:

```env
PORT=3000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email@gmail.com
CLIENT_ID=your_google_oauth_client_id
CLIENT_SECRET=your_google_oauth_client_secret
REFRESH_TOKEN=your_google_refresh_token
```

Use MongoDB Atlas for deployment because MongoDB transactions require a replica set environment. Atlas supports this by default.

## Resume Description

You can describe this project on your resume like this:

```txt
Banking Ledger API | Node.js, Express.js, MongoDB, JWT
- Built a secure banking ledger REST API with user authentication, protected routes, and account management.
- Implemented ledger-based balance calculation using immutable CREDIT and DEBIT entries instead of storing mutable balances.
- Designed a transaction flow using MongoDB sessions and idempotency keys to reduce duplicate or inconsistent transfers.
- Added email notifications using Nodemailer and documented the API for live testing through Postman.
```

## Future Improvements

- Add automated tests with Jest or Supertest
- Add centralized async error handling
- Add request validation with Joi or Zod
- Add transaction history endpoint
- Add account ownership checks for stronger authorization
- Add Swagger/OpenAPI documentation
- Rename `trnsactionController.js` to `transactionController.js` (Completed)

## Author

Anupam Poddar
