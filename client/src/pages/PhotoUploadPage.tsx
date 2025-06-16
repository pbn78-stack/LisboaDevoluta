import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { ArrowLeft, Camera, Plus } from "lucide-react";
import { useNavigate } from 'react-router-dom';

export const PhotoUploadPage: React.FC = () => {
  const navigate = useNavigate();
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [comments, setComments] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleSubmit = () => {
    console.log('Photos uploaded:', uploadedPhotos);
    console.log('Comments:', comments);
    // Here you would typically upload the photos and comments to your backend
    navigate('/');
  };

  return (
    <div className="bg-amber-50 h-screen flex flex-col">
      <div className="bg-amber-50 w-full max-w-[390px] mx-auto h-full flex flex-col">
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
            Add Photo
          </h1>
          <div className="w-10" /> {/* Spacer for centering */}
        </header>

        {/* Content */}
        <div className="flex-1 p-4 flex flex-col gap-6">
          {/* Photos Section */}
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-['Work_Sans',Helvetica] font-semibold text-black text-sm mb-3">
              Photos
            </h3>

            {uploadedPhotos.length > 0 ? (
              <div className="grid grid-cols-3 gap-2 mb-4">
                {uploadedPhotos.map((photo, index) => (
                  <div key={index} className="relative">
                    <img
                      src={photo}
                      alt={`Uploaded photo ${index + 1}`}
                      className="w-full h-20 object-cover rounded-lg border border-gray-200"
                    />
                  </div>
                ))}
              </div>
            ) : null}

            {/* Add photo button */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors"
            >
              <Camera className="h-8 w-8 text-gray-400 mb-2" />
              <span className="font-['Work_Sans',Helvetica] text-gray-500 text-sm text-center">
                Tap to add photos
              </span>
              <span className="font-['Work_Sans',Helvetica] text-gray-400 text-xs text-center mt-1">
                Multiple photos can be selected
              </span>
            </div>
          </div>

          {/* Comments Section */}
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-['Work_Sans',Helvetica] font-semibold text-black text-sm mb-3">
              Comments
            </h3>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Add any additional information about the ruin..."
              className="w-full h-24 p-3 border border-gray-200 rounded-lg resize-none font-['Work_Sans',Helvetica] text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-gray-400"
            />
          </div>
        </div>

        {/* Submit button - fixed at bottom */}
        <div className="p-4">
          <Button
            onClick={handleSubmit}
            className="w-full h-16 bg-[#ffbc12] hover:bg-[#e6a610] text-black rounded-lg border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a] font-['Work_Sans',Helvetica] font-bold text-lg"
          >
            SUBMIT RUIN
          </Button>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>
    </div>
  );
};