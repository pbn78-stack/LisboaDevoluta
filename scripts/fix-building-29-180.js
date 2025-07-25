/**
 * FIX BUILDING 29 ORIENTATION - 180 DEGREES
 * 
 * Purpose: Fix building 29 by rotating it 180 degrees to correct upside down orientation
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

const BACKUP_DIR = path.join(__dirname, 'building-29-180-backup');

async function fixBuilding29With180() {
  console.log('🔄 FIXING BUILDING 29 WITH 180° ROTATION');
  console.log('=========================================');
  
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
  
  // Get building 29
  const building = await db
    .select()
    .from(buildings)
    .where(eq(buildings.id, 29))
    .limit(1);
  
  if (building.length === 0) {
    console.log('❌ Building 29 not found');
    await client.end();
    return;
  }
  
  const targetBuilding = building[0];
  const photos = typeof targetBuilding.photos === 'string' 
    ? JSON.parse(targetBuilding.photos) 
    : targetBuilding.photos;
  
  if (!Array.isArray(photos) || photos.length === 0) {
    console.log('⚠️  Building 29 has no photos to fix');
    await client.end();
    return;
  }
  
  console.log(`🏢 Building 29 (${photos.length} photos)`);
  console.log(`Address: ${targetBuilding.address}`);
  
  // Create backup
  const backupFile = path.join(BACKUP_DIR, 'building-29-180-backup.json');
  await fs.writeFile(backupFile, JSON.stringify({
    id: targetBuilding.id,
    originalPhotos: targetBuilding.photos,
    backupTime: new Date().toISOString(),
    address: targetBuilding.address
  }, null, 2));
  
  console.log(`💾 Backup created: ${backupFile}`);
  
  // Fix orientation by rotating 180 degrees
  const orientationFixedPhotos = [];
  
  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    const originalSize = Buffer.from(photo.replace(/^data:image\/[a-z]+;base64,/, ''), 'base64').length;
    
    try {
      const base64Image = photo.replace(/^data:image\/[a-z]+;base64,/, '');
      const imageBuffer = Buffer.from(base64Image, 'base64');
      
      // Rotate 180 degrees to fix upside down image
      const orientationFixedBuffer = await sharp(imageBuffer)
        .rotate(180) // Rotate 180 degrees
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
      
      const orientationFixedBase64 = `data:image/jpeg;base64,${orientationFixedBuffer.toString('base64')}`;
      orientationFixedPhotos.push(orientationFixedBase64);
      
      const savings = ((originalSize - orientationFixedBuffer.length) / originalSize * 100).toFixed(1);
      console.log(`  📸 Photo ${i + 1}: ${(originalSize/1024/1024).toFixed(1)}MB → ${(orientationFixedBuffer.length/1024/1024).toFixed(1)}MB (${savings}% saved, rotated 180°)`);
      
    } catch (error) {
      console.log(`  ❌ Photo ${i + 1} rotation failed: ${error.message}`);
      orientationFixedPhotos.push(photo); // Keep original on error
    }
  }
  
  // Update database
  await db
    .update(buildings)
    .set({ photos: JSON.stringify(orientationFixedPhotos) })
    .where(eq(buildings.id, 29));
  
  console.log(`✅ Building 29 orientation fixed with 180° rotation`);
  console.log('\n🎉 BUILDING 29 FIX COMPLETE!');
  console.log('Building 29 image should now be properly oriented (rotated from upside down to upright)');
  
  await client.end();
}

fixBuilding29With180().catch(console.error);