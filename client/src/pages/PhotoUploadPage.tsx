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
          <div className="bg-white rounded-lg p-6 flex-1">
            <h3 className="font-['Work_Sans',Helvetica] font-semibold text-black text-sm mb-4">
              Photos
            </h3>

            {/* Take a photo button */}
            <div className="mb-4">
              <Button
                onClick={() => {
                  // Trigger camera on mobile devices
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.capture = 'environment';
                  input.onchange = (e) => {
                    const files = (e.target as HTMLInputElement).files;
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
                  input.click();
                }}
                className="w-full h-14 bg-[#ffbc12] hover:bg-[#e6a610] text-black rounded-lg border-2 border-solid border-[#18191f] font-['Work_Sans',Helvetica] font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Camera className="h-5 w-5" />
                Take a photo
              </Button>
            </div>

            {uploadedPhotos.length > 0 ? (
              <div className="grid grid-cols-3 gap-3 mb-6">
                {uploadedPhotos.map((photo, index) => (
                  <div key={index} className="relative">
                    <img
                      src={photo}
                      alt={`Uploaded photo ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg border border-gray-200"
                    />
                  </div>
                ))}
              </div>
            ) : null}

            {/* Add photo from gallery button */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors"
            >
              <Plus className="h-10 w-10 text-gray-400 mb-3" />
              <span className="font-['Work_Sans',Helvetica] text-gray-500 text-base text-center">
                Tap to add photos from gallery
              </span>
              <span className="font-['Work_Sans',Helvetica] text-gray-400 text-sm text-center mt-2">
                Multiple photos can be selected
              </span>
            </div>
          </div>

          {/* Comments Section */}
          <div className="bg-white rounded-lg p-6 flex-1">
            <h3 className="font-['Work_Sans',Helvetica] font-semibold text-black text-sm mb-4">
              Comments
            </h3>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Add any additional information about the ruin..."
              className="w-full h-40 p-4 border border-gray-200 rounded-lg resize-none font-['Work_Sans',Helvetica] text-base text-gray-700 placeholder-gray-400 focus:outline-none focus:border-gray-400"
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