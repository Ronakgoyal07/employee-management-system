
import Fastify from "fastify";
import cors from "@fastify/cors";
import bcrypt from "bcrypt";
import { prisma } from "./lib/prisma.js";

interface EmployeeParams {
  id: string;
}

interface CreateEmployeeBody {
  email: string;
  password: string;
  roleId: string;
  firstName: string;
  lastName: string;
  departmentId?: string | null;
  designation: string;
  joiningDate: string;
}

interface UpdateEmployeeBody {
  email?: string;
  firstName?: string;
  lastName?: string;
  departmentId?: string | null;
  designation?: string;
  joiningDate?: string;
}

function isValidDate(value: string): boolean {
  return !Number.isNaN(Date.parse(value));
}

function getPrismaErrorCode(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error
  ) {
    return String(error.code);
  }

  return undefined;
}

export async function buildApp() {
  const app = Fastify({
    logger: true,
  });

  await app.register(cors, {
    origin: [
      "http://localhost:5173",
      "http://localhost:4173",
      "http://127.0.0.1:4173",
    ],
  });

  // Health check
  app.get("/", async () => ({
    success: true,
    message: "Employee Management System API is running",
  }));

  app.get("/api/health", async () => ({
    success: true,
    status: "healthy",
    service: "ems-api",
    timestamp: new Date().toISOString(),
  }));

  // 1. GET ALL EMPLOYEES
  app.get("/api/employees", async (_request, reply) => {
    try {
      const employees = await prisma.employee.findMany({
        include: {
          department: {
            select: {
              id: true,
              name: true,
            },
          },
          user: {
            select: {
              email: true,
              isActive: true,
              role: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return {
        success: true,
        count: employees.length,
        data: employees,
      };
    } catch (error) {
      app.log.error(error, "Failed to fetch employees");

      return reply.code(500).send({
        success: false,
        message: "Failed to fetch employees",
      });
    }
  });

  // 2. GET EMPLOYEE BY ID
  app.get<{ Params: EmployeeParams }>(
    "/api/employees/:id",
    async (request, reply) => {
      try {
        const employee = await prisma.employee.findUnique({
          where: {
            id: request.params.id,
          },
          include: {
            department: true,
            user: {
              select: {
                email: true,
                isActive: true,
                role: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        });

        if (!employee) {
          return reply.code(404).send({
            success: false,
            message: "Employee not found",
          });
        }

        return {
          success: true,
          data: employee,
        };
      } catch (error) {
        const code = getPrismaErrorCode(error);

        if (code === "P2023") {
          return reply.code(400).send({
            success: false,
            message: "Invalid employee ID",
          });
        }

        app.log.error(error, "Failed to fetch employee");

        return reply.code(500).send({
          success: false,
          message: "Failed to fetch employee",
        });
      }
    }
  );

  // 3. CREATE EMPLOYEE
  app.post<{ Body: CreateEmployeeBody }>(
    "/api/employees",
    async (request, reply) => {
      try {
        const {
          email,
          password,
          roleId,
          firstName,
          lastName,
          departmentId,
          designation,
          joiningDate,
        } = request.body;

        if (
          !email?.trim() ||
          !password ||
          !roleId ||
          !firstName?.trim() ||
          !lastName?.trim() ||
          !designation?.trim() ||
          !joiningDate
        ) {
          return reply.code(400).send({
            success: false,
            message: "All required fields must be provided",
          });
        }

        if (password.length < 8) {
          return reply.code(400).send({
            success: false,
            message: "Password must contain at least 8 characters",
          });
        }

        if (!isValidDate(joiningDate)) {
          return reply.code(400).send({
            success: false,
            message: "Invalid joining date",
          });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const employee = await prisma.$transaction(async (tx) => {
          const user = await tx.user.create({
            data: {
              email: email.trim().toLowerCase(),
              passwordHash,
              roleId,
              isActive: true,
            },
          });

          return tx.employee.create({
            data: {
              userId: user.id,
              firstName: firstName.trim(),
              lastName: lastName.trim(),
              departmentId: departmentId || null,
              designation: designation.trim(),
              joiningDate: new Date(joiningDate),
            },
            include: {
              department: true,
              user: {
                select: {
                  email: true,
                  isActive: true,
                  role: {
                    select: {
                      name: true,
                    },
                  },
                },
              },
            },
          });
        });

        return reply.code(201).send({
          success: true,
          message: "Employee created successfully",
          data: employee,
        });
      } catch (error) {
        const code = getPrismaErrorCode(error);

        if (code === "P2002") {
          return reply.code(409).send({
            success: false,
            message: "Email already exists",
          });
        }

        if (code === "P2003") {
          return reply.code(400).send({
            success: false,
            message: "Invalid role or department ID",
          });
        }

        app.log.error(error, "Failed to create employee");

        return reply.code(500).send({
          success: false,
          message: "Failed to create employee",
        });
      }
    }
  );

  // 4. UPDATE EMPLOYEE
  app.put<{
    Params: EmployeeParams;
    Body: UpdateEmployeeBody;
  }>(
    "/api/employees/:id",
    async (request, reply) => {
      try {
        const {
          email,
          firstName,
          lastName,
          departmentId,
          designation,
          joiningDate,
        } = request.body;

        if (
          email !== undefined && !email.trim() ||
          firstName !== undefined && !firstName.trim() ||
          lastName !== undefined && !lastName.trim() ||
          designation !== undefined && !designation.trim()
        ) {
          return reply.code(400).send({
            success: false,
            message: "Provided text fields cannot be empty",
          });
        }

        if (
          joiningDate !== undefined &&
          !isValidDate(joiningDate)
        ) {
          return reply.code(400).send({
            success: false,
            message: "Invalid joining date",
          });
        }

        if (Object.keys(request.body).length === 0) {
          return reply.code(400).send({
            success: false,
            message: "At least one field is required for update",
          });
        }

        const employee = await prisma.employee.findUnique({
          where: {
            id: request.params.id,
          },
        });

        if (!employee) {
          return reply.code(404).send({
            success: false,
            message: "Employee not found",
          });
        }

        
const updatedEmployee = await prisma.employee.update({
  where: {
    id: request.params.id,
  },
  data: {
    ...(firstName !== undefined && {
      firstName: firstName.trim(),
    }),

    ...(lastName !== undefined && {
      lastName: lastName.trim(),
    }),

    ...(departmentId !== undefined && {
      department:
        departmentId === null
          ? { disconnect: true }
          : { connect: { id: departmentId } },
    }),

    ...(designation !== undefined && {
      designation: designation.trim(),
    }),

    ...(joiningDate !== undefined && {
      joiningDate: new Date(joiningDate),
    }),

    ...(email !== undefined && {
      user: {
        update: {
          email: email.trim().toLowerCase(),
        },
      },
    }),
  },
  include: {
    department: true,
    user: {
      select: {
        email: true,
        isActive: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    },
  },
});


        return {
          success: true,
          message: "Employee updated successfully",
          data: updatedEmployee,
        };
      } catch (error) {
        const code = getPrismaErrorCode(error);

        if (code === "P2002") {
          return reply.code(409).send({
            success: false,
            message: "Email already exists",
          });
        }

        if (code === "P2003") {
          return reply.code(400).send({
            success: false,
            message: "Invalid department ID",
          });
        }

        app.log.error(error, "Failed to update employee");

        return reply.code(500).send({
          success: false,
          message: "Failed to update employee",
        });
      }
    }
  );

  // 5. DELETE EMPLOYEE
  app.delete<{ Params: EmployeeParams }>(
    "/api/employees/:id",
    async (request, reply) => {
      try {
        const employee = await prisma.employee.findUnique({
          where: {
            id: request.params.id,
          },
        });

        if (!employee) {
          return reply.code(404).send({
            success: false,
            message: "Employee not found",
          });
        }

        await prisma.$transaction(async (tx) => {
          // Remove employee references from reports
          await tx.report.updateMany({
            where: {
              employeeId: employee.id,
            },
            data: {
              employeeId: null,
            },
          });

          // Deactivate the associated user account
          await tx.user.update({
            where: {
              id: employee.userId,
            },
            data: {
              isActive: false,
            },
          });

          // Delete employee profile
          await tx.employee.delete({
            where: {
              id: employee.id,
            },
          });
        });

        return {
          success: true,
          message: "Employee deleted and user account deactivated successfully",
        };
      } catch (error) {
        app.log.error(error, "Failed to delete employee");

        return reply.code(500).send({
          success: false,
          message: "Failed to delete employee",
        });
      }
    }
  );

  return app;
}
