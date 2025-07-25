/**
 * QUICK TEST COMPRESSION SCRIPT
 * 
 * Purpose: Test compression on specific buildings (313, 23, 24) for verification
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

const BACKUP_DIR = path.join(__dirname, 'image-backups');

async function quickTest() {
  console.log('🧪 QUICK COMPRESSION TEST');
  console.log('==========================');
  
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
  
  // Get specific test buildings
  const testBuildings = await db
    .select()
    .from(buildings)
    .where(inArray(buildings.id, [313, 23, 24]));
  
  console.log(`📊 Found ${testBuildings.length} test buildings`);
  
  for (const building of testBuildings) {
    try {
      const photos = typeof building.photos === 'string' 
        ? JSON.parse(building.photos) 
        : building.photos;
      
      if (!Array.isArray(photos) || photos.length === 0) {
        console.log(`⚠️  Building ${building.id}: No photos to compress`);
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
      
      // Compress each photo
      const compressedPhotos = [];
      let totalOriginalSize = 0;
      let totalCompressedSize = 0;
      
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const originalSize = Buffer.from(photo.replace(/^data:image\/[a-z]+;base64,/, ''), 'base64').length;
        totalOriginalSize += originalSize;
        
        try {
          const base64Image = photo.replace(/^data:image\/[a-z]+;base64,/, '');
          const imageBuffer = Buffer.from(base64Image, 'base64');
          
          const compressedBuffer = await sharp(imageBuffer)
            .jpeg({ quality: 80, progressive: true })
            .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
            .toBuffer();
          
          const compressedBase64 = `data:image/jpeg;base64,${compressedBuffer.toString('base64')}`;
          compressedPhotos.push(compressedBase64);
          totalCompressedSize += compressedBuffer.length;
          
          const savings = ((originalSize - compressedBuffer.length) / originalSize * 100).toFixed(1);
          console.log(`  📸 Photo ${i + 1}: ${(originalSize/1024/1024).toFixed(1)}MB → ${(compressedBuffer.length/1024/1024).toFixed(1)}MB (${savings}% saved)`);
          
        } catch (error) {
          console.log(`  ❌ Photo ${i + 1} compression failed: ${error.message}`);
          compressedPhotos.push(photo); // Keep original on error
        }
      }
      
      // Update database
      await db
        .update(buildings)
        .set({ photos: JSON.stringify(compressedPhotos) })
        .where(eq(buildings.id, building.id));
      
      const totalSavings = ((totalOriginalSize - totalCompressedSize) / totalOriginalSize * 100).toFixed(1);
      console.log(`✅ Building ${building.id} compressed: ${(totalOriginalSize/1024/1024).toFixed(1)}MB → ${(totalCompressedSize/1024/1024).toFixed(1)}MB (${totalSavings}% saved)`);
      
    } catch (error) {
      console.error(`❌ Error processing building ${building.id}:`, error.message);
    }
  }
  
  console.log('\n🎉 QUICK TEST COMPLETE!');
  console.log('\n📋 Next Steps:');
  console.log('1. Check your admin interface to verify images still display correctly');
  console.log('2. If everything works: run full compression with `npx tsx scripts/compress-images.js`');
  console.log('3. If there are issues: restore with `npx tsx scripts/rollback-compression.js`');
  
  await client.end();
}

quickTest().catch(console.error);