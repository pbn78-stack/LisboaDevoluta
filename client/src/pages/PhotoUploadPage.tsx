import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Camera, X, Plus } from "lucide-react";
import { useLocation } from 'wouter';
import { trackEvent } from '../lib/analytics';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { compressImage, compressImages, formatFileSize } from '../lib/imageCompression';

export const PhotoUploadPage: React.FC = () => {
  const [, setLocation] = useLocation();
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [comments, setComments] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState<boolean>(false);
  const [compressionProgress, setCompressionProgress] = useState<number>(0);
  const [currentProcessingFile, setCurrentProcessingFile] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());
  const { t } = useLanguage();

  // Detect if we're on mobile for better camera handling
  const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  
  // Track if this is the first photo capture to handle memory more carefully
  const isFirstCaptureRef = useRef(true);

  // Function to trigger camera with enhanced mobile support
  const triggerCameraCapture = () => {
    const input = cameraInputRef.current;
    if (!input) return;
    
    console.log('Triggering camera capture - Mobile:', isMobile);
    
    if (isMobile) {
      // Mobile-specific approach to ensure reliable first capture
      input.value = '';
      input.click();
    } else {
      // Desktop approach
      input.click();
    }
  };

  // Force garbage collection if available (for first capture memory management)
  // EMERGENCY: Ultra-minimal first capture processing - bypass all heavy operations
  const emergencyFirstCaptureProcess = async (file: File): Promise<string> => {
    console.log('🚨 EMERGENCY FIRST CAPTURE - Minimal processing only');
    
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      if (!ctx) {
        reject(new Error('Canvas not supported'));
        return;
      }
      
      // Set very aggressive timeout for first capture
      const timeout = setTimeout(() => {
        reject(new Error('First capture timeout'));
      }, 3000); // 3 second timeout
      
      img.onload = () => {
        try {
          clearTimeout(timeout);
          
          // Balanced size for first capture - good quality but memory safe
          const maxDimension = 800; // Increased from 300 for better quality
          const scale = Math.min(maxDimension / img.width, maxDimension / img.height);
          const newWidth = Math.max(200, Math.floor(img.width * scale));
          const newHeight = Math.max(200, Math.floor(img.height * scale));
          
          canvas.width = newWidth;
          canvas.height = newHeight;
          
          console.log(`First capture resize: ${img.width}x${img.height} → ${newWidth}x${newHeight}`);
          
          // Draw with good quality
          ctx.drawImage(img, 0, 0, newWidth, newHeight);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.75); // Higher quality
          
          // Immediate cleanup
          canvas.width = canvas.height = 1;
          URL.revokeObjectURL(img.src);
          
          console.log('✅ Emergency first capture success');
          resolve(dataUrl);
        } catch (err) {
          clearTimeout(timeout);
          console.error('Emergency capture failed:', err);
          reject(new Error('Emergency capture failed'));
        }
      };
      
      img.onerror = () => {
        clearTimeout(timeout);
        reject(new Error('Image load failed'));
      };
      
      // Use object URL - most memory efficient approach
      img.src = URL.createObjectURL(file);
    });
  };

  const forceGarbageCollection = () => {
    if (typeof window !== 'undefined') {
      try {
        const w = window as any;
        if (w.gc) {
          w.gc();
          console.log('Forced garbage collection');
        }
      } catch (e) {
        console.log('Garbage collection not available');
      }
    }
  };

  // Cleanup object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach(url => {
        try {
          URL.revokeObjectURL(url);
        } catch (error) {
          console.warn('Failed to revoke object URL:', error);
        }
      });
      objectUrlsRef.current.clear();
    };
  }, []);

  const processImageFile = async (file: File, isFirstCapture: boolean = false): Promise<string> => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      throw new Error(`Invalid file type: ${file.type}. Please select an image file.`);
    }

    // Check file size (50MB limit)
    if (file.size > 50 * 1024 * 1024) {
      throw new Error(`File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB. Maximum size is 50MB.`);
    }

    // Advanced file size-based processing strategy
    let useConservativeSettings = false;
    let useUltraConservativeSettings = false;
    
    if (file.size > 10 * 1024 * 1024) { // >10MB
      console.warn('Large file detected (>10MB), using ultra-conservative compression');
      useUltraConservativeSettings = true;
    } else if (file.size > 5 * 1024 * 1024) { // 5-10MB
      console.warn('Medium file detected (5-10MB), using conservative compression');
      useConservativeSettings = true;
    }

    // Check available memory
    try {
      const nav = navigator as any;
      if (nav.deviceMemory && nav.deviceMemory < 2) {
        console.warn('Low device memory detected, using higher compression');
        useConservativeSettings = true;
      }
    } catch (e) {
      // deviceMemory not supported, continue normally
    }

    // Note: First capture now handled by separate emergency function
    // This function only handles subsequent photos

    setCurrentProcessingFile(file.name);
    setCompressionProgress(0);

    // Force garbage collection before compression starts
    forceGarbageCollection();

    try {
      // Determine compression settings based on file size and capture type
      let compressionOptions = {};
      
      if (useUltraConservativeSettings) {
        compressionOptions = {
          quality: 0.75, // Improved quality for huge files
          maxWidth: 1200, // Larger dimensions for better viewing
          maxHeight: 800,
          format: 'jpeg' as const
        };
      } else if (useConservativeSettings) {
        compressionOptions = {
          quality: 0.8, // Higher quality
          maxWidth: 1600, // Larger dimensions
          maxHeight: 1200,
          format: 'jpeg' as const
        };
      } else {
        // Default settings for regular photos
        compressionOptions = {
          quality: 0.85, // Higher quality
          maxWidth: 1920,
          maxHeight: 1440, // Increased height
          format: 'jpeg' as const
        };
      }

      console.log(`Starting compression with settings:`, compressionOptions);

      // Create timeout promise for compression
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error('Compression timeout after 30 seconds'));
        }, 30000);
      });

      // Race compression against timeout
      const compressionPromise = compressImage(file, compressionOptions, (progress) => {
        // Throttle progress updates to prevent memory buildup
        if (progress % 10 === 0 || progress === 100) {
          setCompressionProgress(progress);
        }
      });

      const result = await Promise.race([compressionPromise, timeoutPromise]);

      console.log(
        `Image compressed successfully: ${file.name}`,
        `Original: ${formatFileSize(result.originalSize)}`,
        `Compressed: ${formatFileSize(result.compressedSize)}`,
        `Reduction: ${result.compressionRatio.toFixed(1)}%`,
        `First capture: ${isFirstCapture}`,
        `Conservative: ${useConservativeSettings}`,
        `Ultra-conservative: ${useUltraConservativeSettings}`
      );

      return result.dataUrl;

    } catch (error) {
      console.error('Compression failed, attempting retry with lower settings:', error);
      
      // Retry mechanism: If first attempt fails, retry with ultra-conservative settings
      if (!useUltraConservativeSettings) {
        console.log('Retrying compression with ultra-conservative settings...');
        
        try {
          const retryOptions = {
            quality: 0.7, // Better quality for retry
            maxWidth: 1000, // Larger dimensions for retry
            maxHeight: 750,
            format: 'jpeg' as const
          };
          
          const retryResult = await compressImage(file, retryOptions, (progress) => {
            setCompressionProgress(progress);
          });
          
          console.log('Retry compression successful');
          return retryResult.dataUrl;
          
        } catch (retryError) {
          console.error('Retry compression also failed:', retryError);
          throw new Error('Image compression failed. Please try a smaller image or use gallery upload.');
        }
      }
      
      throw error;
    } finally {
      setCompressionProgress(0);
      setCurrentProcessingFile('');
      
      // Force cleanup after compression
      setTimeout(() => {
        forceGarbageCollection();
      }, 500);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) {
      console.log('No gallery files selected');
      return;
    }

    setIsProcessingPhoto(true);
    console.log('Gallery files selected:', files.length);

    try {
      const fileArray = Array.from(files);
      const processedPhotos: string[] = [];

      // Process files sequentially to avoid memory issues
      for (const file of fileArray) {
        try {
          const dataUrl = await processImageFile(file);
          processedPhotos.push(dataUrl);
        } catch (error) {
          console.error('Error processing gallery file:', error);
          alert(error instanceof Error ? error.message : 'Failed to process image. Please try again.');
        }
      }

      if (processedPhotos.length > 0) {
        setUploadedPhotos(prev => [...prev, ...processedPhotos]);
        console.log(`Successfully processed ${processedPhotos.length} gallery photos`);
      }
    } catch (error) {
      console.error('Unexpected error in file upload:', error);
      alert('Failed to process images. Please try again.');
    } finally {
      setIsProcessingPhoto(false);
      // Clear the input value to allow selecting the same files again
      event.target.value = '';
    }
  };

  const handleCameraCapture = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('🔄 Camera capture triggered', event.target.files?.length || 0, 'files');
    const files = event.target.files;
    
    if (!files || files.length === 0) {
      console.log('❌ No files captured from camera');
      return;
    }
    
    // Prevent concurrent processing
    if (isProcessingPhoto) {
      console.log('⏳ Processing already in progress, ignoring new capture');
      return;
    }
    
    // Make a copy of files for processing before clearing input
    const filesCopy = Array.from(files);
    console.log('📸 Camera files captured:', filesCopy.length);
    
    // Clear input value IMMEDIATELY to allow taking another photo
    try {
      event.target.value = '';
      console.log('✅ Input value cleared immediately after capture');
    } catch (clearError) {
      console.warn('Failed to clear input value:', clearError);
    }
    
    // Basic file validation
    for (const file of filesCopy) {
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        alert(`File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB. Maximum size is 50MB.`);
        return;
      }
      if (file.size === 0) {
        alert('Invalid file captured. Please try again.');
        return;
      }
    }
    
    // Check if this is the first capture - CRITICAL for memory management
    const isFirstCapture = isFirstCaptureRef.current;
    if (isFirstCapture) {
      console.log('🚨 FIRST CAMERA CAPTURE - Applying special memory-safe processing');
      isFirstCaptureRef.current = false;
      
      // Force garbage collection before first capture
      forceGarbageCollection();
      
      // Add small delay to ensure memory is cleared
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    setIsProcessingPhoto(true);

    try {
      const processedPhotos: string[] = [];

      // Process files sequentially to avoid memory issues
      for (let i = 0; i < filesCopy.length; i++) {
        const file = filesCopy[i];
        try {
          console.log(`Processing camera file ${i + 1}/${filesCopy.length}: ${file.name}`);
          
          // CRITICAL: Use different processing for first capture vs subsequent photos
          let dataUrl: string;
          
          if (isFirstCapture && i === 0) {
            console.log('🚨 FIRST PHOTO - Using emergency lightweight processing');
            dataUrl = await emergencyFirstCaptureProcess(file);
          } else {
            console.log('📸 Regular photo processing');
            dataUrl = await processImageFile(file, false);
          }
          processedPhotos.push(dataUrl);
          
          console.log(`Camera photo ${i + 1} processed successfully`);
          trackEvent('interaction', 'photo_upload', 'camera_photo_captured');
          
          // Small delay between photos to prevent memory buildup
          if (i < filesCopy.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 100));
          }
          
        } catch (error) {
          console.error(`Error processing camera file ${i + 1}:`, error);
          
          // Provide specific error messages but don't break the flow
          console.warn(`Error processing camera file ${i + 1}, but continuing:`, error);
          
          // Only show alert for the first error to avoid spam
          if (processedPhotos.length === 0 && i === 0) {
            if (error instanceof Error) {
              if (error.message.includes('timeout')) {
                console.error('Photo processing timed out - continuing with next photo');
              } else if (error.message.includes('memory')) {
                console.error('Memory issue during photo processing - continuing');
              } else {
                console.error(`Photo processing error: ${error.message} - continuing`);
              }
            }
          }
          
          // Continue processing other photos instead of stopping completely
          console.log('Continuing with next photo after error');
        }
      }

      if (processedPhotos.length > 0) {
        setUploadedPhotos(prev => [...prev, ...processedPhotos]);
        console.log(`Successfully processed ${processedPhotos.length} camera photos`);
        
        // Track success for analytics
        trackEvent('interaction', 'photo_upload', isFirstCapture ? 'first_capture_success' : 'subsequent_capture_success');
      } else {
        console.log('No photos were successfully processed from camera');
        trackEvent('interaction', 'photo_upload', 'camera_capture_failed');
        
        // Reset first capture flag if no photos were processed
        if (isFirstCapture) {
          console.log('Resetting first capture flag due to processing failure');
          isFirstCaptureRef.current = true;
        }
      }
    } catch (error) {
      console.error('Unexpected error in camera capture:', error);
      
      // Enhanced error reporting
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Full error details:', {
        message: errorMessage,
        isFirstCapture,
        fileCount: filesCopy.length,
        fileSizes: filesCopy.map(f => f.size),
        userAgent: navigator.userAgent,
        deviceMemory: (navigator as any).deviceMemory || 'unknown'
      });
      
      console.error('Unexpected error in camera capture - not showing alert to prevent disruption');
      trackEvent('interaction', 'photo_upload', 'camera_capture_error');
      
      // Reset first capture flag on unexpected error
      if (isFirstCapture) {
        console.log('Resetting first capture flag due to unexpected error');
        isFirstCaptureRef.current = true;
      }
      
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos(prev => {
      const newPhotos = [...prev];
      const removedPhoto = newPhotos.splice(index, 1)[0];
      
      // Clean up object URL if it's a blob URL to prevent memory leaks
      if (removedPhoto && removedPhoto.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(removedPhoto);
          objectUrlsRef.current.delete(removedPhoto);
        } catch (error) {
          console.warn('Failed to revoke object URL:', error);
        }
      }
      
      return newPhotos;
    });
  };

  const handleSubmit = async () => {
    // Validate that at least one photo is uploaded
    if (uploadedPhotos.length === 0) {
      alert('Please upload at least one photo before submitting.');
      return;
    }

    // Prevent submission while processing photos
    if (isProcessingPhoto) {
      alert('Please wait for photos to finish processing before submitting.');
      return;
    }

    // Set loading state
    setIsUploading(true);

    try {
      console.log('Photos uploaded:', uploadedPhotos.length);
      console.log('Comments:', comments);

      // Get location data from localStorage (set by MarkLocationPage)
      const locationData = localStorage.getItem('selectedLocation');
      const selectedLocation = locationData ? JSON.parse(locationData) : null;

      if (!selectedLocation) {
        alert('Location data missing. Please go back and select a location.');
        setIsUploading(false);
        return;
      }

      // Get address from localStorage if available
      const addressData = localStorage.getItem('selectedAddress') || 'Address not provided';

      const buildingData = {
        address: addressData,
        coordinates: selectedLocation,
        photos: uploadedPhotos,
        comments: comments || undefined,
      };

      console.log('Submitting building data with', uploadedPhotos.length, 'photos');

      const response = await fetch('/api/buildings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(buildingData),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Building submitted successfully:', result);

        // Clean up object URLs before navigation
        uploadedPhotos.forEach(photo => {
          if (photo.startsWith('blob:')) {
            try {
              URL.revokeObjectURL(photo);
            } catch (error) {
              console.warn('Failed to revoke object URL during cleanup:', error);
            }
          }
        });
        objectUrlsRef.current.clear();

        // Clear localStorage
        localStorage.removeItem('selectedLocation');
        localStorage.removeItem('selectedAddress');

        trackEvent('form_submission', 'photo_upload', 'building_submitted');
        
        // Show success message and navigate back to home
        setLocation('/?submission=success');
      } else {
        const errorData = await response.text();
        console.error('Failed to submit building:', errorData);
        alert('Failed to submit building. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting building:', error);
      alert('An error occurred while submitting the building.');
    } finally {
      // Reset loading state
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-amber-50 h-screen flex flex-col">
      <div className="bg-amber-50 w-full max-w-[390px] mx-auto h-full flex flex-col">
        {/* Header with title */}
        <header className="flex items-center justify-between p-4 pt-9 bg-amber-50 z-10">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              trackEvent('navigation', 'photo_upload', 'back_to_location');
              setLocation("/mark-location");
            }}
            className="p-2"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="font-['Work_Sans',Helvetica] font-bold text-xl text-black">
            {t('photo.title')}
          </h1>
          <LanguageSwitcher />
        </header>

        {/* Content */}
        <div className="flex-1 p-4 flex flex-col gap-6">
          {/* Photos Section */}
          <div className="bg-white rounded-lg p-6">
            <h3 className="font-['Work_Sans',Helvetica] font-semibold text-black text-lg mb-4">
              {t('photo.photos')}
            </h3>

            {/* Photo options - side by side */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {/* Take a photo option */}
              <label 
                htmlFor="cameraInput"
                className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors touch-manipulation ${
                  isProcessingPhoto 
                    ? 'border-gray-200 cursor-not-allowed opacity-50' 
                    : 'border-gray-300 hover:border-gray-400 active:border-gray-500'
                }`}
                onClick={(e) => {
                  if (isProcessingPhoto) {
                    e.preventDefault();
                    alert('Please wait for the current photo to finish processing.');
                    return;
                  }
                  console.log('Camera label clicked - Mobile:', isMobile);
                  // Let the native label behavior handle the file input trigger
                  
                  // Add some debugging for mobile
                  if (isMobile) {
                    const input = cameraInputRef.current;
                    console.log('Camera input ref exists:', !!input);
                    console.log('Camera input disabled:', input?.disabled);
                    console.log('Camera input value before click:', input?.value);
                  }
                }}
              >
                <Camera className={`h-8 w-8 mb-2 ${isProcessingPhoto ? 'text-gray-300' : 'text-gray-400'}`} />
                <span className={`font-['Work_Sans',Helvetica] text-sm text-center ${
                  isProcessingPhoto ? 'text-gray-300' : 'text-gray-500'
                }`}>
                  {isProcessingPhoto 
                    ? (compressionProgress > 0 
                      ? `Compressing... ${Math.round(compressionProgress)}%` 
                      : 'Processing...'
                    ) 
                    : t('photo.take')
                  }
                </span>
              </label>

              {/* Add photo from gallery option */}
              <label 
                htmlFor="galleryInput"
                className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors touch-manipulation ${
                  isProcessingPhoto 
                    ? 'border-gray-200 cursor-not-allowed opacity-50' 
                    : 'border-gray-300 hover:border-gray-400 active:border-gray-500'
                }`}
                onClick={(e) => {
                  if (isProcessingPhoto) {
                    e.preventDefault();
                    alert('Please wait for the current photo to finish processing.');
                    return;
                  }
                  console.log('Gallery label clicked');
                }}
              >
                <Plus className={`h-8 w-8 mb-2 ${isProcessingPhoto ? 'text-gray-300' : 'text-gray-400'}`} />
                <span className={`font-['Work_Sans',Helvetica] text-sm text-center ${
                  isProcessingPhoto ? 'text-gray-300' : 'text-gray-500'
                }`}>
                  {isProcessingPhoto 
                    ? (compressionProgress > 0 
                      ? `Compressing... ${Math.round(compressionProgress)}%` 
                      : 'Processing...'
                    ) 
                    : t('photo.gallery')
                  }
                </span>
              </label>
            </div>

            {/* Compression progress bar */}
            {isProcessingPhoto && compressionProgress > 0 && (
              <div className="mb-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">
                    {currentProcessingFile ? `Compressing ${currentProcessingFile}` : 'Compressing...'}
                  </span>
                  <span className="text-sm text-gray-500">{Math.round(compressionProgress)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${compressionProgress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Display uploaded photos with delete option */}
            {uploadedPhotos.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {uploadedPhotos.map((photo, index) => (
                  <div key={index} className="relative">
                    <img
                      src={photo}
                      alt={`Uploaded photo ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg border border-gray-200"
                    />
                    <Button
                      onClick={() => removePhoto(index)}
                      className="absolute -top-2 -right-2 h-6 w-6 p-0 bg-red-500 hover:bg-red-600 text-white rounded-full"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* Comments Section */}
          <div className="bg-white rounded-lg p-6">
            <h3 className="font-['Work_Sans',Helvetica] font-semibold text-black text-lg mb-4">
              {t('photo.comments')}
            </h3>
            <textarea
              value={comments}
              onChange={(e) => {
                setComments(e.target.value);
                // Auto-resize textarea
                const textarea = e.target as HTMLTextAreaElement;
                textarea.style.height = 'auto';
                textarea.style.height = `${Math.min(textarea.scrollHeight, window.innerHeight - 300)}px`;
              }}
              placeholder={t('photo.comments.placeholder')}
              className="w-full min-h-[100px] max-h-[calc(100vh-300px)] p-4 border border-gray-200 rounded-lg resize-none font-['Work_Sans',Helvetica] text-base text-gray-700 placeholder-gray-400 focus:outline-none focus:border-gray-400 overflow-y-auto"
              style={{ height: 'auto' }}
            />
          </div>
        </div>

        {/* Processing indicator - shown above submit button when compressing */}
        {isProcessingPhoto && (
          <div className="px-4 pb-2">
            <div className="bg-blue-100 border border-blue-300 rounded-lg p-3">
              <div className="text-sm text-blue-800 font-medium">
                {compressionProgress > 0 
                  ? `Compressing photos... ${Math.round(compressionProgress)}%`
                  : currentProcessingFile 
                    ? `Processing ${currentProcessingFile}...`
                    : 'Processing photos...'
                }
              </div>
              {compressionProgress > 0 && (
                <div className="mt-2 bg-blue-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${compressionProgress}%` }}
                  ></div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Submit button - fixed at bottom */}
        <div className="p-4">
          <Button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleSubmit();
            }}
            disabled={uploadedPhotos.length === 0 || isUploading || isProcessingPhoto}
            className={`w-full h-16 rounded-lg border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a] font-['Work_Sans',Helvetica] font-bold text-lg ${
              uploadedPhotos.length === 0 || isUploading || isProcessingPhoto
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed hover:bg-gray-300' 
                : 'bg-[#ffbc12] hover:bg-[#e6a610] text-black'
            }`}
          >
            {isUploading 
              ? t('photo.uploading') 
              : uploadedPhotos.length === 0 
                ? t('photo.upload.required') 
                : t('photo.submit')
            }
          </Button>
        </div>

        {/* Hidden file inputs */}
        <input
          id="galleryInput"
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileUpload}
          className="hidden"
          style={{ position: 'absolute', left: '-9999px', opacity: 0, pointerEvents: 'none' }}
        />
        <input
          id="cameraInput"
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleCameraCapture(e);
          }}
          disabled={isProcessingPhoto}
          className="hidden"
          style={{ position: 'absolute', left: '-9999px', opacity: 0, pointerEvents: 'none' }}
          onFocus={() => console.log('Camera input focused')}
          onBlur={() => console.log('Camera input blurred')}
        />
      </div>
    </div>
  );
};