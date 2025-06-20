import React, { useState, useRef, useEffect } from 'react';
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      console.log('Gallery files selected:', files.length);
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            console.log('Gallery photo processed successfully');
            setUploadedPhotos(prev => [...prev, e.target!.result as string]);
          }
        };
        reader.onerror = (e) => {
          console.error('Error reading gallery file:', e);
        };
        reader.readAsDataURL(file);
      });
    }
    // Clear the input value to allow selecting the same file again
    event.target.value = '';
  };

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Camera capture triggered');
    const files = event.target.files;
    
    if (!files || files.length === 0) {
      console.log('No files captured from camera');
      return;
    }
    
    console.log('Camera files captured:', files.length);
    
    // Process each file
    Array.from(files).forEach((file, index) => {
      console.log(`Processing camera file ${index + 1}:`, file.name, 'Size:', file.size);
      
      // Validate file
      if (!file.type.startsWith('image/')) {
        console.error('Invalid file type:', file.type);
        return;
      }
      
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        console.error('File too large:', file.size);
        alert('Photo is too large. Please try again.');
        return;
      }
      
      const reader = new FileReader();
      
      reader.onload = (e) => {
        if (e.target?.result) {
          console.log(`Camera photo ${index + 1} processed successfully`);
          setUploadedPhotos(prev => {
            const newPhotos = [...prev, e.target!.result as string];
            console.log('Total photos after camera capture:', newPhotos.length);
            return newPhotos;
          });
        } else {
          console.error('Failed to read camera file result');
        }
      };
      
      reader.onerror = (e) => {
        console.error('Error reading camera file:', e);
        alert('Failed to process photo. Please try again.');
      };
      
      reader.onabort = () => {
        console.error('Camera file reading was aborted');
      };
      
      // Start reading the file
      try {
        reader.readAsDataURL(file);
      } catch (error) {
        console.error('Error starting file read:', error);
        alert('Failed to process photo. Please try again.');
      }
    });
    
    // Clear the input value to allow taking another photo
    setTimeout(() => {
      event.target.value = '';
    }, 100);
  };

  const handleSubmit = async () => {
    // Validate that at least one photo is uploaded
    if (uploadedPhotos.length === 0) {
      alert('Please upload at least one photo before submitting.');
      return;
    }

    // Set loading state
    setIsUploading(true);

    try {
      console.log('Photos uploaded:', uploadedPhotos);
      console.log('Comments:', comments);

      // Get location data from localStorage (set by MarkLocationPage)
      const locationData = localStorage.getItem('selectedLocation');
      const selectedLocation = locationData ? JSON.parse(locationData) : null;

      if (!selectedLocation) {
        alert('Location data missing. Please go back and select a location.');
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

      console.log('Submitting building data:', buildingData);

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
                onClick={() => {
                  console.log('Camera button clicked');
                  cameraInputRef.current?.click();
                }}
                className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors"
              >
                <Camera className="h-8 w-8 text-gray-400 mb-2" />
                <span className="font-['Work_Sans',Helvetica] text-gray-500 text-sm text-center">
                  {t('photo.take')}
                </span>
              </div>

              {/* Add photo from gallery option */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors"
              >
                <Plus className="h-8 w-8 text-gray-400 mb-2" />
                <span className="font-['Work_Sans',Helvetica] text-gray-500 text-sm text-center">
                  {t('photo.gallery')}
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
                      onClick={() => {
                        setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
                      }}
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
            disabled={uploadedPhotos.length === 0 || isUploading}
            className={`w-full h-16 rounded-lg border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a] font-['Work_Sans',Helvetica] font-bold text-lg ${
              uploadedPhotos.length === 0 || isUploading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed hover:bg-gray-300' 
                : 'bg-[#ffbc12] hover:bg-[#e6a610] text-black'
            }`}
          >
            {isUploading ? t('photo.uploading') : uploadedPhotos.length === 0 ? t('photo.upload.required') : t('photo.submit')}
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
          className="hidden"
        />
      </div>
    </div>
  );
};