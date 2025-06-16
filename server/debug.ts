
import { storage } from "./storage";

export async function debugDatabase() {
  try {
    console.log("\n=== DATABASE DEBUG ===");
    
    // Get all buildings by status
    const pending = await storage.getBuildingsByStatus("pending");
    const approved = await storage.getBuildingsByStatus("approved");
    const rejected = await storage.getBuildingsByStatus("rejected");
    
    console.log(`Pending buildings: ${pending.length}`);
    pending.forEach((building, index) => {
      console.log(`  ${index + 1}. ${building.address} (ID: ${building.id}) - ${building.submittedAt}`);
    });
    
    console.log(`Approved buildings: ${approved.length}`);
    approved.forEach((building, index) => {
      console.log(`  ${index + 1}. ${building.address} (ID: ${building.id}) - ${building.submittedAt}`);
    });
    
    console.log(`Rejected buildings: ${rejected.length}`);
    rejected.forEach((building, index) => {
      console.log(`  ${index + 1}. ${building.address} (ID: ${building.id}) - ${building.submittedAt}`);
    });
    
    console.log("=== END DEBUG ===\n");
    
    return { pending, approved, rejected };
  } catch (error) {
    console.error("Database debug error:", error);
    return null;
  }
}
