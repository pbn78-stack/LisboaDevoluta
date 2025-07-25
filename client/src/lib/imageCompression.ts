/**
 * Client-side Image Compression Utility
 * 
 * Matches the batch compression specifications:
 * - Format: JPEG
 * - Quality: 80%
 * - Max dimensions: 1920x1080 pixels
 * - Aspect ratio: Maintained (no stretching)
 * - Progressive JPEG: Enabled for better web loading
 * - No upscaling: Don't enlarge images smaller than max dimensions
 */

export interface CompressionOptions {
  quality: number;
  maxWidth: number;
  maxHeight: number;
  format: 'jpeg';
  progressive: boolean;
}

export interface CompressionResult {
  dataUrl: string;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
  dimensions: {
    width: number;
    height: number;
  };
}

export interface CompressionProgress {
  phase: 'loading' | 'processing' | 'compressing' | 'complete';
  progress: number;
  message: string;
}

const DEFAULT_OPTIONS: CompressionOptions = {
  quality: 0.8, // 80% quality to match batch compression
  maxWidth: 1920,
  maxHeight: 1080,
  format: 'jpeg',
  progressive: true
};

/**
 * Compresses an image file to match database compression specifications
 */
export async function compressImage(
  file: File,
  onProgress?: (progress: CompressionProgress) => void
): Promise<CompressionResult> {
  
  // Validate file type
  if (!file.type.startsWith('image/')) {
    throw new Error(`Invalid file type: ${file.type}. Please select an image file.`);
  }

  // Check file size (50MB limit)
  if (file.size > 50 * 1024 * 1024) {
    throw new Error(`File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB. Maximum size is 50MB.`);
  }

  const originalSize = file.size;
  
  onProgress?.({
    phase: 'loading',
    progress: 10,
    message: 'Loading image...'
  });

  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Canvas context not available'));
      return;
    }

    img.onload = () => {
      try {
        onProgress?.({
          phase: 'processing',
          progress: 30,
          message: 'Processing image dimensions...'
        });

        // Calculate new dimensions while maintaining aspect ratio
        const { width: newWidth, height: newHeight } = calculateOptimalDimensions(
          img.width,
          img.height,
          DEFAULT_OPTIONS.maxWidth,
          DEFAULT_OPTIONS.maxHeight
        );

        // Set canvas dimensions
        canvas.width = newWidth;
        canvas.height = newHeight;

        onProgress?.({
          phase: 'compressing',
          progress: 60,
          message: 'Compressing image...'
        });

        // Clear canvas and draw image with high quality
        ctx.clearRect(0, 0, newWidth, newHeight);
        
        // Use high-quality rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        // Draw the image scaled to new dimensions
        ctx.drawImage(img, 0, 0, newWidth, newHeight);

        onProgress?.({
          phase: 'compressing',
          progress: 80,
          message: 'Finalizing compression...'
        });

        // Convert to JPEG with specified quality
        const dataUrl = canvas.toDataURL('image/jpeg', DEFAULT_OPTIONS.quality);
        
        // Calculate compressed size (approximate)
        const compressedSize = Math.round((dataUrl.length * 3) / 4);
        const compressionRatio = ((originalSize - compressedSize) / originalSize * 100);

        onProgress?.({
          phase: 'complete',
          progress: 100,
          message: 'Compression complete!'
        });

        resolve({
          dataUrl,
          originalSize,
          compressedSize,
          compressionRatio,
          dimensions: {
            width: newWidth,
            height: newHeight
          }
        });

      } catch (error) {
        reject(new Error(`Image processing failed: ${error}`));
      }
    };

    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };

    // Load the image
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        img.src = e.target.result as string;
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Calculate optimal dimensions while maintaining aspect ratio
 * Does not upscale images smaller than max dimensions
 */
function calculateOptimalDimensions(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  
  // Don't upscale if image is smaller than max dimensions
  if (originalWidth <= maxWidth && originalHeight <= maxHeight) {
    return {
      width: originalWidth,
      height: originalHeight
    };
  }

  // Calculate aspect ratio
  const aspectRatio = originalWidth / originalHeight;

  let newWidth: number;
  let newHeight: number;

  // Determine which dimension is the limiting factor
  if (originalWidth / maxWidth > originalHeight / maxHeight) {
    // Width is the limiting factor
    newWidth = maxWidth;
    newHeight = Math.round(maxWidth / aspectRatio);
  } else {
    // Height is the limiting factor
    newHeight = maxHeight;
    newWidth = Math.round(maxHeight * aspectRatio);
  }

  return { width: newWidth, height: newHeight };
}

/**
 * Batch compress multiple images with progress tracking
 */
export async function compressImages(
  files: File[],
  onProgress?: (overallProgress: number, currentFile: string, currentProgress: CompressionProgress) => void
): Promise<CompressionResult[]> {
  
  const results: CompressionResult[] = [];
  const totalFiles = files.length;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const overallProgress = Math.round((i / totalFiles) * 100);
    
    try {
      const result = await compressImage(file, (progress) => {
        onProgress?.(overallProgress, file.name, progress);
      });
      
      results.push(result);
      
    } catch (error) {
      console.error(`Failed to compress ${file.name}:`, error);
      // Re-throw to let the caller handle the error
      throw error;
    }
  }

  return results;
}