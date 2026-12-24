# PDF Report Generator API

A backend application that generates PDF reports using Node.js, Express, SQLite, and Playwright.

## Features

- Generates PDF reports using Playwright.
- Stores report metadata in SQLite.
- Provides API endpoints to generate, retrieve, and download reports.
- Calculates total orders and revenue.
- Displays the top 5 products by revenue.
- Displays orders per day for the last 7 days.
- Implements same-day report generation protection (idempotency).
- Supports forced report generation using `force: true`.

## Tech Stack

- Node.js
- Express.js
- SQLite
- Playwright
- HTML and CSS
- Git and GitHub

## Project Setup

### 1. Clone the repository

```bash
git clone https://github.com/Aqsa97july/pdf-report-generator-.git
cd pdf-report-generator-
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install Playwright Chromium

```bash
npx playwright install chromium
```

### 4. Initialize the database

```bash
node database.js
```

### 5. Seed the database

```bash
node seed.js
```

This inserts 200 sample orders into the database.

### 6. Start the server

```bash
node server.js
```

The server runs at:

`http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Checks server status |
| POST | `/reports` | Generates a PDF report |
| GET | `/reports/:id` | Retrieves report details |
| GET | `/reports/:id/file` | Downloads the PDF |

## Testing the APIs

### Health Check

```bash
curl http://localhost:3000/health
```

### Generate a Report

```bash
curl -i -X POST http://localhost:3000/reports
```

### Get Report Details

```bash
curl http://localhost:3000/reports/1
```

### Download a Report

```bash
curl -O http://localhost:3000/reports/1/file
```

### Force Generate a New Report

```bash
curl -i -X POST http://localhost:3000/reports \
-H "Content-Type: application/json" \
-d '{"force": true}'
```

## SQL Aggregations

The report uses SQL queries to calculate:

1. Total number of orders.
2. Total revenue.
3. Top 5 products by revenue.
4. Number of orders per day over the last 7 days.

## Same-Day Idempotency

The API checks whether a report has already been generated on the current UTC date.

- If no report exists, a new PDF is generated and HTTP `201 Created` is returned.
- If a report already exists, the existing report is returned with HTTP `200 OK`.
- If `{"force": true}` is provided, a new report is generated even if one already exists.

The report metadata is stored in the SQLite database, while the PDF files are stored locally in the `reports/` directory.

## Database and Generated Files

The following files and directories are excluded from Git using `.gitignore`:

- `node_modules/`
- `report.db`
- `reports/`

## Author

Developed as part of the FlyRank Internship Assignment A8.
