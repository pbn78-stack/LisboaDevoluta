// Client-side image compression utility
// Matches server-side compression settings: 80% quality, max 1920x1080, JPEG format

export interface CompressionOptions {
  quality: number;
  maxWidth: number;
  maxHeight: number;
  format: 'jpeg' | 'webp';
}

export interface CompressionResult {
  dataUrl: string;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
}

// Default compression settings matching batch compression script
const DEFAULT_OPTIONS: CompressionOptions = {
  quality: 0.8, // 80% quality
  maxWidth: 1920,
  maxHeight: 1080,
  format: 'jpeg'
};

/**
 * Get image orientation from EXIF data
 * Returns orientation value (1-8) or 1 if not found
 */
function getImageOrientation(file: File): Promise<number> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const view = new DataView(e.target?.result as ArrayBuffer);
      if (view.getUint16(0, false) !== 0xFFD8) {
        resolve(1); // Not a JPEG
        return;
      }

      let offset = 2;
      let marker;
      const length = view.byteLength;

      while (offset < length) {
        marker = view.getUint16(offset, false);
        offset += 2;

        if (marker === 0xFFE1) { // EXIF marker
          const exifLength = view.getUint16(offset, false);
          offset += 2;

          if (view.getUint32(offset, false) === 0x45786966) { // "Exif"
            const tiffOffset = offset + 6;
            const byteOrder = view.getUint16(tiffOffset, false);
            const bigEndian = byteOrder === 0x4D4D;

            const ifdOffset = view.getUint32(tiffOffset + 4, !bigEndian) + tiffOffset;
            const tagCount = view.getUint16(ifdOffset, !bigEndian);

            for (let i = 0; i < tagCount; i++) {
              const tagOffset = ifdOffset + 2 + (i * 12);
              const tag = view.getUint16(tagOffset, !bigEndian);

              if (tag === 0x0112) { // Orientation tag
                const orientation = view.getUint16(tagOffset + 8, !bigEndian);
                resolve(orientation);
                return;
              }
            }
          }
          break;
        } else if ((marker & 0xFF00) !== 0xFF00) {
          break;
        } else {
          offset += view.getUint16(offset, false);
        }
      }
      resolve(1); // No orientation found, default to 1
    };
    reader.onerror = () => resolve(1);
    reader.readAsArrayBuffer(file.slice(0, 64 * 1024)); // Read first 64KB for EXIF
  });
}



/**
 * Calculate new dimensions while maintaining aspect ratio
 */
function calculateDimensions(originalWidth: number, originalHeight: number, maxWidth: number, maxHeight: number): { width: number; height: number } {
  let { width, height } = { width: originalWidth, height: originalHeight };

  // Only resize if image is larger than maximum dimensions
  if (width > maxWidth || height > maxHeight) {
    const aspectRatio = width / height;

    if (width > height) {
      width = Math.min(width, maxWidth);
      height = width / aspectRatio;
    } else {
      height = Math.min(height, maxHeight);
      width = height * aspectRatio;
    }

    // Ensure neither dimension exceeds the maximum
    if (width > maxWidth) {
      width = maxWidth;
      height = width / aspectRatio;
    }
    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspectRatio;
    }
  }

  return {
    width: Math.round(width),
    height: Math.round(height)
  };
}

/**
 * Compress a single image file
 */
