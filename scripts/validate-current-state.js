/**
 * VALIDATION SCRIPT
 * 
 * Purpose: Validate current database state and estimate compression benefits
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { buildings } from '../shared/schema.ts';

class StateValidator {
  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is not set");
    }
    
    const client = postgres(process.env.DATABASE_URL, {
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
      transform: postgres.camel
    });
    this.db = drizzle(client);
  }

  async analyzeDatabase() {
    console.log('🔍 Analyzing current database state...\n');
    
    const buildingsWithPhotos = await this.db
      .select()
      .from(buildings);
    
    let totalPhotos = 0;
    let totalSize = 0;
    let sizeDist = { small: 0, medium: 0, large: 0, huge: 0 };
    let sampleBuildings = [];
    
    for (const building of buildingsWithPhotos) {
      try {
        const photos = typeof building.photos === 'string' 
          ? JSON.parse(building.photos) 
          : building.photos;
        
        if (Array.isArray(photos)) {
          const buildingSize = JSON.stringify(photos).length;
          totalSize += buildingSize;
          totalPhotos += photos.length;
          
          // Size distribution
          if (buildingSize < 1024 * 1024) sizeDist.small++;
          else if (buildingSize < 5 * 1024 * 1024) sizeDist.medium++;
          else if (buildingSize < 10 * 1024 * 1024) sizeDist.large++;
          else sizeDist.huge++;
          
          // Sample buildings for display
          if (sampleBuildings.length < 5) {
            sampleBuildings.push({
              id: building.id,
              address: building.address.substring(0, 50) + '...',
              photoCount: photos.length,
              sizeMB: (buildingSize / 1024 / 1024).toFixed(1)
            });
          }
        }
      } catch (error) {
        console.warn(`Warning: Invalid photos data for building ${building.id}`);
      }
    }
    
    return {
      totalBuildings: buildingsWithPhotos.length,
      totalPhotos,
      totalSizeMB: totalSize / 1024 / 1024,
      avgSizePerBuilding: totalSize / buildingsWithPhotos.length / 1024 / 1024,
      sizeDist,
      sampleBuildings
    };
  }

  async run() {
    try {
      const analysis = await this.analyzeDatabase();
      
      console.log('📊 DATABASE ANALYSIS RESULTS');
      console.log('================================');
      console.log(`Buildings with photos: ${analysis.totalBuildings}`);
      console.log(`Total photos: ${analysis.totalPhotos}`);
      console.log(`Total size: ${analysis.totalSizeMB.toFixed(1)} MB`);
      console.log(`Average per building: ${analysis.avgSizePerBuilding.toFixed(1)} MB`);
      
      console.log('\n📈 SIZE DISTRIBUTION');
      console.log('====================');
      console.log(`Small (<1MB):    ${analysis.sizeDist.small} buildings`);
      console.log(`Medium (1-5MB):  ${analysis.sizeDist.medium} buildings`);
      console.log(`Large (5-10MB):  ${analysis.sizeDist.large} buildings`);
      console.log(`Huge (>10MB):    ${analysis.sizeDist.huge} buildings`);
      
      console.log('\n🏢 SAMPLE BUILDINGS');
      console.log('===================');
      analysis.sampleBuildings.forEach(b => {
        console.log(`ID ${b.id}: ${b.photoCount} photos, ${b.sizeMB}MB - ${b.address}`);
      });
      
      console.log('\n💡 COMPRESSION ESTIMATES');
      console.log('========================');
      const estimatedAfter = analysis.totalSizeMB * 0.25; // Assume 75% reduction
      const savings = analysis.totalSizeMB - estimatedAfter;
      console.log(`Current total: ${analysis.totalSizeMB.toFixed(1)} MB`);
      console.log(`Estimated after: ${estimatedAfter.toFixed(1)} MB`);
      console.log(`Expected savings: ${savings.toFixed(1)} MB (${((savings/analysis.totalSizeMB)*100).toFixed(1)}%)`);
      
      console.log('\n✅ READY FOR COMPRESSION');
      console.log('========================');
      console.log('Next steps:');
      console.log('1. Run test: node scripts/test-compression.js');
      console.log('2. If test passes, run: node scripts/compress-images.js');
      console.log('3. If issues occur, run: node scripts/rollback-compression.js');
      
    } catch (error) {
      console.error('❌ Analysis failed:', error.message);
    }
  }
}

async function main() {
  const validator = new StateValidator();
  await validator.run();
}

main();