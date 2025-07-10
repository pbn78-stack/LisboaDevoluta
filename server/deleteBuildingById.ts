
import { storage } from "./storage";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { buildings, reports } from "../shared/schema";
import { eq } from "drizzle-orm";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const client = postgres(process.env.DATABASE_URL);
const db = drizzle(client);

async function deleteBuildingById() {
  try {
    const buildingId = 217;
    
    console.log(`Attempting to delete building ID ${buildingId}...`);
    
    // First, let's check if the building exists
    const building = await storage.getBuildingById(buildingId);
    
    if (!building) {
      console.log(`❌ Building ID ${buildingId} not found`);
      return;
    }
    
    console.log(`Found building:`, {
      id: building.id,
      address: building.address,
      coordinates: building.coordinates,
      status: building.status
    });
    
    // First delete any reports associated with this building
    console.log(`Deleting reports for building ${buildingId}...`);
    const deletedReports = await db.delete(reports).where(eq(reports.buildingId, buildingId));
    console.log(`Deleted reports result:`, deletedReports);
    
    // Then delete the building directly using drizzle
    console.log(`Deleting building ${buildingId}...`);
    const deletedBuildings = await db.delete(buildings).where(eq(buildings.id, buildingId));
    console.log(`Deleted buildings result:`, deletedBuildings);
    
    // Verify deletion
    const verifyBuilding = await storage.getBuildingById(buildingId);
    if (!verifyBuilding) {
      console.log(`✅ Building ID ${buildingId} deleted successfully!`);
    } else {
      console.log(`❌ Building ID ${buildingId} still exists after deletion attempt`);
    }
    
  } catch (error) {
    console.error('Error deleting building:', error);
  } finally {
    await client.end();
  }
}

// Run the deletion
deleteBuildingById()
  .then(() => {
    console.log('Deletion process completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Deletion process failed:', error);
    process.exit(1);
  });
