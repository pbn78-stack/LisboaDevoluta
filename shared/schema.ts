import { pgTable, text, serial, integer, boolean, timestamp, decimal, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const buildings = pgTable("buildings", {
  id: serial("id").primaryKey(),
  address: text("address").notNull(),
  coordinates: json("coordinates").$type<{ lat: number; lng: number }>().notNull(),
  photos: json("photos").$type<string[]>().notNull(),
  comments: text("comments"),
  status: text("status").$type<"pending" | "approved" | "rejected">().notNull().default("pending"),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: integer("reviewed_by").references(() => users.id),
  // Admin-added data for approved buildings
  estimatedResidents: integer("estimated_residents"),
  co2Saved: decimal("co2_saved", { precision: 10, scale: 2 }),
});

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  buildingId: integer("building_id").references(() => buildings.id).notNull(),
  reason: text("reason").notNull(),
  reportedAt: timestamp("reported_at").notNull().defaultNow(),
  status: text("status").$type<"pending" | "resolved" | "dismissed">().notNull().default("pending"),
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: integer("resolved_by").references(() => users.id),
});

// Schemas for validation
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertBuildingSchema = createInsertSchema(buildings).pick({
  address: true,
  coordinates: true,
  photos: true,
  comments: true,
});

export const insertReportSchema = createInsertSchema(reports).pick({
  buildingId: true,
  reason: true,
});

export const updateBuildingSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  estimatedResidents: z.number().int().positive().optional(),
  co2Saved: z.number().positive().optional(),
  reviewedAt: z.date().optional(),
  reviewedBy: z.number().int().positive().optional(),
  address: z.string().optional(),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number()
  }).optional(),
  photos: z.array(z.string()).optional(),
  comments: z.string().optional(),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Building = typeof buildings.$inferSelect;
export type InsertBuilding = z.infer<typeof insertBuildingSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type UpdateBuilding = z.infer<typeof updateBuildingSchema>;

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAdminUserSchema = createInsertSchema(adminUsers);