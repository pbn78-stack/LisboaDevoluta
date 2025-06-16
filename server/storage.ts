import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users, buildings, reports, type InsertUser, type User, type Building, type InsertBuilding, type Report, type InsertReport, type UpdateBuilding } from "../shared/schema";
import { eq, and, desc } from "drizzle-orm";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const client = postgres(process.env.DATABASE_URL);

const db = drizzle(client);

export const storage = {
  // User operations
  insertUser: async (user: InsertUser): Promise<User> => {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  },

  getUserByUsername: async (username: string): Promise<User | undefined> => {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  },

  getUserById: async (id: number): Promise<User | undefined> => {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  },

  // Building operations
  insertBuilding: async (building: InsertBuilding): Promise<Building> => {
    const [newBuilding] = await db.insert(buildings).values(building).returning();
    return newBuilding;
  },

  getBuildingById: async (id: number): Promise<Building | undefined> => {
    const [building] = await db.select().from(buildings).where(eq(buildings.id, id));
    return building;
  },

  getBuildingsByStatus: async (status: "pending" | "approved" | "rejected"): Promise<Building[]> => {
    return await db.select().from(buildings).where(eq(buildings.status, status)).orderBy(desc(buildings.submittedAt));
  },

  getAllApprovedBuildings: async (): Promise<Building[]> => {
    return await db.select().from(buildings).where(eq(buildings.status, "approved"));
  },

  updateBuilding: async (id: number, updates: Partial<UpdateBuilding>, reviewerId?: number): Promise<Building | undefined> => {
    const updateData: any = { ...updates };
    // Only set reviewer fields if reviewerId is provided and valid
    if (reviewerId && reviewerId > 0) {
      // First check if the user exists
      const reviewer = await db.select().from(users).where(eq(users.id, reviewerId)).limit(1);
      if (reviewer.length > 0) {
        updateData.reviewedBy = reviewerId;
        updateData.reviewedAt = new Date();
      }
    }

    const [updatedBuilding] = await db.update(buildings)
      .set(updateData)
      .where(eq(buildings.id, id))
      .returning();
    return updatedBuilding;
  },

  deleteBuilding: async (id: number): Promise<boolean> => {
    const result = await db.delete(buildings).where(eq(buildings.id, id));
    return result.rowCount > 0;
  },

  // Report operations
  insertReport: async (report: InsertReport): Promise<Report> => {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  },

  getReportsByStatus: async (status: "pending" | "resolved" | "dismissed"): Promise<Report[]> => {
    return await db.select().from(reports).where(eq(reports.status, status)).orderBy(desc(reports.reportedAt));
  },

  getReportsForBuilding: async (buildingId: number): Promise<Report[]> => {
    return await db.select().from(reports).where(eq(reports.buildingId, buildingId));
  },

  updateReportStatus: async (id: number, status: "resolved" | "dismissed", resolverId: number): Promise<Report | undefined> => {
    const [updatedReport] = await db.update(reports)
      .set({
        status,
        resolvedAt: new Date(),
        resolvedBy: resolverId
      })
      .where(eq(reports.id, id))
      .returning();
    return updatedReport;
  },

  // Analytics operations
  getBuildingStats: async () => {
    const approvedBuildings = await db.select().from(buildings).where(eq(buildings.status, "approved"));

    const totalBuildings = approvedBuildings.length;
    const totalResidents = approvedBuildings.reduce((sum, building) => sum + (building.estimatedResidents || 0), 0);
    const totalCo2Saved = approvedBuildings.reduce((sum, building) => sum + Number(building.co2Saved || 0), 0);

    return {
      totalBuildings,
      totalResidents,
      totalCo2Saved
    };
  },
};