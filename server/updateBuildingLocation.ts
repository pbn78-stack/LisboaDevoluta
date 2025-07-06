
import { storage } from './storage';

async function updateBuildingLocation() {
  try {
    const buildingId = 227;
    const newCoordinates = {
      lat: 38.725223,
      lng: -9.148847
    };
    
    console.log(`Updating building ${buildingId} location to:`, newCoordinates);
    
    // Update the building with new coordinates and address
    const updatedBuilding = await storage.updateBuilding(buildingId, {
      coordinates: newCoordinates,
      address: `Location: ${newCoordinates.lat}, ${newCoordinates.lng}`
    });
    
    if (updatedBuilding) {
      console.log('✅ Building location updated successfully!');
      console.log('Updated building:', {
        id: updatedBuilding.id,
        address: updatedBuilding.address,
        coordinates: updatedBuilding.coordinates
      });
    } else {
      console.error('❌ Building not found or update failed');
    }
    
  } catch (error) {
    console.error('Error updating building location:', error);
  }
}

// Run the update
updateBuildingLocation();
