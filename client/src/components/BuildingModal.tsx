
import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";

interface BuildingData {
  id: string;
  address: string;
  photos: string[];
  dateAdded: string;
  timeAdded: string;
  comments: string;
  coordinates: { lat: number; lng: number };
}

interface BuildingModalProps {
  isOpen: boolean;
  onClose: () => void;
  buildingData: BuildingData | null;
}

export const BuildingModal: React.FC<BuildingModalProps> = ({
  isOpen,
  onClose,
  buildingData
}) => {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  if (!isOpen || !buildingData) return null;

  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => 
      prev === buildingData.photos.length - 1 ? 0 : prev + 1
    );
  };

  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => 
      prev === 0 ? buildingData.photos.length - 1 : prev - 1
    );
  };

  const openAddressInMaps = () => {
    const encodedAddress = encodeURIComponent(buildingData.address);
    window.open(`https://www.google.com/maps/search/${encodedAddress}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="bg-amber-50 rounded-2xl max-w-md w-full max-h-[90vh] overflow-hidden">
        <CardContent className="p-0">
          {/* Header with close button */}
          <div className="flex justify-end items-center p-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Photo carousel */}
          <div className="relative h-80 bg-gray-100">
            {buildingData.photos.length > 0 ? (
              <>
                <img
                  src={buildingData.photos[currentPhotoIndex]}
                  alt={`Building photo ${currentPhotoIndex + 1}`}
                  className="w-full h-full object-contain"
                />
                
                {buildingData.photos.length > 1 && (
                  <>
                    {/* Navigation buttons */}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={prevPhoto}
                      className="absolute left-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 bg-white/80 hover:bg-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={nextPhoto}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 bg-white/80 hover:bg-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>

                    {/* Photo indicators */}
                    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
                      {buildingData.photos.map((_, index) => (
                        <div
                          key={index}
                          className={`w-2 h-2 rounded-full ${
                            index === currentPhotoIndex ? 'bg-white' : 'bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <span className="font-['Work_Sans',Helvetica]">No photos available</span>
              </div>
            )}
          </div>

          {/* Building information */}
          <div className="p-4 space-y-4">
            {/* Address */}
            <div>
              <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                Address
              </h4>
              <Button
                variant="link"
                onClick={openAddressInMaps}
                className="p-0 h-auto font-['Work_Sans',Helvetica] text-blue-600 hover:text-blue-800 underline text-left"
              >
                {buildingData.address}
                <ExternalLink className="h-3 w-3 ml-1 inline" />
              </Button>
            </div>

            {/* Date and time */}
            <div>
              <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                Added on
              </h4>
              <p className="font-['Work_Sans',Helvetica] text-sm text-black">
                {buildingData.dateAdded} at {buildingData.timeAdded}
              </p>
            </div>

            {/* Comments */}
            {buildingData.comments && (
              <div>
                <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                  Comments
                </h4>
                <p className="font-['Work_Sans',Helvetica] text-sm text-black leading-relaxed">
                  {buildingData.comments}
                </p>
              </div>
            )}
          </div>

          {/* Bottom action buttons */}
          <div className="flex justify-between items-center p-4 border-t">
            <Button
              variant="outline"
              className="text-red-600 border-red-600 hover:bg-red-50"
            >
              Report
            </Button>
            <Button
              onClick={onClose}
              className="bg-black hover:bg-gray-800 text-white"
            >
              Got it
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
