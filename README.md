# XSScan

XSScan is a web-based XSS vulnerability analysis tool built around a React frontend and an Express backend. It allows users to upload a ZIP project archive, analyze it for common XSS patterns, and review scan results grouped by project and vulnerability type.

## Project structure

- `XSScan-Windows-main/client` – React frontend for the web application
- `XSScan-Windows-main/server` – Express API and analysis backend
- `XSScan-Windows-main/server/QL_files` – CodeQL query files used for vulnerability detection
- `XSScan-Windows-main/server/xsscan.sql` – MySQL schema used by the application

## Features

- Upload project ZIP files for scanning
- Store project metadata in a MySQL database
- Run vulnerability analysis using CodeQL queries
- Parse SARIF-style results into readable output
- Display all projects and per-project analysis results
- Detect multiple XSS-related issues including reflected, stored, DOM-based, and client-side injection patterns

## Tech stack

- Frontend: React, Bootstrap, React Router
- Backend: Node.js, Express
- Database: MySQL
- Security analysis: CodeQL

## Prerequisites

Before running the project, make sure you have:

- Node.js and npm installed
- MySQL installed and running
- CodeQL installed and available in your PATH

## Setup

1. Open a terminal and create the database schema:

   ```bash
   cd XSScan-Windows-main/server
   mysql -u root -p < xsscan.sql
   ```

2. Update the database connection settings in `XSScan-Windows-main/server/middleware/databasecontroller.js` to match your local MySQL credentials.

3. Install CodeQL packs for the project queries:

   ```bash
   cd XSScan-Windows-main/server/QL_files
   codeql pack install
   ```

4. Install frontend dependencies:

   ```bash
   cd ../client
   npm install
   ```

5. Install backend dependencies:

   ```bash
   cd ../server
   npm install
   ```

## Run the application

Start the backend:

```bash
cd XSScan-Windows-main/server
npm run server
```

Start the frontend in a separate terminal:

```bash
cd XSScan-Windows-main/client
npm start
```

Then open:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`

## Notes

- The backend runs the Express server on port 5000.
- The frontend runs the React app on port 3000.
- Uploaded project files are stored and processed using the directories created by the server middleware.

## License

This project is distributed under the license defined by the repository. Please check the project files for the exact licensing terms.
