# Employee Management System

A TypeScript full-stack starter project for learning CI/CD.

## Technology stack

- Backend: Node.js, TypeScript, Fastify
- Frontend: React, TypeScript, Vite
- Package management: npm workspaces
- Local development: concurrently

## Prerequisites

Install a current Node.js LTS release (Node.js 22 or newer recommended) and Git.
Verify:

```bash
node --version
npm --version
git --version
```

## Setup

From the project root:

```bash
npm install
```

Copy `.env.example` to `.env` and adjust values if required.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

## Run both applications

```bash
npm run dev
```

- Backend API: http://localhost:4000
- API health check: http://localhost:4000/api/health
- Frontend: http://localhost:5173

You can also run them separately:

```bash
npm run dev:api
npm run dev:web
```

## Initial API endpoints

| Method | URL | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/api/health` | Health check |
| GET | `/api/employees` | Temporary sample employee list |

The employee endpoint currently uses in-memory sample data. PostgreSQL and persistent CRUD operations will be added in a later phase.

## Build and type-check

```bash
npm run typecheck
npm run build
```

## Initialize Git

Run these commands from the project root:

```bash
git init
git add .
git commit -m "chore: initialize employee management system"
git branch -M main
```

To connect a GitHub repository, create an empty repository on GitHub and then run:

```bash
git remote add origin https://github.com/YOUR_USERNAME/employee-management-system.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## Project structure

```text
employee-management-system/
├── apps/
│   ├── api/
│   │   └── src/
│   └── web/
│       └── src/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```
