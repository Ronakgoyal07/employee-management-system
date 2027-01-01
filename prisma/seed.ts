
import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting EMS database seed...");

  // 1. Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: {
      name: "ADMIN",
      description: "Full system access",
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: "MANAGER" },
    update: {},
    create: {
      name: "MANAGER",
      description: "Manage employees and reports",
    },
  });

  const employeeRole = await prisma.role.upsert({
    where: { name: "EMPLOYEE" },
    update: {},
    create: {
      name: "EMPLOYEE",
      description: "Access own profile and permitted information",
    },
  });

  console.log("Roles created.");

  // 2. Create departments
  const engineering = await prisma.department.upsert({
    where: { name: "Engineering" },
    update: {},
    create: {
      name: "Engineering",
      description: "Software development team",
    },
  });

  await prisma.department.upsert({
    where: { name: "Human Resources" },
    update: {},
    create: {
      name: "Human Resources",
      description: "HR and employee management",
    },
  });

  console.log("Departments created.");

  // 3. Hash demo passwords
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const managerPassword = await bcrypt.hash("Manager@123", 10);
  const employeePassword = await bcrypt.hash("Employee@123", 10);

  // 4. Create Admin user
  await prisma.user.upsert({
    where: { email: "admin@ems.local" },
    update: {},
    create: {
      email: "admin@ems.local",
      passwordHash: adminPassword,
      roleId: adminRole.id,
      isActive: true,
    },
  });

  // 5. Create Manager user
  const manager = await prisma.user.upsert({
    where: { email: "manager@ems.local" },
    update: {},
    create: {
      email: "manager@ems.local",
      passwordHash: managerPassword,
      roleId: managerRole.id,
      isActive: true,
    },
  });

  await prisma.employee.upsert({
    where: { userId: manager.id },
    update: {},
    create: {
      userId: manager.id,
      firstName: "John",
      lastName: "Manager",
      departmentId: engineering.id,
      designation: "Engineering Manager",
      joiningDate: new Date("2024-01-01"),
    },
  });

  // 6. Create Employee user
  const employee = await prisma.user.upsert({
    where: { email: "employee@ems.local" },
    update: {},
    create: {
      email: "employee@ems.local",
      passwordHash: employeePassword,
      roleId: employeeRole.id,
      isActive: true,
    },
  });

  await prisma.employee.upsert({
    where: { userId: employee.id },
    update: {},
    create: {
      userId: employee.id,
      firstName: "Jane",
      lastName: "Developer",
      departmentId: engineering.id,
      designation: "Software Developer",
      joiningDate: new Date("2025-01-01"),
    },
  });


  // 7. Create another Employee user
const employee2 = await prisma.user.upsert({
  where: { email: "rahul@ems.local" },
  update: {},
  create: {
    email: "rahul@ems.local",
    passwordHash: await bcrypt.hash("Rahul@123", 10),
    roleId: employeeRole.id,
    isActive: true,
  },
});

// Create Employee profile
await prisma.employee.upsert({
  where: { userId: employee2.id },
  update: {},
  create: {
    userId: employee2.id,
    firstName: "Rahul",
    lastName: "Sharma",
    departmentId: engineering.id,
    designation: "Backend Developer",
    joiningDate: new Date("2026-01-01"),
  },
});

  console.log("Demo users and employee profiles created.");
//   console.log("EMS seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
