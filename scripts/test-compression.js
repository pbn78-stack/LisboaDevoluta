/**
 * TEST COMPRESSION SCRIPT
 * 
 * Purpose: Test compression on a small sample (2-3 buildings) before full batch
 * Safety: Only processes a few buildings to verify everything works
 */

import { SafeImageCompressor } from './compress-images.ts';

class TestCompression extends SafeImageCompressor {
  constructor() {
    super();
    this.testMode = true;
  }

  async getBuildingsWithPhotos() {
    console.log('🧪 TEST MODE: Getting sample buildings...');
    const allBuildings = await super.getBuildingsWithPhotos();
    
    // Take only first 3 buildings for testing
    const sampleBuildings = allBuildings.slice(0, 3);
    
    console.log(`📊 Testing with ${sampleBuildings.length} buildings (out of ${allBuildings.length} total)`);
    
    return sampleBuildings;
  }

  async generateFinalReport() {
    await super.generateFinalReport();
    
    console.log(`
🧪 TEST COMPLETED SUCCESSFULLY!

✅ If everything looks good:
   1. Check that images still display correctly in your app
   2. Verify no functionality is broken
   3. Run the full compression: node scripts/compress-images.js

❌ If there are issues:
   1. Run rollback: node scripts/rollback-compression.js
   2. Review the error logs
   3. Make adjustments before trying again
`);
  }
}

async function main() {
  console.log('🧪 STARTING COMPRESSION TEST (3 buildings only)\n');
  
  const testCompressor = new TestCompression();
  
  try {
    await testCompressor.run();
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n🔧 You can run rollback to restore test data: node scripts/rollback-compression.js');
    process.exit(1);
  }
}

main();