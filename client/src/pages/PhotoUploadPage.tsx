import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Camera, X, Plus } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

export const PhotoUploadPage: React.FC = () => {
  const navigate = useNavigate();
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [comments, setComments] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState<boolean>(false);
  const [cameraInputKey, setCameraInputKey] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());
  const processingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { t } = useLanguage();

  // Cleanup object URLs on unmount and clear processing timeout
  useEffect(() => {
    return () => {
      // Clear any pending timeouts
      if (processingTimeoutRef.current) {
        clearTimeout(processingTimeoutRef.current);
      }
      
      // Cleanup object URLs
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

  // Reset camera input after each photo to prevent conflicts
  const resetCameraInput = useCallback(() => {
    setCameraInputKey(prev => prev + 1);
    setIsProcessingPhoto(false);
    if (processingTimeoutRef.current) {
      clearTimeout(processingTimeoutRef.current);
      processingTimeoutRef.current = null;
    }
  }, []);

  const processImageFile = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        reject(new Error(`Invalid file type: ${file.type}. Please select an image file.`));
        return;
      }

      // Check file size (50MB limit)
      if (file.size > 50 * 1024 * 1024) {
        reject(new Error(`File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB. Maximum size is 50MB.`));
        return;
      }

      // Check available memory (optional feature for performance optimization)
      try {
        const nav = navigator as any;
        if (nav.deviceMemory && nav.deviceMemory < 2) {
          console.warn('Low device memory detected, processing smaller images');
        }
      } catch (e) {
        // deviceMemory not supported, continue normally
      }

      const reader = new FileReader();
      
      reader.onload = (e) => {
        if (e.target?.result) {
          const dataUrl = e.target.result as string;
          console.log(`Image processed successfully: ${file.name}, Size: ${(file.size / 1024).toFixed(1)}KB`);
          resolve(dataUrl);
        } else {
          reject(new Error('Failed to read file result'));
        }
      };
      
      reader.onerror = () => {
        reject(new Error(`Failed to read file: ${file.name}`));
      };
      
      reader.onabort = () => {
        reject(new Error(`File reading was aborted: ${file.name}`));
      };
      
      // Start reading the file
      try {
        reader.readAsDataURL(file);
      } catch (error) {
        reject(new Error(`Error starting file read: ${error}`));
      }
    });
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
    console.log('Camera capture triggered');
    const input = event.target;
    const files = input.files;
    
    if (!files || files.length === 0) {
      console.log('No files captured from camera');
      resetCameraInput();
      return;
    }
    
    // Immediately clear the input and copy files to prevent conflicts
    const fileArray = Array.from(files);
    input.value = '';
    
    // Set processing timeout to prevent indefinite loading
    processingTimeoutRef.current = setTimeout(() => {
      console.warn('Photo processing timeout - resetting state');
      resetCameraInput();
      alert('Photo processing took too long. Please try again.');
    }, 30000); // 30 second timeout
    
    setIsProcessingPhoto(true);
    console.log('Camera files captured:', fileArray.length);
    
    try {
      const processedPhotos: string[] = [];

      // Process camera files sequentially with enhanced error handling
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        console.log(`Processing camera file ${i + 1}:`, {
          name: file.name,
          size: `${(file.size / 1024).toFixed(1)}KB`,
          type: file.type
        });
        
        try {
          const dataUrl = await processImageFile(file);
          processedPhotos.push(dataUrl);
          console.log(`Camera photo ${i + 1} processed successfully`);
        } catch (error) {
          console.error(`Error processing camera file ${i + 1}:`, error);
          const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
          console.error('Full error details:', errorMessage);
          
          // Only show alert for single photo failures
          if (fileArray.length === 1) {
            alert(`Failed to process camera photo: ${errorMessage}`);
          }
          continue;
        }
      }

      // Update state with successfully processed photos
      if (processedPhotos.length > 0) {
        setUploadedPhotos(prev => {
          const newPhotos = [...prev, ...processedPhotos];
          console.log(`Total photos after camera capture: ${newPhotos.length} (added ${processedPhotos.length})`);
          return newPhotos;
        });
        
        console.log(`${processedPhotos.length} camera photo${processedPhotos.length === 1 ? '' : 's'} saved successfully`);
      } else {
        console.warn('No photos were successfully processed from camera');
        alert('Failed to process camera photos. Please try again.');
      }
    } catch (error) {
      console.error('Unexpected error in camera capture:', error);
      alert('An unexpected error occurred. Please try taking the photo again.');
    } finally {
      // Clear timeout and reset state
      if (processingTimeoutRef.current) {
        clearTimeout(processingTimeoutRef.current);
        processingTimeoutRef.current = null;
      }
      
      // Reset camera input to ensure fresh state for next photo
      setTimeout(() => {
        resetCameraInput();
      }, 100);
      
      console.log('Camera capture process completed');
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

        navigate('/?submission=success');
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
            onClick={() => navigate("/mark-location")}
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
              <div 
                onClick={async () => {
                  if (isProcessingPhoto) {
                    alert('Please wait for the current photo to finish processing.');
                    return;
                  }
                  
                  try {
                    console.log('📷 Camera button clicked');
                    
                    // Ensure the input is clean before triggering
                    if (cameraInputRef.current) {
                      cameraInputRef.current.value = '';
                      
                      // Small delay to ensure state is clean
                      await new Promise(resolve => setTimeout(resolve, 50));
                      
                      console.log('📷 Triggering camera input');
                      cameraInputRef.current.click();
                    } else {
                      console.error('❌ Camera input ref not available');
                      alert('Camera not available. Please try again.');
                    }
                  } catch (error) {
                    console.error('❌ Error triggering camera:', error);
                    alert('Failed to open camera. Please try again.');
                  }
                }}
                className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                  isProcessingPhoto 
                    ? 'border-gray-200 cursor-not-allowed opacity-50' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Camera className={`h-8 w-8 mb-2 ${isProcessingPhoto ? 'text-gray-300' : 'text-gray-400'}`} />
                <span className={`font-['Work_Sans',Helvetica] text-sm text-center ${
                  isProcessingPhoto ? 'text-gray-300' : 'text-gray-500'
                }`}>
                  {isProcessingPhoto ? 'Processing...' : t('photo.take')}
                </span>
              </div>

              {/* Add photo from gallery option */}
              <div 
                onClick={() => {
                  if (isProcessingPhoto) {
                    alert('Please wait for the current photo to finish processing.');
                    return;
                  }
                  fileInputRef.current?.click();
                }}
                className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                  isProcessingPhoto 
                    ? 'border-gray-200 cursor-not-allowed opacity-50' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Plus className={`h-8 w-8 mb-2 ${isProcessingPhoto ? 'text-gray-300' : 'text-gray-400'}`} />
                <span className={`font-['Work_Sans',Helvetica] text-sm text-center ${
                  isProcessingPhoto ? 'text-gray-300' : 'text-gray-500'
                }`}>
                  {isProcessingPhoto ? 'Processing...' : t('photo.gallery')}
                </span>
              </div>
            </div>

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

        {/* Submit button - fixed at bottom */}
        <div className="p-4">
          <Button
            onClick={handleSubmit}
            disabled={uploadedPhotos.length === 0 || isUploading || isProcessingPhoto}
            className={`w-full h-16 rounded-lg border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a] font-['Work_Sans',Helvetica] font-bold text-lg ${
              uploadedPhotos.length === 0 || isUploading || isProcessingPhoto
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed hover:bg-gray-300' 
                : 'bg-[#ffbc12] hover:bg-[#e6a610] text-black'
            }`}
          >
            {isProcessingPhoto 
              ? 'Processing photos...' 
              : isUploading 
                ? t('photo.uploading') 
                : uploadedPhotos.length === 0 
                  ? t('photo.upload.required') 
                  : t('photo.submit')
            }
          </Button>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileUpload}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleCameraCapture}
          disabled={isProcessingPhoto}
          className="hidden"
          key={`camera-${cameraInputKey}`}
        />
      </div>
    </div>
  );
};