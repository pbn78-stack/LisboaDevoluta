
import { storage } from "./storage";

async function findHospitalBuilding() {
  try {
    console.log("Searching for hospital building for old people...");
    
    // Get all approved buildings
    const allBuildings = await storage.getAllApprovedBuildings();
    console.log(`Found ${allBuildings.length} approved buildings`);
    
    // Filter buildings with hospital-related comments
    const hospitalKeywords = [
      'hospital', 'lar de idosos', 'lar', 'idosos', 'inválidos', 'comercio', 
      'elderly', 'nursing home', 'care home', 'old people'
    ];
    
    const hospitalBuildings = allBuildings.filter(building => {
      if (!building.comments) return false;
      const comments = building.comments.toLowerCase();
      return hospitalKeywords.some(keyword => comments.includes(keyword.toLowerCase()));
    });
    
    console.log(`Found ${hospitalBuildings.length} buildings with hospital-related keywords:`);
    hospitalBuildings.forEach(building => {
      console.log(`- ID ${building.id}: ${building.estimatedResidents} residents - "${building.comments}"`);
    });
    
    // Sort all buildings by estimated residents to find top 10%
    const buildingsWithResidents = allBuildings.filter(b => b.estimatedResidents && b.estimatedResidents > 0);
    buildingsWithResidents.sort((a, b) => (b.estimatedResidents || 0) - (a.estimatedResidents || 0));
    
    const top10PercentCount = Math.ceil(buildingsWithResidents.length * 0.1);
    const top10Percent = buildingsWithResidents.slice(0, top10PercentCount);
    const minResidentsForTop10 = top10Percent[top10Percent.length - 1]?.estimatedResidents || 0;
    
    console.log(`\nTop 10% buildings have ${minResidentsForTop10}+ residents`);
    console.log(`Top 10% threshold: ${top10PercentCount} buildings out of ${buildingsWithResidents.length}`);
    
    // Find hospital buildings that are also in top 10%
    const largeHospitalBuildings = hospitalBuildings.filter(building => 
      (building.estimatedResidents || 0) >= minResidentsForTop10
    );
    
    console.log(`\n=== RESULTS ===`);
    if (largeHospitalBuildings.length > 0) {
      console.log(`Found ${largeHospitalBuildings.length} large hospital building(s):`);
      largeHospitalBuildings.forEach(building => {
        console.log(`\n🏥 Building ID: ${building.id}`);
        console.log(`📍 Location: ${building.coordinates.lat}, ${building.coordinates.lng}`);
        console.log(`🏠 Address: ${building.address}`);
        console.log(`👥 Estimated Residents: ${building.estimatedResidents}`);
        console.log(`💬 Comments: "${building.comments}"`);
        console.log(`📅 Submitted: ${building.submittedAt}`);
        console.log(`🔗 Google Maps: https://www.google.com/maps?q=${building.coordinates.lat},${building.coordinates.lng}`);
      });
    } else {
      console.log("❌ No large hospital buildings found. Here are all hospital-related buildings:");
      hospitalBuildings.forEach(building => {
        console.log(`\n🏥 Building ID: ${building.id}`);
        console.log(`📍 Location: ${building.coordinates.lat}, ${building.coordinates.lng}`);
        console.log(`👥 Estimated Residents: ${building.estimatedResidents}`);
        console.log(`💬 Comments: "${building.comments}"`);
      });
    }
    
  } catch (error) {
    console.error('Error searching for hospital building:', error);
  }
}

// Run the search
findHospitalBuilding()
  .then(() => {
    console.log('\n✅ Search completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Search failed:', error);
    process.exit(1);
  });
