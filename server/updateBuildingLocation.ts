
import { storage } from './storage';
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { buildings } from "../shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const client = postgres(process.env.DATABASE_URL);
const db = drizzle(client);

async function updateBuildingLocation() {
  try {
    const oldCoordinates = {
      lat: 38.704721,
      lng: -9.199480
    };
    
    const newCoordinates = {
      lat: 38.704529,
      lng: -9.199469
    };
    
    console.log('Searching for building at coordinates:', oldCoordinates);
    
    // Find all buildings and check for approximate match
    const allBuildings = await db.select().from(buildings);
    
    const targetBuilding = allBuildings.find(building => {
      if (!building.coordinates) return false;
      
      const latDiff = Math.abs(building.coordinates.lat - oldCoordinates.lat);
      const lngDiff = Math.abs(building.coordinates.lng - oldCoordinates.lng);
      
      // Allow small tolerance for coordinate matching (0.001 degrees ≈ ~100m)
      return latDiff < 0.001 && lngDiff < 0.001;
    });
    
    if (!targetBuilding) {
      console.log('❌ No building found at the specified coordinates');
      console.log('Available buildings:');
      allBuildings.forEach(b => {
        console.log(`ID ${b.id}: ${b.coordinates?.lat}, ${b.coordinates?.lng}`);
      });
      return;
    }
    
    console.log(`Found building ID ${targetBuilding.id} at coordinates:`, targetBuilding.coordinates);
    console.log(`Updating to new coordinates:`, newCoordinates);
    
    // Update the building with new coordinates and address
    const updatedBuilding = await storage.updateBuilding(targetBuilding.id, {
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
      console.error('❌ Building update failed');
    }
    
  } catch (error) {
    console.error('Error updating building location:', error);
  }
}

// Run the update
updateBuildingLocation();
