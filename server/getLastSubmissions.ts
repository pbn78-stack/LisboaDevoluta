
import { storage } from "./storage";

async function getLastSubmissions() {
  try {
    console.log("Fetching last 15 building submissions...");
    
    // Get all buildings ordered by submission date (most recent first)
    const allBuildings = await storage.db.select().from(storage.buildings).orderBy(storage.desc(storage.buildings.submittedAt)).limit(15);
    
    console.log(`Found ${allBuildings.length} recent submissions:\n`);
    
    allBuildings.forEach((building, index) => {
      const submissionDate = new Date(building.submittedAt).toLocaleString();
      console.log(`${index + 1}. Building ID: ${building.id}`);
      console.log(`   📍 Location: ${building.coordinates.lat}, ${building.coordinates.lng}`);
      console.log(`   🏠 Address: ${building.address}`);
      console.log(`   📅 Submitted: ${submissionDate}`);
      console.log(`   📊 Status: ${building.status}`);
      console.log(`   🔗 Google Maps: https://www.google.com/maps?q=${building.coordinates.lat},${building.coordinates.lng}`);
      if (building.comments) {
        console.log(`   💬 Comments: "${building.comments}"`);
      }
      console.log('');
    });
    
  } catch (error) {
    console.error('Error fetching submissions:', error);
  }
}

// Run the query
getLastSubmissions()
  .then(() => {
    console.log('✅ Query completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Query failed:', error);
    process.exit(1);
  });
