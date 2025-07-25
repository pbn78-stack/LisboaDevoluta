# Safe Image Compression Scripts

## Overview

These scripts safely compress 500+ existing building images from ~4MB to ~500KB-1MB without affecting any existing functionality, relationships, or frontend behavior.

## Files

- `compress-images.js` - Main compression script
- `test-compression.js` - Test script (processes only 3 buildings)
- `rollback-compression.js` - Rollback script to restore original images
- `README.md` - This documentation

## Safety Features

✅ **Backup System**: All original images backed up before compression  
✅ **Relationship Preservation**: All building-to-image associations unchanged  
✅ **Frontend Compatibility**: No code changes needed, existing functionality works  
✅ **Rollback Capability**: Complete restoration possible via backup files  
✅ **Progress Tracking**: Detailed logging and resumable operations  
✅ **Error Handling**: Individual failures don't stop the entire batch  

## Current Database State

Based on analysis:
- **336 buildings** with photos
- **409 total photos** 
- **Average size**: ~4.1MB per building's photos combined
- **Largest collection**: ~32MB for one building

## Pre-Execution Checklist

### 1. Database Backup (CRITICAL)
```bash
# Create full database backup before starting
pg_dump $DATABASE_URL > backup-before-compression.sql
```

### 2. Verify Dependencies
```bash
# Sharp should already be installed, but verify:
npm list sharp
```

### 3. Test Environment
```bash
# Ensure application is working normally
npm run dev
# Visit /admin and verify images display correctly
```

### 4. Storage Space
```bash
# Ensure sufficient disk space for backups (~2GB estimated)
df -h
```

## Execution Steps

### Step 1: Test Run (REQUIRED)
```bash
# Test compression on 3 buildings only
node scripts/test-compression.js
```

**After test run:**
1. Check application still works: `npm run dev`
2. Visit `/admin` and verify test buildings display correctly
3. Check backup files created in `scripts/image-backups/`
4. Review `scripts/compression-log.json` for any issues

### Step 2: Full Compression (Only if test passes)
```bash
# Run full batch compression
node scripts/compress-images.js
```

**Expected duration:** 15-30 minutes for 336 buildings  
**Progress:** Updates every 10 buildings  
**Safe interruption:** Ctrl+C saves progress and exits safely  

### Step 3: Verification
1. **Frontend Test**: Verify all image functionality works
2. **Performance Check**: Confirm faster loading times
3. **Data Integrity**: Spot-check several buildings have correct photos

## Rollback Instructions

If anything goes wrong:

```bash
# Restore all original images
node scripts/rollback-compression.js
```

This will:
- Restore all original base64 image data
- Return system to exact previous state
- Preserve all other building data

## Expected Results

- **70-80% file size reduction**
- **Faster admin interface loading**
- **All relationships preserved** 
- **No frontend changes needed**
- **All functionality unchanged**

## Monitoring

During execution, monitor:
- Progress updates in console
- Error messages (individual failures are normal)
- Available disk space
- Application responsiveness

## Files Created

- `scripts/image-backups/` - Backup directory with original data
- `scripts/compression-log.json` - Detailed progress log
- `scripts/compression-final-report.txt` - Summary report

## Post-Completion

After successful compression:

1. **Verify everything works** for 24-48 hours
2. **Clean up backup files** if satisfied with results
3. **Implement client-side compression** for new uploads to prevent future accumulation

## Emergency Contacts

If critical issues occur:
1. Stop the script (Ctrl+C)
2. Run rollback script immediately
3. Check application functionality
4. Review error logs in compression-log.json

## Technical Details

**Compression Settings:**
- Format: JPEG with 80% quality
- Max dimensions: 1920x1080 (maintains aspect ratio)
- Progressive JPEG for better web loading
- No upscaling of smaller images

**Database Strategy:**
- Replaces original base64 data in `photos` JSON field
- Preserves all other building metadata
- Maintains exact same data structure
- No schema changes required