import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users, buildings, reports, type InsertUser, type User, type Building, type InsertBuilding, type Report, type InsertReport, type UpdateBuilding, adminUsers } from "../shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const dbUrl = process.env.DATABASE_URL;
console.log('Database connection info:', {
  hasUrl: !!dbUrl,
  urlStart: dbUrl ? dbUrl.substring(0, 30) + '...' : 'undefined',
  environment: process.env.NODE_ENV
});

const client = postgres(dbUrl, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
  transform: postgres.camel
});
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
    const [newBuilding] = await db.insert(buildings).values(building as any).returning();
    return newBuilding;
  },

  getBuildingById: async (id: number): Promise<Building | undefined> => {
    const [building] = await db.select().from(buildings).where(eq(buildings.id, id));
    return building;
  },

  getBuildingsByStatus: async (status: "pending" | "approved" | "rejected"): Promise<Building[]> => {
    console.log(`Querying buildings with status: ${status}`);
    const result = await db.select().from(buildings).where(eq(buildings.status, status)).orderBy(desc(buildings.submittedAt));
    console.log(`Found ${result.length} buildings with status ${status}`);
    if (result.length > 0) {
      console.log('Sample building:', {
        id: result[0].id,
        address: result[0].address,
        status: result[0].status,
        submittedAt: result[0].submittedAt
      });
    }
    return result;
  },

  getAllApprovedBuildings: async (): Promise<Building[]> => {
    console.log('Storage: Querying for approved buildings...');
    const start = Date.now();
    try {
      // Select only essential fields, exclude photos to reduce response size
      const approvedBuildings = await db.select({
        id: buildings.id,
        address: buildings.address,
        coordinates: buildings.coordinates,
        submittedAt: buildings.submittedAt,
        estimatedResidents: buildings.estimatedResidents,
        co2Saved: buildings.co2Saved,
        comments: buildings.comments,
        status: buildings.status
      }).from(buildings).where(eq(buildings.status, "approved"));
      
      const duration = Date.now() - start;
      console.log(`Storage: Found ${approvedBuildings.length} approved buildings in ${duration}ms`);
      return approvedBuildings as Building[];
    } catch (error) {
      console.error('Storage: Error fetching approved buildings:', error);
      return [];
    }
  },

  updateBuilding: async (id: number, updates: Partial<UpdateBuilding>, reviewerId?: number): Promise<Building | undefined> => {
    const updateData: any = { ...updates };

    // Set review timestamp for status changes
    if (updates.status && (updates.status === 'approved' || updates.status === 'rejected')) {
      updateData.reviewedAt = new Date();
      // Don't set reviewedBy since we don't have user authentication
    }

    const [updatedBuilding] = await db.update(buildings)
      .set(updateData)
      .where(eq(buildings.id, id))
      .returning();
    return updatedBuilding;
  },

  deleteBuilding: async (id: number): Promise<boolean> => {
    try {
      console.log(`Attempting to delete building with ID: ${id}`);
      
      // First delete any reports associated with this building
      const deletedReports = await db.delete(reports).where(eq(reports.buildingId, id));
      console.log(`Deleted ${deletedReports.length} reports for building ${id}`);

      // Then delete the building
      const deletedBuildings = await db.delete(buildings).where(eq(buildings.id, id));
      console.log(`Deleted ${deletedBuildings.length} buildings with ID ${id}`);
      
      return deletedBuildings.length > 0;
    } catch (error) {
      console.error('Error deleting building:', error);
      return false;
    }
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

  updateReportStatus: async (id: number, status: "resolved" | "dismissed", resolverId?: number): Promise<Report | undefined> => {
    const updateData: any = {
      status,
      resolvedAt: new Date()
    };

    // Only set resolvedBy if resolverId is provided
    if (resolverId !== undefined) {
      updateData.resolvedBy = resolverId;
    }

    const [updatedReport] = await db.update(reports)
      .set(updateData)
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

  async createAdminUser(username: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.insert(adminUsers).values({
      username,
      password: hashedPassword
    }).returning();
    return result;
  },

  async authenticateAdmin(username: string, password: string) {
    const [user] = await db.select().from(adminUsers).where(eq(adminUsers.username, username));

    if (!user) {
      return null;
    }

    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }
};