# PS-CRM Database Service

This is the central backend database service for the PS-CRM platform. It handles complaint storage, automatic officer assignments based on department availability, and provides accurate statistics to dashboards.

## Prerequisites
Before you begin, ensure you have the following installed on your local machine:
- **Node.js** (v18 or higher recommended) - [Download Node.js](https://nodejs.org/en/download/)
- **PostgreSQL** (v14 or higher) - [Download PostgreSQL](https://www.postgresql.org/download/)

## 1. Database Setup

1. Start your local PostgreSQL server.
2. Open a terminal or pgAdmin and connect to your PostgreSQL instance.
3. Create the database:
   ```sql
   CREATE DATABASE pscrm;
   ```
4. Connect to the `pscrm` database.
5. Apply the schema to create the required tables:
   ```bash
   # From the project root path:
   psql -U postgres -d pscrm -f ./database/schema.sql
   ```
6. Seed the database with the initial officers data:
   ```bash
   # From the project root path:
   psql -U postgres -d pscrm -f ./database/seed.sql
   ```

## 2. Environment Variables configuration

Create a `.env` file in the root of the `database-service` directory, and paste the following configuration. Update the database credentials to match your local PostgreSQL setup:

```env
PORT=5002

DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=pscrm
DB_PORT=5432
```

## 3. Install and Run the Service

1. Open a terminal and navigate to the `database-service` directory:
   ```bash
   cd database-service
   ```
2. Install all required Node.js dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

The server should now be running successfully at `http://localhost:5002`.

## 4. API Endpoints testing

You can verify the system is working using tools like cURL, Postman, or PowerShell's `Invoke-RestMethod`.

**Create a Complaint (Internal)**
```http
POST /api/complaints/internal
Content-Type: application/json

{
    "complaint_id": "CMP10234",
    "name": "Member 3",
    "phone": "9876543210",
    "location": "Sector 9",
    "lat": 28.1234,
    "lng": 77.1234,
    "category": "Water",
    "department": "Water Department",
    "description": "No water supply",
    "priority": "High",
    "status": "Received",
    "anonymous": false
}
```

**Track Citizen Complaint**
```http
GET /api/complaints/CMP10234
```

**Update Complaint Status (Officer Dashboard)**
```http
PATCH /api/complaints/CMP10234/status
Content-Type: application/json

{
    "status": "In Progress",
    "last_update": "Officer reached location"
}
```

**Retrieve Statistics**
```http
GET /api/stats/total
GET /api/stats/departments
GET /api/stats/by-status
```
