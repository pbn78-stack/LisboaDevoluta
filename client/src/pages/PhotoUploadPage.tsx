
import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { ArrowLeft, Camera, Image, X } from "lucide-react";
import { useNavigate } from 'react-router-dom';

export const PhotoUploadPage: React.FC = () => {
  const navigate = useNavigate();
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            setUploadedPhotos(prev => [...prev, e.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setUploadedPhotos(prev => [...prev, e.target!.result as string]);
        }
      };
      reader.readAsDataURL(files[0]);
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    console.log('Photos uploaded:', uploadedPhotos);
    // Here you would typically upload the photos to your backend
    navigate('/');
  };

  return (
    <div className="bg-amber-50 min-h-screen flex flex-col">
      <div className="bg-amber-50 w-full max-w-[390px] mx-auto relative min-h-screen flex flex-col">
        {/* Header */}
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
            ADD PHOTOS
          </h1>
          <div className="w-10" /> {/* Spacer for centering */}
        </header>

        {/* Content */}
        <div className="flex-1 p-4 flex flex-col">
          {/* Instructions */}
          <div className="text-center mb-6">
            <p className="font-['Work_Sans',Helvetica] text-gray-700 text-sm">
              Add photos of the building to help others identify it
            </p>
          </div>

          {/* Photo upload options */}
          <div className="space-y-4 mb-6">
            {/* Camera capture button */}
            <Button
              onClick={() => cameraInputRef.current?.click()}
              className="w-full bg-white hover:bg-gray-50 text-black border-2 border-gray-300 py-6 rounded-lg flex items-center justify-center gap-3"
            >
              <Camera className="h-6 w-6" />
              <span className="font-['Work_Sans',Helvetica] font-semibold">Take Photo</span>
            </Button>

            {/* Gallery selection button */}
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-white hover:bg-gray-50 text-black border-2 border-gray-300 py-6 rounded-lg flex items-center justify-center gap-3"
            >
              <Image className="h-6 w-6" />
              <span className="font-['Work_Sans',Helvetica] font-semibold">Choose from Gallery</span>
            </Button>
          </div>

          {/* Photo preview grid */}
          {uploadedPhotos.length > 0 && (
            <div className="mb-6">
              <h3 className="font-['Work_Sans',Helvetica] font-semibold text-lg mb-3">
                Photos ({uploadedPhotos.length})
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {uploadedPhotos.map((photo, index) => (
                  <div key={index} className="relative">
                    <img
                      src={photo}
                      alt={`Uploaded photo ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                    />
                    <Button
                      onClick={() => removePhoto(index)}
                      className="absolute -top-2 -right-2 h-6 w-6 p-0 bg-red-500 hover:bg-red-600 text-white rounded-full"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit button */}
          <div className="mt-auto">
            <Button
              onClick={handleSubmit}
              disabled={uploadedPhotos.length === 0}
              className="w-full bg-[#ffbc12] hover:bg-[#e6a610] text-black px-8 py-4 rounded-lg border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a] font-['Work_Sans',Helvetica] font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              SUBMIT BUILDING ({uploadedPhotos.length} photo{uploadedPhotos.length !== 1 ? 's' : ''})
            </Button>
          </div>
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
