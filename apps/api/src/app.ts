import Fastify from "fastify";
import cors from "@fastify/cors";

export async function buildApp() {
  const app = Fastify({
    logger: true
  });

  await app.register(cors, {
    origin: ["http://localhost:5173", "http://localhost:4173", "http://127.0.0.1:4173"]
  });

  app.get("/", async () => ({
    success: true,
    message: "Employee Management System API is running"
  }));

  app.get("/api/health", async () => ({
    success: true,
    status: "healthy",
    service: "ems-api",
    timestamp: new Date().toISOString()
  }));

  // Temporary sample data. Database-backed CRUD will be implemented later.
  app.get("/api/employees", async () => ({
    success: true,
    count: sampleEmployees.length,
    data: sampleEmployees
  }));

  return app;
}

const sampleEmployees = [
  {
    id: 1,
    firstName: "Aarav",
    lastName: "Sharma",
    email: "aarav.sharma@example.com",
    department: "Engineering",
    designation: "Software Engineer"
  },
  {
    id: 2,
    firstName: "Priya",
    lastName: "Verma",
    email: "priya.verma@example.com",
    department: "Human Resources",
    designation: "HR Executive"
  },
  {
    id: 3,
    firstName: "Kabir",
    lastName: "Mehta",
    email: "kabir.mehta@example.com",
    department: "Finance",
    designation: "Accountant"
  }
];
