/**
 * TEST ORIENTATION-SAFE COMPRESSION
 * 
 * Purpose: Test the new compression method on a few buildings to verify orientation is preserved
 */

import sharp from 'sharp';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { buildings } from '../shared/schema.ts';
import { eq, inArray } from 'drizzle-orm';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BACKUP_DIR = path.join(__dirname, 'orientation-safe-test-backups');

async function testOrientationSafe() {
  console.log('🧪 TESTING ORIENTATION-SAFE COMPRESSION');
  console.log('=======================================');
  
  // Initialize database
  const client = postgres(process.env.DATABASE_URL, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
    transform: postgres.camel
  });
  const db = drizzle(client);
  
  // Create backup directory
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  
  // Test on buildings that we know might have orientation issues
  const testBuildings = await db
    .select()
    .from(buildings)
    .where(inArray(buildings.id, [25, 26, 29, 30]));
  
  console.log(`📊 Found ${testBuildings.length} test buildings`);
  
  for (const building of testBuildings) {
    try {
      const photos = typeof building.photos === 'string' 
        ? JSON.parse(building.photos) 
        : building.photos;
      
      if (!Array.isArray(photos) || photos.length === 0) {
        console.log(`⚠️  Building ${building.id}: No photos to test`);
        continue;
      }
      
      console.log(`\n🏢 Building ${building.id} (${photos.length} photos)`);
      console.log(`Address: ${building.address}`);
      
      // Create backup
      const backupFile = path.join(BACKUP_DIR, `building-${building.id}-backup.json`);
      await fs.writeFile(backupFile, JSON.stringify({
        id: building.id,
        originalPhotos: building.photos,
        backupTime: new Date().toISOString(),
        address: building.address
      }, null, 2));
      
      console.log(`💾 Backup created: ${backupFile}`);
      
      // Compress with orientation preservation
      const orientationSafePhotos = [];
      
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const originalSize = Buffer.from(photo.replace(/^data:image\/[a-z]+;base64,/, ''), 'base64').length;
        
        try {
          const base64Image = photo.replace(/^data:image\/[a-z]+;base64,/, '');
          const imageBuffer = Buffer.from(base64Image, 'base64');
          
          // Use Sharp with proper orientation handling
          const orientationSafeBuffer = await sharp(imageBuffer)
            .rotate() // This automatically applies EXIF orientation and removes EXIF data
            .jpeg({ 
              quality: 80, 
              progressive: true,
              mozjpeg: true
            })
            .resize(1920, 1080, { 
              fit: 'inside', 
              withoutEnlargement: true 
            })
            .toBuffer();
          
          const orientationSafeBase64 = `data:image/jpeg;base64,${orientationSafeBuffer.toString('base64')}`;
          orientationSafePhotos.push(orientationSafeBase64);
          
          const savings = ((originalSize - orientationSafeBuffer.length) / originalSize * 100).toFixed(1);
          console.log(`  📸 Photo ${i + 1}: ${(originalSize/1024/1024).toFixed(1)}MB → ${(orientationSafeBuffer.length/1024/1024).toFixed(1)}MB (${savings}% saved, orientation preserved)`);
          
        } catch (error) {
          console.log(`  ❌ Photo ${i + 1} compression failed: ${error.message}`);
          orientationSafePhotos.push(photo);
        }
      }
      
      // Update database
      await db
        .update(buildings)
        .set({ photos: JSON.stringify(orientationSafePhotos) })
        .where(eq(buildings.id, building.id));
      
      console.log(`✅ Building ${building.id} compressed with orientation preservation`);
      
    } catch (error) {
      console.error(`❌ Error processing building ${building.id}:`, error.message);
    }
  }
  
  console.log('\n🎉 ORIENTATION-SAFE TEST COMPLETE!');
  console.log('\n📋 Next Steps:');
  console.log('1. Check admin interface to verify images display correctly with proper orientation');
  console.log('2. If orientation is correct: run full compression with `npx tsx scripts/compress-with-orientation.js`');
  console.log('3. If issues persist: restore with backup files');
  
  await client.end();
}

testOrientationSafe().catch(console.error);