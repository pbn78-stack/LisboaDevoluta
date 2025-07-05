
import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { X, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from '../contexts/LanguageContext';

interface BuildingData {
  id: string;
  address: string;
  photos: string[];
  dateAdded: string;
  timeAdded: string;
  comments: string;
  coordinates: { lat: number; lng: number };
  isLoadingPhotos?: boolean;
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
  const { t } = useLanguage();
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [isPhotoEnlarged, setIsPhotoEnlarged] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [photoLoadStates, setPhotoLoadStates] = useState<{ [index: number]: 'loading' | 'loaded' | 'error' }>({});
  const photoContainerRef = useRef<HTMLDivElement>(null);

  // Reset photo states when building data changes
  useEffect(() => {
    if (buildingData?.photos) {
      setPhotoLoadStates({});
      setCurrentPhotoIndex(0);
    }
  }, [buildingData?.photos]);

  const handlePhotoLoadStart = (index: number) => {
    setPhotoLoadStates(prev => ({
      ...prev,
      [index]: 'loading'
    }));
  };

  const handlePhotoLoad = (index: number) => {
    setPhotoLoadStates(prev => ({
      ...prev,
      [index]: 'loaded'
    }));
  };

  const handlePhotoError = (index: number) => {
    setPhotoLoadStates(prev => ({
      ...prev,
      [index]: 'error'
    }));
  };

  // Check if any photos are loaded
  const hasAnyPhotoLoaded = Object.values(photoLoadStates).some(state => state === 'loaded');
  
  // Check if current photo is loaded
  const isCurrentPhotoLoaded = photoLoadStates[currentPhotoIndex] === 'loaded';
  const isCurrentPhotoError = photoLoadStates[currentPhotoIndex] === 'error';
  const isCurrentPhotoLoading = photoLoadStates[currentPhotoIndex] === 'loading';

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

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && buildingData.photos.length > 1) {
      nextPhoto();
    }
    if (isRightSwipe && buildingData.photos.length > 1) {
      prevPhoto();
    }
  };

  const handlePhotoClick = () => {
    setIsPhotoEnlarged(true);
  };

  const handleEnlargedPhotoClose = () => {
    setIsPhotoEnlarged(false);
  };

  const openAddressInMaps = () => {
    window.open(`https://www.google.com/maps?q=${buildingData.coordinates.lat},${buildingData.coordinates.lng}`, '_blank');
  };

  const handleReportSubmit = async () => {
    if (!reportReason.trim()) {
      alert(t('modal.report.error.reason'));
      return;
    }

    setIsSubmittingReport(true);
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          buildingId: parseInt(buildingData.id),
          reason: reportReason.trim(),
        }),
      });

      if (response.ok) {
        alert(t('modal.report.success'));
        setReportReason('');
        setIsReportModalOpen(false);
        onClose();
      } else {
        const errorData = await response.text();
        console.error('Failed to submit report:', errorData);
        alert(t('modal.report.error.failed'));
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      alert(t('modal.report.error.general'));
    } finally {
      setIsSubmittingReport(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[2147483647] p-4">
      <Card className="bg-amber-50 rounded-2xl max-w-md w-full max-h-[90vh] overflow-hidden flex flex-col">
        <CardContent className="p-0 flex flex-col h-full overflow-hidden">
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
          <div 
            ref={photoContainerRef}
            className="relative h-80 bg-amber-50"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            {buildingData.isLoadingPhotos ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="flex flex-col items-center gap-2">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
                  <span className="font-['Work_Sans',Helvetica] text-sm">Loading photos...</span>
                </div>
              </div>
            ) : buildingData.photos.length > 0 ? (
              <>
                {/* Show loading state only when explicitly loading and no photos loaded yet */}
                {!hasAnyPhotoLoaded && isCurrentPhotoLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-amber-50 z-10">
                    <div className="flex flex-col items-center gap-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
                      <span className="font-['Work_Sans',Helvetica] text-sm">Loading photos...</span>
                    </div>
                  </div>
                ) : hasAnyPhotoLoaded && isCurrentPhotoLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-amber-50 z-10">
                    <div className="flex flex-col items-center gap-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
                      <span className="font-['Work_Sans',Helvetica] text-sm">Loading photo...</span>
                    </div>
                  </div>
                ) : null}

                {/* All images for preloading and display */}
                {buildingData.photos.map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`Building photo ${index + 1}`}
                    className={`w-full h-full object-contain cursor-pointer ${
                      index === currentPhotoIndex ? 'block' : 'hidden'
                    }`}
                    onClick={handlePhotoClick}
                    onLoadStart={() => handlePhotoLoadStart(index)}
                    onLoad={() => handlePhotoLoad(index)}
                    onError={() => handlePhotoError(index)}
                  />
                ))}

                {buildingData.photos.length > 1 && (
                  <>
                    {/* Navigation buttons */}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={prevPhoto}
                      className="absolute left-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 bg-white/80 hover:bg-white z-10"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={nextPhoto}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 bg-white/80 hover:bg-white z-10"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>

                    {/* Photo indicators */}
                    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1 z-10">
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
                <span className="font-['Work_Sans',Helvetica]">{t('modal.building.no.photos')}</span>
              </div>
            )}
          </div>

          {/* Building information */}
          <div className="p-4 space-y-4 flex-1 overflow-y-auto">
            {/* Address */}
            <div>
              <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                {t('modal.building.address')}
              </h4>
              <a
                href={`https://www.google.com/maps?q=${buildingData.coordinates.lat},${buildingData.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-['Work_Sans',Helvetica] text-blue-600 hover:text-blue-800 underline text-left inline-flex items-center"
              >
                {buildingData.address}
                <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </div>

            {/* Date and time */}
            <div>
              <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                {t('modal.building.added.on')}
              </h4>
              <p className="font-['Work_Sans',Helvetica] text-sm text-black">
                {buildingData.dateAdded} at {buildingData.timeAdded}
              </p>
            </div>

            {/* Comments */}
            {buildingData.comments && (
              <div>
                <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                  {t('modal.building.comments')}
                </h4>
                <p className="font-['Work_Sans',Helvetica] text-sm text-black leading-relaxed">
                  {buildingData.comments}
                </p>
              </div>
            )}
          </div>

          {/* Bottom action buttons */}
          <div className="flex justify-between items-center p-4 border-t flex-shrink-0">
            <Button
              variant="outline"
              className="text-red-600 border-red-600 hover:bg-red-50"
              onClick={() => setIsReportModalOpen(true)}
            >
              {t('modal.building.report')}
            </Button>
            <Button
              onClick={onClose}
              className="bg-black hover:bg-gray-800 text-white"
            >
              {t('modal.building.got.it')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[2147483647] p-4">
          <Card className="bg-white rounded-2xl max-w-sm w-full max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-['Work_Sans',Helvetica] font-bold text-lg text-black">
                  {t('modal.report.title')}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsReportModalOpen(false);
                    setReportReason('');
                  }}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="report-reason" className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600">
                    {t('modal.report.reason')}
                  </Label>
                  <Textarea
                    id="report-reason"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder={t('modal.report.placeholder')}
                    className="mt-1 min-h-[100px]"
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {reportReason.length}/500 characters
                  </p>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsReportModalOpen(false);
                      setReportReason('');
                    }}
                  >
                    {t('modal.report.cancel')}
                  </Button>
                  <Button
                    onClick={handleReportSubmit}
                    disabled={isSubmittingReport || !reportReason.trim()}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    {isSubmittingReport ? t('modal.report.submitting') : t('modal.report.submit')}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Enlarged Photo Modal */}
      {isPhotoEnlarged && buildingData.photos.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[2147483648] p-4">
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Close button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEnlargedPhotoClose}
              className="absolute top-4 right-4 h-10 w-10 p-0 bg-white/20 hover:bg-white/30 text-white z-20"
            >
              <X className="h-6 w-6" />
            </Button>

            {/* Enlarged photo with swipe support */}
            <div 
              className="relative w-full h-full flex items-center justify-center"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              {/* Show loading state for current enlarged photo if explicitly loading */}
              {isCurrentPhotoLoading && (
                <div className="absolute inset-0 flex items-center justify-center z-10">
                  <div className="flex flex-col items-center gap-2">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                    <span className="font-['Work_Sans',Helvetica] text-white text-lg">Loading photo...</span>
                  </div>
                </div>
              )}

              {!isCurrentPhotoError && (
                <img
                  src={buildingData.photos[currentPhotoIndex]}
                  alt={`Building photo ${currentPhotoIndex + 1} enlarged`}
                  className="max-w-full max-h-full object-contain cursor-pointer"
                  onClick={handleEnlargedPhotoClose}
                />
              )}

              {buildingData.photos.length > 1 && (
                <>
                  {/* Navigation buttons for enlarged view */}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={prevPhoto}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 h-12 w-12 p-0 bg-white/20 hover:bg-white/30 text-white z-10"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={nextPhoto}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 h-12 w-12 p-0 bg-white/20 hover:bg-white/30 text-white z-10"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </Button>

                  {/* Photo indicators for enlarged view */}
                  <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
                    {buildingData.photos.map((_, index) => (
                      <div
                        key={index}
                        className={`w-3 h-3 rounded-full ${
                          index === currentPhotoIndex ? 'bg-white' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
