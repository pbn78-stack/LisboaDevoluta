/**
 * ROLLBACK SCRIPT FOR IMAGE COMPRESSION
 * 
 * Purpose: Restore original images from backup files if compression failed
 * Safety: Only restores from verified backup files
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { buildings } from '../shared/schema.ts';
import { eq } from 'drizzle-orm';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BACKUP_DIR = path.join(__dirname, 'image-backups');

class ImageRollback {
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

  async getBackupFiles() {
    try {
      const files = await fs.readdir(BACKUP_DIR);
      return files.filter(f => f.endsWith('-backup.json'));
    } catch (error) {
      console.error('❌ Cannot access backup directory:', error.message);
      return [];
    }
  }

  async restoreBuilding(backupFile) {
    try {
      const backupPath = path.join(BACKUP_DIR, backupFile);
      const backupData = JSON.parse(await fs.readFile(backupPath, 'utf8'));
      
      await this.db
        .update(buildings)
        .set({ photos: backupData.originalPhotos })
        .where(eq(buildings.id, backupData.id));
      
      console.log(`✅ Restored building ${backupData.id}: ${backupData.address}`);
      return { success: true, buildingId: backupData.id };
    } catch (error) {
      console.error(`❌ Failed to restore ${backupFile}:`, error.message);
      return { success: false, error: error.message };
    }
  }

  async run() {
    console.log('🔄 Starting image compression rollback...');
    
    const backupFiles = await this.getBackupFiles();
    
    if (backupFiles.length === 0) {
      console.log('❌ No backup files found. Cannot perform rollback.');
      return;
    }

    console.log(`📂 Found ${backupFiles.length} backup files`);
    
    let restored = 0;
    let errors = 0;

    for (const backupFile of backupFiles) {
      const result = await this.restoreBuilding(backupFile);
      if (result.success) {
        restored++;
      } else {
        errors++;
      }
    }

    console.log(`\n🎉 Rollback complete:`);
    console.log(`✅ Restored: ${restored} buildings`);
    console.log(`❌ Errors: ${errors} buildings`);
    
    if (restored > 0) {
      console.log('\n⚠️  Remember to test your application to ensure everything works correctly');
    }
  }
}

async function main() {
  const rollback = new ImageRollback();
  await rollback.run();
}

main();

export { ImageRollback };