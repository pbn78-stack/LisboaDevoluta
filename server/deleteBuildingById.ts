
import { storage } from "./storage";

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
    
    // Delete the building
    const deleted = await storage.deleteBuilding(buildingId);
    
    if (deleted) {
      console.log(`✅ Building ID ${buildingId} deleted successfully!`);
    } else {
      console.log(`❌ Failed to delete building ID ${buildingId}`);
    }
    
  } catch (error) {
    console.error('Error deleting building:', error);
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
