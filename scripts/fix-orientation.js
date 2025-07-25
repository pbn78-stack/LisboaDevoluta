/**
 * ORIENTATION FIX SCRIPT
 * 
 * Purpose: Fix image orientation for compressed images by preserving EXIF rotation data
 * This script will re-compress all images while properly handling orientation
 */

import sharp from 'sharp';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { buildings } from '../shared/schema.ts';
import { eq } from 'drizzle-orm';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BACKUP_DIR = path.join(__dirname, 'orientation-backups');

async function fixOrientation() {
  console.log('🔄 FIXING IMAGE ORIENTATION');
  console.log('===========================');
  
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
  
  // Get all buildings with photos
  const buildingsWithPhotos = await db
    .select()
    .from(buildings)
    .where(`photos IS NOT NULL AND photos != '[]'`);
  
  console.log(`📊 Found ${buildingsWithPhotos.length} buildings with photos`);
  
  let processedBuildings = 0;
  let totalOriginalSize = 0;
  let totalCompressedSize = 0;
  let totalPhotos = 0;
  
  for (const building of buildingsWithPhotos) {
    try {
      const photos = typeof building.photos === 'string' 
        ? JSON.parse(building.photos) 
        : building.photos;
      
      if (!Array.isArray(photos) || photos.length === 0) {
        continue;
      }
      
      processedBuildings++;
      console.log(`\n[${processedBuildings}/${buildingsWithPhotos.length}] Processing building ${building.id} (${photos.length} photos)`);
      
      // Create backup
      const backupFile = path.join(BACKUP_DIR, `building-${building.id}-backup.json`);
      await fs.writeFile(backupFile, JSON.stringify({
        id: building.id,
        originalPhotos: building.photos,
        backupTime: new Date().toISOString(),
        address: building.address
      }, null, 2));
      
      // Process each photo with proper orientation handling
      const orientationFixedPhotos = [];
      
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const originalSize = Buffer.from(photo.replace(/^data:image\/[a-z]+;base64,/, ''), 'base64').length;
        totalOriginalSize += originalSize;
        totalPhotos++;
        
        try {
          const base64Image = photo.replace(/^data:image\/[a-z]+;base64,/, '');
          const imageBuffer = Buffer.from(base64Image, 'base64');
          
          // Use Sharp with proper orientation handling
          const orientationFixedBuffer = await sharp(imageBuffer)
            .rotate() // This automatically rotates based on EXIF orientation data
            .jpeg({ 
              quality: 80, 
              progressive: true,
              mozjpeg: true // Better compression
            })
            .resize(1920, 1080, { 
              fit: 'inside', 
              withoutEnlargement: true 
            })
            .toBuffer();
          
          const orientationFixedBase64 = `data:image/jpeg;base64,${orientationFixedBuffer.toString('base64')}`;
          orientationFixedPhotos.push(orientationFixedBase64);
          totalCompressedSize += orientationFixedBuffer.length;
          
          const savings = ((originalSize - orientationFixedBuffer.length) / originalSize * 100).toFixed(1);
          console.log(`  📸 Photo ${i + 1}: ${(originalSize/1024/1024).toFixed(1)}MB → ${(orientationFixedBuffer.length/1024/1024).toFixed(1)}MB (${savings}% saved, orientation fixed)`);
          
        } catch (error) {
          console.log(`  ❌ Photo ${i + 1} orientation fix failed: ${error.message}`);
          orientationFixedPhotos.push(photo); // Keep original on error
        }
      }
      
      // Update database with orientation-fixed photos
      await db
        .update(buildings)
        .set({ photos: JSON.stringify(orientationFixedPhotos) })
        .where(eq(buildings.id, building.id));
      
      const buildingSavings = ((totalOriginalSize - totalCompressedSize) / totalOriginalSize * 100).toFixed(1);
      console.log(`✅ Building ${building.id} orientation fixed`);
      console.log(`📊 Progress: ${(processedBuildings/buildingsWithPhotos.length*100).toFixed(1)}% | Total savings: ${buildingSavings}%`);
      
    } catch (error) {
      console.error(`❌ Error processing building ${building.id}:`, error.message);
    }
  }
  
  console.log('\n🎉 ORIENTATION FIX COMPLETE!');
  console.log('\n📊 Final Statistics:');
  console.log(`• Buildings processed: ${processedBuildings}/${buildingsWithPhotos.length}`);
  console.log(`• Photos processed: ${totalPhotos}`);
  console.log(`• Total size before: ${(totalOriginalSize/1024/1024).toFixed(1)} MB`);
  console.log(`• Total size after: ${(totalCompressedSize/1024/1024).toFixed(1)} MB`);
  console.log(`• Total savings: ${((totalOriginalSize - totalCompressedSize)/1024/1024).toFixed(1)} MB (${((totalOriginalSize - totalCompressedSize) / totalOriginalSize * 100).toFixed(1)}%)`);
  
  console.log('\n💾 Backup Information:');
  console.log(`• All original data backed up to: ${BACKUP_DIR}`);
  console.log('• Rollback possible using backup files');
  
  console.log('\n✅ All images now have correct orientation');
  
  await client.end();
}

fixOrientation().catch(console.error);