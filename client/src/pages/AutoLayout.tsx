import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trackEvent } from "../lib/analytics";
import { ProjectDescriptionSection } from "./sections/ProjectDescriptionSection";
import { ImportanceSection } from "./sections/ImportanceSection";
import { DataOverviewSection } from "./sections/DataOverviewSection";
import { ProjectImportant } from "./sections/ProjectImportant";
import { ContactSection } from "./sections/ContactSection";
import { HowToSpotARuin } from "./sections/HowToSpotARuin";
import { SuccessModal } from "../components/SuccessModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GoogleMap } from "@/components/GoogleMap";
import { BuildingModal } from "@/components/BuildingModal";
import { useLanguage } from "../contexts/LanguageContext";
import { LanguageSwitcher } from "../components/LanguageSwitcher";

export const AutoLayout = (): JSX.Element => {
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBuilding, setSelectedBuilding] = useState<any>(null);
  const [approvedBuildingData, setApprovedBuildingData] = useState<any[]>([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showCopiedMessage, setShowCopiedMessage] = useState(false);

  // Check for successful submission on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('submission') === 'success') {
      setShowSuccessModal(true);
      // Clean up the URL parameter
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Debug state changes
  useEffect(() => {
    console.log('Frontend: approvedBuildingData state changed:', {
      length: approvedBuildingData.length,
      data: approvedBuildingData
    });
  }, [approvedBuildingData]);

  // Load approved buildings from API
  useEffect(() => {
    console.log('AutoLayout: Component mounted, starting fetch...');

    fetch('/api/buildings/approved/all')
      .then(response => {
        console.log('AutoLayout: Got response:', response.status, response.statusText);
        if (response.ok) {
          console.log('AutoLayout: About to parse JSON...');
          return response.json().then(data => {
            console.log('AutoLayout: JSON parsed successfully:', data);
            return data;
          }).catch(jsonError => {
            console.error('AutoLayout: JSON parsing error:', jsonError);
            throw new Error(`JSON parsing failed: ${jsonError.message}`);
          });
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      })
      .then(buildings => {
        console.log('AutoLayout: Received buildings:', buildings);
        console.log('AutoLayout: Buildings type:', typeof buildings);
        console.log('AutoLayout: Buildings is array:', Array.isArray(buildings));
        console.log('AutoLayout: Buildings length:', buildings?.length);

        if (buildings && Array.isArray(buildings) && buildings.length > 0) {
          console.log('AutoLayout: Processing', buildings.length, 'buildings');

          const transformed = buildings.map((building: any, index: number) => {
            console.log(`AutoLayout: Processing building ${index + 1}:`, building);
            const result = {
              id: building.id?.toString() || `building_${index}`,
              address: building.address || 'Unknown Address',
              photos: building.photos || [],
              coordinates: building.coordinates || { lat: 38.7223, lng: -9.1393 },
              residents: building.estimatedResidents || 0,
              co2Saved: building.co2Saved ? parseFloat(building.co2Saved.toString()) : 0,
              submittedAt: building.submittedAt,
              comments: building.comments || ''
            };
            console.log(`AutoLayout: Transformed building ${index + 1}:`, result);
            return result;
          });

          console.log('AutoLayout: Final transformed array:', transformed);
          console.log('AutoLayout: About to call setApprovedBuildingData with:', transformed.length, 'items');
          setApprovedBuildingData(transformed);
          console.log('AutoLayout: setApprovedBuildingData called successfully');
        } else {
          console.log('AutoLayout: Invalid or empty buildings data, setting empty array');
          console.log('AutoLayout: Buildings data:', buildings);
          setApprovedBuildingData([]);
        }
      })
      .catch(error => {
        console.error('AutoLayout: Fetch error:', error);
        setApprovedBuildingData([]);
      });
  }, []);

  // Map pins data with minimal information for performance
  const mapPins = React.useMemo(() => {
    console.log('AutoLayout: Creating map pins from approvedBuildingData:', approvedBuildingData);
    const pins = approvedBuildingData.map((building) => ({
      lat: building.coordinates.lat,
      lng: building.coordinates.lng,
      title: building.address,
      buildingId: building.id // Only store ID for lazy loading
    }));
    console.log('AutoLayout: Generated map pins:', pins);
    return pins;
  }, [approvedBuildingData]);

  const handleMarkerClick = async (markerData: any) => {
    try {
      console.log('AutoLayout: Loading building details for ID:', markerData.buildingId);

      // Find basic building data from approved buildings
      const basicBuilding = approvedBuildingData.find(building => building.id === markerData.buildingId);

      if (basicBuilding) {
        // Show modal immediately with basic data
        const modalData = {
          id: basicBuilding.id,
          address: basicBuilding.address,
          photos: [], // Will be loaded asynchronously
          dateAdded: new Date(basicBuilding.submittedAt || Date.now()).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
          }),
          timeAdded: new Date(basicBuilding.submittedAt || Date.now()).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          comments: basicBuilding.comments || '',
          coordinates: basicBuilding.coordinates,
          isLoadingPhotos: true // Flag to show loading state
        };

        setSelectedBuilding(modalData);
        setIsModalOpen(true);

        // Load photos asynchronously
        const response = await fetch(`/api/buildings/${markerData.buildingId}/details`);
        if (response.ok) {
          const buildingDetails = await response.json();
          console.log('AutoLayout: Loaded building photos:', buildingDetails.photos?.length || 0);

          // Update modal with photos
          setSelectedBuilding(prev => prev ? {
            ...prev,
            photos: buildingDetails.photos || [],
            isLoadingPhotos: false
          } : null);
        } else {
          console.error('Failed to load building photos');
          setSelectedBuilding(prev => prev ? {
            ...prev,
            isLoadingPhotos: false
          } : null);
        }
      } else {
        console.error('Building not found in approved buildings list');
        alert('Building details not available.');
      }
    } catch (error) {
      console.error('Error loading building details:', error);
      setSelectedBuilding(prev => prev ? {
        ...prev,
        isLoadingPhotos: false
      } : null);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedBuilding(null);
  };

  return (
    <div className="bg-amber-50 flex flex-row justify-center w-full">
      <div className="bg-amber-50 overflow-hidden w-full max-w-[390px] md:max-w-2xl lg:max-w-4xl xl:max-w-5xl relative">
        <div className="flex flex-col w-full items-center">
          {/* Header */}
          <header className="relative flex flex-col items-center pt-12 w-full bg-amber-50">
            <div className="absolute top-6 right-6 z-10">
              <LanguageSwitcher />
            </div>
            <img
              className="w-[141px] h-[80px] object-cover"
              alt="Lisboa Devoluta logo"
              src="/figmaAssets/logo 1.png"
            />
            <img
              className="w-[267px] h-[28px] object-cover"
              alt="Lisboa Devoluta text"
              src={language === 'pt' ? "/figmaAssets/devoluta.png" : "/figmaAssets/95857504-9531-4b0c-8a8e-2715ef937974.png"}
            />
          </header>

          {/* Main content sections */}
          <ImportanceSection />
          <ProjectDescriptionSection />

          {/* Combined Data + Map section for desktop */}
          <section className="w-full">
            {/* Data heading */}
            <div className="flex items-center justify-center gap-2.5 pt-0 pb-4 px-0 w-full">
              <h2 className="flex-1 font-semibold text-[22px] text-center tracking-[0.66px] leading-normal [font-family:'Work_Sans',Helvetica] text-black max-w-[60ch] mx-auto">
                {t('data.our.title')}
              </h2>
            </div>

            {/* Mobile layout: Data cards above map */}
            <div className="block lg:hidden">
              <DataOverviewSection approvedBuildings={approvedBuildingData} />
              <div className="relative w-full h-[440px] md:h-[500px]">
                <GoogleMap 
                  center={{ lat: 38.7223, lng: -9.1393 }}
                  zoom={13}
                  markers={mapPins}
                  onMarkerClick={handleMarkerClick}
                />
              </div>
            </div>

            {/* Desktop layout: Data cards on left, map on right */}
            <div className="hidden lg:flex gap-2 items-start">
              {/* Data cards - left side, vertical layout with auto width */}
              <div className="flex-shrink-0">
                <DataOverviewSection approvedBuildings={approvedBuildingData} isDesktopVertical={true} />
              </div>

              {/* Map - right side */}
              <div className="relative flex-1 h-[600px] min-h-[600px]">
                <GoogleMap 
                  center={{ lat: 38.7223, lng: -9.1393 }}
                  zoom={13}
                  markers={mapPins}
                  onMarkerClick={handleMarkerClick}
                />
              </div>
            </div>
          </section>

          <ProjectImportant />
          
          {/* How to spot a ruin section */}
          <HowToSpotARuin />

          {/* Contact Us Section */}
          <section className="flex flex-col items-center gap-6 pt-12 pb-6 px-6 w-full">
            <div className="flex flex-col items-center gap-6 max-w-[342px] md:max-w-md lg:max-w-[60ch] w-full">
              <h2 className="font-['Work_Sans',Helvetica] font-bold text-2xl text-center tracking-[0.12px] leading-[32px] text-black">
                {t('contact.title')}
              </h2>
              <div className="relative w-full max-w-md mx-auto">
                <Button
                  onClick={() => {
                    navigator.clipboard.writeText(t('contact.email'));
                    setShowCopiedMessage(true);
                    setTimeout(() => setShowCopiedMessage(false), 2000);
                  }}
                  className="w-full bg-[#E9F0FF] hover:bg-[#d4e3ff] text-black font-['Work_Sans',Helvetica] font-semibold px-6 py-4 rounded-xl flex items-center justify-center gap-3 text-lg shadow-lg hover:shadow-xl transition-shadow duration-200"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
                  </svg>
                  {t('contact.email')}
                </Button>
                {showCopiedMessage && (
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-black text-white px-3 py-1 rounded text-sm">
                    Copied
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Follow Us Section */}
          <section className="flex flex-col items-center gap-3 pt-3 pb-8 px-6 w-full">
            <div className="flex flex-col items-center gap-6 max-w-[342px] md:max-w-md lg:max-w-lg w-full">
              <Button
                onClick={() => window.open('https://www.instagram.com/lisboadevoluta', '_blank')}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-['Work_Sans',Helvetica] font-semibold px-12 py-4 rounded-xl flex items-center justify-center gap-3 text-lg shadow-lg hover:shadow-xl transition-shadow duration-200"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                {t('social.instagram')}
              </Button>
            </div>
          </section>

          {/* Partners section */}
          <section className="flex flex-col items-center gap-6 pt-12 pb-44 px-6 w-full bg-amber-50">
            <div className="flex flex-col items-center gap-2">
              <h2 className="font-['Work_Sans',Helvetica] font-bold text-2xl text-center tracking-[0.12px] leading-[32px] text-black">
                {t('partners.title')}
              </h2>
              <p className="font-['Work_Sans',Helvetica] font-normal text-base text-center tracking-[0.08px] leading-6 text-gray-600">
                {t('partners.subtitle')}
              </p>
            </div>

            <div className="flex flex-col gap-4 w-full max-w-[342px] md:max-w-md lg:max-w-lg">
              <Card 
                className="rounded-xl border border-gray-200 shadow-[0px_8px_16px_4px_rgba(0,0,0,0.15)] cursor-pointer hover:shadow-[0px_12px_20px_6px_rgba(0,0,0,0.2)] transition-shadow duration-200" 
                style={{ backgroundColor: '#95BC85' }}
                onClick={() => window.open('https://justachange.pt/', '_blank')}
              >
                <CardContent className="flex flex-col items-center gap-3 p-6">
                  <div className="w-15 h-13 rounded-lg flex items-center justify-center">
                    <img 
                      src="/figmaAssets/JUST.png" 
                      alt="Just A Change Logo" 
                      className="w-15 h-12 object-contain"
                      onLoad={() => console.log('JUST.png loaded successfully')}
                      onError={(e) => {
                        console.error('Image failed to load from /figmaAssets/JUST.png');
                        console.error('Error details:', e);
                        // Replace the image with a styled fallback
                        const target = e.currentTarget as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent && !parent.querySelector('.fallback-logo')) {
                          const fallback = document.createElement('div');
                          fallback.textContent = 'JAC';
                          fallback.className = 'fallback-logo text-white font-bold text-lg flex items-center justify-center w-full h-full';
                          parent.appendChild(fallback);
                        }
                      }}
                    />
                  </div>
                  <span className="font-['Work_Sans',Helvetica] font-semibold text-[17.5px] text-center text-white">
                    {t('partners.just.change')}
                  </span>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>

        {/* Fixed contribute button */}
        <Card className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-[#ffbc12] rounded-lg overflow-hidden border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a] inline-block">
          <CardContent className="p-0">
            <Button
              className="h-full px-4 py-4 bg-transparent hover:bg-transparent rounded-lg border-none shadow-none whitespace-nowrap"
              onClick={() => {
                trackEvent('engagement', 'home_page', 'contribute_button_click');
                setLocation('/mark-location');
              }}
            >
              <span className="[font-family:'Work_Sans',Helvetica] font-bold text-colors-black text-lg text-center tracking-[0] leading-normal px-4">
                {t('contribute.button')}
              </span>
            </Button>
          </CardContent>
        </Card>

        {/* Building Modal */}
        <BuildingModal
          isOpen={isModalOpen}
          onClose={closeModal}
          buildingData={selectedBuilding}
        />

      <SuccessModal 
        isOpen={showSuccessModal} 
        onClose={() => setShowSuccessModal(false)} 
      />
      </div>
    </div>
  );
};