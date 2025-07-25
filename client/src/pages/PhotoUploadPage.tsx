import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Camera, X, Plus } from "lucide-react";
import { useLocation } from 'wouter';
import { trackEvent } from '../lib/analytics';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { compressImages, CompressionResult, CompressionProgress as CompressionProgressType } from '../lib/imageCompression';
import { CompressionProgress } from '@/components/CompressionProgress';

export const PhotoUploadPage: React.FC = () => {
  const [, setLocation] = useLocation();
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [comments, setComments] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState<boolean>(false);
  const [compressionProgress, setCompressionProgress] = useState({
    isVisible: false,
    overallProgress: 0,
    currentFile: '',
    currentPhase: '',
    currentProgress: 0,
    totalFiles: 0,
    processedFiles: 0
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());
  const { t } = useLanguage();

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

  const processImageFiles = async (files: File[]) => {
    setIsProcessingPhoto(true);
    setCompressionProgress({
      isVisible: true,
      overallProgress: 0,
      currentFile: '',
      currentPhase: '',
      currentProgress: 0,
      totalFiles: files.length,
      processedFiles: 0
    });

    try {
      const results = await compressImages(files, (overallProgress, currentFile, currentProgress) => {
        setCompressionProgress(prev => ({
          ...prev,
          overallProgress,
          currentFile,
          currentPhase: currentProgress.message,
          currentProgress: currentProgress.progress,
          processedFiles: Math.floor((overallProgress / 100) * files.length)
        }));
      });

      // Add compressed images to the uploaded photos
      const compressedDataUrls = results.map(result => result.dataUrl);
      setUploadedPhotos(prev => [...prev, ...compressedDataUrls]);

      // Log compression statistics
      const totalOriginal = results.reduce((sum, r) => sum + r.originalSize, 0);
      const totalCompressed = results.reduce((sum, r) => sum + r.compressedSize, 0);
      const avgCompression = ((totalOriginal - totalCompressed) / totalOriginal * 100).toFixed(1);
      
      console.log(`Successfully compressed ${files.length} photos:`);
      console.log(`Total size: ${(totalOriginal/1024/1024).toFixed(1)}MB → ${(totalCompressed/1024/1024).toFixed(1)}MB (${avgCompression}% saved)`);

      trackEvent('interaction', 'photo_upload', 'photos_compressed', files.length);

    } catch (error) {
      console.error('Error during image compression:', error);
      alert(error instanceof Error ? error.message : 'Failed to process images. Please try again.');
    } finally {
      setIsProcessingPhoto(false);
      setCompressionProgress(prev => ({ ...prev, isVisible: false }));
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) {
      console.log('No gallery files selected');
      return;
    }

    console.log('Gallery files selected:', files.length);
    
    try {
      const fileArray = Array.from(files);
      await processImageFiles(fileArray);
      console.log(`Successfully processed ${fileArray.length} gallery photos`);
      trackEvent('interaction', 'photo_upload', 'gallery_photos_uploaded');
    } catch (error) {
      console.error('Error processing gallery files:', error);
    } finally {
      // Clear the input value to allow selecting the same files again
      event.target.value = '';
    }
  };

  const handleCameraCapture = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Camera capture triggered');
    const files = event.target.files;
    
    if (!files || files.length === 0) {
      console.log('No files captured from camera');
      return;
    }
    
    console.log('Camera files captured:', files.length);
    
    try {
      const fileArray = Array.from(files);
      await processImageFiles(fileArray);
      console.log(`Successfully processed ${fileArray.length} camera photos`);
      trackEvent('interaction', 'photo_upload', 'camera_photos_captured');
    } catch (error) {
      console.error('Error processing camera files:', error);
    } finally {
      // Clear the input value to allow taking another photo
      setTimeout(() => {
        event.target.value = '';
      }, 100);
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
              <div 
                onClick={() => {
                  if (isProcessingPhoto) {
                    alert('Please wait for the current photo to finish processing.');
                    return;
                  }
                  console.log('Camera button clicked');
                  cameraInputRef.current?.click();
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
              ? `Compressing ${compressionProgress.processedFiles}/${compressionProgress.totalFiles} photos...`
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
        />

        {/* Compression Progress Modal */}
        <CompressionProgress
          isVisible={compressionProgress.isVisible}
          overallProgress={compressionProgress.overallProgress}
          currentFile={compressionProgress.currentFile}
          currentPhase={compressionProgress.currentPhase}
          currentProgress={compressionProgress.currentProgress}
          totalFiles={compressionProgress.totalFiles}
          processedFiles={compressionProgress.processedFiles}
        />
      </div>
    </div>
  );
};