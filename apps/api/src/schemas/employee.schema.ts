
import { z } from "zod";

// Query parameters for GET employees
export const employeeQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().optional(),

  departmentId: z.uuid().optional(),

  role: z.enum(["ADMIN", "MANAGER", "EMPLOYEE"]).optional(),
});

// Create employee validation
export const createEmployeeSchema = z.object({
  email: z.email().trim(),

  password: z.string().min(8),

  roleId: z.uuid(),

  firstName: z.string().trim().min(1),

  lastName: z.string().trim().min(1),

  departmentId: z.uuid().nullable().optional(),

  designation: z.string().trim().min(1),

  joiningDate: z.iso.datetime().or(
    z.iso.date()
  ),
});

// Update employee validation
export const updateEmployeeSchema = z.object({
  email: z.email().trim().optional(),

  firstName: z.string().trim().min(1).optional(),

  lastName: z.string().trim().min(1).optional(),

  departmentId: z.uuid().nullable().optional(),

  designation: z.string().trim().min(1).optional(),

  joiningDate: z.iso.datetime().or(
    z.iso.date()
  ).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required for update",
  }
);

export const employeeParamsSchema = z.object({
  id: z.uuid(),
});