export async function compressImage(
  file: File, 
  options: Partial<CompressionOptions> = {},
  onProgress?: (progress: number) => void
): Promise<CompressionResult> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  return new Promise((resolve, reject) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      reject(new Error(`Invalid file type: ${file.type}. Please select an image file.`));
      return;
    }

    onProgress?.(10); // Starting compression

    // Get original file size
    const originalSize = file.size;
    
    // Create image element
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Canvas not supported'));
      return;
    }

    img.onload = async () => {
      try {
        onProgress?.(30); // Image loaded

        // Get EXIF orientation for debugging
        const orientation = await getImageOrientation(file);
        console.log(`=== PHOTO DEBUG INFO ===`);
        console.log(`File: ${file.name}`);
        console.log(`File size: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
        console.log(`File type: ${file.type}`);
        console.log(`EXIF orientation: ${orientation}`);
        console.log(`Natural dimensions: ${img.naturalWidth}x${img.naturalHeight}`);
        console.log(`Display dimensions: ${img.width}x${img.height}`);
        console.log(`File lastModified: ${new Date(file.lastModified).toISOString()}`);
        
        // Check if this might be a camera photo (recent timestamp, typical camera filename patterns)
        const isLikelyCamera = file.name.match(/^(IMG_|PHOTO_|image_|\d{8}_|\d{13})/i) || 
                              (Date.now() - file.lastModified < 60000); // Modified within last minute
        console.log(`Likely camera photo: ${isLikelyCamera}`);
        
        // CRITICAL: Detect if browser has auto-corrected orientation
        // Modern browsers often auto-apply EXIF orientation when loading via object URL
        // We need to detect this to avoid double-rotation
        
        // Test approach: Create a temporary canvas to see the "raw" image data
        const testCanvas = document.createElement('canvas');
        const testCtx = testCanvas.getContext('2d');
        testCanvas.width = 100;
        testCanvas.height = 100;
        
        if (testCtx) {
          // Draw the image as-is to see if browser pre-rotated it
          testCtx.drawImage(img, 0, 0, 100, 100);
          
          // Check if the image appears to be in correct orientation based on EXIF
          // For orientations 6 & 8, if image loads correctly oriented, browser handled it
          const browserHandledOrientation = orientation === 1 || 
            (isLikelyCamera && (orientation === 6 || orientation === 8) && 
             img.naturalWidth > 0 && img.naturalHeight > 0);
          
          console.log(`Browser appears to handle orientation: ${browserHandledOrientation}`);
          
          // Clean up test canvas
          testCanvas.width = 1;
          testCanvas.height = 1;
        }
        
        console.log(`=========================`);
        onProgress?.(40); // Orientation detected

        // EXPERIMENTAL: Test if browser auto-handles camera photo orientation
        // Modern browsers with camera photos via object URL often auto-correct orientation
        // Let's test by skipping manual correction for likely camera photos
        const needsManualOrientation = false; // TEMPORARILY DISABLE ALL MANUAL ORIENTATION
        
        console.log(`🧪 EXPERIMENTAL: Manual orientation DISABLED for testing (orientation: ${orientation}, camera photo: ${isLikelyCamera})`);
        console.log(`🧪 If photo appears correct now, browser is handling orientation automatically`);

        // Calculate new dimensions based on original image size
        let { width, height } = calculateDimensions(
          img.naturalWidth, 
          img.naturalHeight, 
          opts.maxWidth, 
          opts.maxHeight
        );

        // Calculate canvas dimensions based on orientation
        let canvasWidth = width;
        let canvasHeight = height;
        
        // For 90° and 270° rotations (orientations 5, 6, 7, 8), swap canvas dimensions
        if (needsManualOrientation && (orientation === 5 || orientation === 6 || orientation === 7 || orientation === 8)) {
          canvasWidth = height;
          canvasHeight = width;
          console.log(`Swapped canvas dimensions for 90°/270° rotation: ${canvasWidth}x${canvasHeight}`);
        }

        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        
        console.log(`Canvas dimensions set to: ${canvasWidth}x${canvasHeight}`);

        onProgress?.(50); // Canvas prepared

        // Enable high-quality rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Apply manual orientation correction based on EXIF orientation
        if (needsManualOrientation) {
          console.log(`Applying manual orientation correction (orientation ${orientation})`);
          ctx.save();
          
          switch (orientation) {
            case 2:
              // Horizontal flip
              ctx.translate(canvasWidth, 0);
              ctx.scale(-1, 1);
              ctx.drawImage(img, 0, 0, width, height);
              break;
            case 3:
              // 180° rotation
              ctx.translate(canvasWidth, canvasHeight);
              ctx.rotate(Math.PI);
              ctx.drawImage(img, 0, 0, width, height);
              break;
            case 4:
              // Vertical flip
              ctx.translate(0, canvasHeight);
              ctx.scale(1, -1);
              ctx.drawImage(img, 0, 0, width, height);
              break;
            case 5:
              // 90° clockwise + horizontal flip
              ctx.translate(canvasWidth, 0);
              ctx.rotate(Math.PI / 2);
              ctx.scale(-1, 1);
              ctx.drawImage(img, 0, 0, height, width);
              break;
            case 6:
              // 90° clockwise rotation
              ctx.translate(canvasWidth, 0);
              ctx.rotate(Math.PI / 2);
              ctx.drawImage(img, 0, 0, height, width);
              break;
            case 7:
              // 90° counter-clockwise + horizontal flip
              ctx.translate(0, canvasHeight);
              ctx.rotate(-Math.PI / 2);
              ctx.scale(-1, 1);
              ctx.drawImage(img, 0, 0, height, width);
              break;
            case 8:
              // 90° counter-clockwise rotation
              ctx.translate(0, canvasHeight);
              ctx.rotate(-Math.PI / 2);
              ctx.drawImage(img, 0, 0, height, width);
              break;
            default:
              // Orientation 1 or unknown, draw normally
              ctx.drawImage(img, 0, 0, width, height);
              break;
          }
          
          ctx.restore();
        } else {
          // Standard drawing for normal orientation
          console.log(`Drawing normally (orientation is 1)`);
          ctx.drawImage(img, 0, 0, width, height);
        }



        onProgress?.(70); // Image drawn

        // Convert to compressed format
        const mimeType = opts.format === 'jpeg' ? 'image/jpeg' : 'image/webp';
        const dataUrl = canvas.toDataURL(mimeType, opts.quality);
        
        onProgress?.(90); // Compression complete

        // Calculate compressed size (approximate)
        const compressedSize = Math.round((dataUrl.length - 22) * 0.75); // Base64 overhead
        const compressionRatio = ((originalSize - compressedSize) / originalSize) * 100;

        onProgress?.(100); // Finished

        // CRITICAL: Cleanup memory immediately after compression
        try {
          // Clean up object URL
          cleanup();
          
          // Clear canvas context first
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          // Clear image source
          img.src = '';
          img.onload = null;
          img.onerror = null;
          
          // Reset canvas to minimal size and remove
          canvas.width = 1;
          canvas.height = 1;
          
          console.log('Canvas and image memory cleaned up successfully');
        } catch (cleanupError) {
          console.warn('Failed to cleanup canvas memory:', cleanupError);
        }

        resolve({
          dataUrl,
          originalSize,
          compressedSize,
          compressionRatio: Math.max(0, compressionRatio)
        });

      } catch (error) {
        // Cleanup on error as well
        try {
          cleanup();
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
          img.src = '';
          img.onload = null;
          img.onerror = null;
          canvas.width = 1;
          canvas.height = 1;
        } catch (cleanupError) {
          console.warn('Failed to cleanup canvas memory after error:', cleanupError);
        }
        
        reject(new Error(`Compression failed: ${error}`));
      }
    };

    img.onerror = () => {
      // Cleanup on image load error
      try {
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
        img.src = '';
        img.onload = null;
        img.onerror = null;
        canvas.width = 1;
        canvas.height = 1;
      } catch (cleanupError) {
        console.warn('Failed to cleanup canvas memory after image error:', cleanupError);
      }
      
      reject(new Error('Failed to load image'));
    };

    // Add image loading timeout (reduced to 15 seconds)
    const imageLoadTimeout = setTimeout(() => {
      // Cleanup on timeout
      try {
        cleanup();
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
        img.src = '';
        img.onload = null;
        img.onerror = null;
        canvas.width = 1;
        canvas.height = 1;
      } catch (cleanupError) {
        console.warn('Failed to cleanup canvas memory after timeout:', cleanupError);
      }
      
      reject(new Error('Image loading timeout after 15 seconds'));
    }, 15000);

    // Load the image using object URL to preserve EXIF data
    const objectUrl = URL.createObjectURL(file);
    img.src = objectUrl;
    
    // Clean up object URL after image loads or fails
    const cleanup = () => {
      clearTimeout(imageLoadTimeout);
      URL.revokeObjectURL(objectUrl);
    };
    
    // Override the existing error handler to include cleanup
    const originalErrorHandler = img.onerror;
    img.onerror = () => {
      cleanup();
      reject(new Error('Failed to load image'));
    };
  });
}

/**
 * Compress multiple images sequentially
 */
export async function compressImages(
  files: File[], 
  options: Partial<CompressionOptions> = {},
  onProgress?: (fileIndex: number, fileProgress: number, overallProgress: number) => void
): Promise<CompressionResult[]> {
  const results: CompressionResult[] = [];
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    try {
      const result = await compressImage(file, options, (progress) => {
        const overallProgress = ((i / files.length) * 100) + ((progress / files.length));
        onProgress?.(i, progress, overallProgress);
      });
      
      results.push(result);
      
      // Small delay to prevent UI blocking
      await new Promise(resolve => setTimeout(resolve, 10));
      
    } catch (error) {
      console.error(`Failed to compress file ${file.name}:`, error);
      throw error;
    }
  }
  
  return results;
}

/**
 * Get estimated file size from data URL
 */
export function getDataUrlSize(dataUrl: string): number {
  return Math.round((dataUrl.length - 22) * 0.75); // Approximate size after base64 decoding
}

/**
 * Format file size in human readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}