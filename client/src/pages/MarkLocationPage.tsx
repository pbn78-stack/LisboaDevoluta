
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin } from "lucide-react";
import { useLocation } from 'wouter';
import { trackEvent } from '../lib/analytics';
import { GoogleMap } from '@/components/GoogleMap';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { BuildingModal } from '@/components/BuildingModal';

export const MarkLocationPage: React.FC = () => {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [approvedBuildingsData, setApprovedBuildingsData] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBuilding, setSelectedBuilding] = useState<any>(null);

  const markers = approvedBuildingsData.map(building => ({
    lat: building.coordinates.lat,
    lng: building.coordinates.lng,
    title: building.address,
    buildingId: building.id
  }));

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
        },
        (error) => {
          console.error('Error getting location:', error);
          // Default to Lisbon if location access is denied
          const defaultLocation = { lat: 38.7223, lng: -9.1393 };
          setUserLocation(defaultLocation);
        }
      );
    } else {
      // Default to Lisbon if geolocation is not supported
      const defaultLocation = { lat: 38.7223, lng: -9.1393 };
      setUserLocation(defaultLocation);
    }
  }, []);

  // Fetch approved buildings to show on map with retry logic
  useEffect(() => {
    let isMounted = true;
    let retryCount = 0;
    const maxRetries = 3;
    
    const fetchApprovedBuildings = async () => {
      try {
        console.log('MarkLocationPage: Fetching approved buildings...', retryCount > 0 ? `(retry ${retryCount})` : '');
        
        const response = await fetch('/api/buildings/approved/all', {
          headers: {
            'Cache-Control': 'no-cache'
          }
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const buildings = await response.json();
        
        if (!isMounted) return;
        
        console.log('MarkLocationPage: Received approved buildings:', buildings?.length || 0);
        
        if (buildings && Array.isArray(buildings)) {
          // Validate and transform building data
          const validBuildings = buildings.filter(building => 
            building && 
            building.coordinates && 
            typeof building.coordinates.lat === 'number' && 
            typeof building.coordinates.lng === 'number'
          );
          
          const transformed = validBuildings.map((building: any, index: number) => ({
            id: building.id?.toString() || `building_${index}`,
            address: building.address || 'Unknown Address',
            coordinates: {
              lat: Number(building.coordinates.lat),
              lng: Number(building.coordinates.lng)
            },
            submittedAt: building.submittedAt,
            comments: building.comments || ''
          }));
          
          console.log('MarkLocationPage: Setting approved buildings data:', transformed.length);
          setApprovedBuildingsData(transformed);
        } else {
          console.warn('MarkLocationPage: Invalid buildings data received');
          setApprovedBuildingsData([]);
        }
      } catch (error) {
        console.error('MarkLocationPage: Error fetching approved buildings:', error);
        
        if (retryCount < maxRetries && isMounted) {
          retryCount++;
          console.log('MarkLocationPage: Retrying in 2 seconds...');
          setTimeout(fetchApprovedBuildings, 2000);
        } else {
          setApprovedBuildingsData([]);
        }
      }
    };

    fetchApprovedBuildings();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const handleMarkerClick = async (markerData: any) => {
    try {
      console.log('MarkLocationPage: Loading building details for ID:', markerData.buildingId);
      
      // Find basic building data from approved buildings
      const basicBuilding = approvedBuildingsData.find(building => building.id === markerData.buildingId);
      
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
          console.log('MarkLocationPage: Loaded building photos:', buildingDetails.photos?.length || 0);
          
          // Update the modal data with photos
          setSelectedBuilding((prev: any) => ({
            ...prev,
            photos: buildingDetails.photos || [],
            isLoadingPhotos: false
          }));
        } else {
          console.error('MarkLocationPage: Failed to load building details');
          setSelectedBuilding((prev: any) => ({
            ...prev,
            isLoadingPhotos: false
          }));
        }
      }
    } catch (error) {
      console.error('MarkLocationPage: Error loading building details:', error);
      setSelectedBuilding((prev: any) => prev ? {
        ...prev,
        isLoadingPhotos: false
      } : null);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedBuilding(null);
  };

  const handleMarkLocation = () => {
    if (selectedLocation) {
      console.log('Selected location:', selectedLocation);
      
      // Store location data in localStorage for PhotoUploadPage
      localStorage.setItem('selectedLocation', JSON.stringify(selectedLocation));
      
      // Store coordinates as address
      const finalAddress = `Location: ${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`;
      localStorage.setItem('selectedAddress', finalAddress);
      
      trackEvent('interaction', 'mark_location', 'location_selected');
      setLocation('/upload-photos');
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
              trackEvent('navigation', 'mark_location', 'back_to_home');
              setLocation("/");
            }}
            className="p-2"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="font-['Work_Sans',Helvetica] font-bold text-xl text-black">
            {t('location.title')}
          </h1>
          <LanguageSwitcher />
        </header>

        {/* Map container - fills remaining space */}
        <div className="flex-1 relative">
          <GoogleMap
            center={userLocation || { lat: 38.7223, lng: -9.1393 }}
            zoom={15}
            markers={markers}
            showCenterPin={true}
            onCenterChange={setSelectedLocation}
            onMarkerClick={handleMarkerClick}
            userLocation={userLocation ?? undefined}
          />
          
          {/* Center pin overlay */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10">
            <div className="w-8 h-8 flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 0C10.4 0 5.6 4.8 5.6 10.4C5.6 18.4 16 32 16 32S26.4 18.4 26.4 10.4C26.4 4.8 21.6 0 16 0ZM16 14.4C13.6 14.4 11.6 12.4 11.6 10C11.6 7.6 13.6 5.6 16 5.6C18.4 5.6 20.4 7.6 20.4 10C20.4 12.4 18.4 14.4 16 14.4Z" fill="#FF4444"/>
                <circle cx="16" cy="10" r="3" fill="white"/>
              </svg>
            </div>
          </div>
          
          {/* Instruction overlay */}
          <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-4 max-w-sm z-10 w-80">
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-600" />
                <span className="font-['Work_Sans',Helvetica] text-gray-700">
                  {t('location.help')}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 flex items-center justify-center">
                  <img src="/figmaAssets/map-pin-6.png" alt="Existing building" className="w-3 h-3" />
                </div>
                <span className="font-['Work_Sans',Helvetica] text-gray-600 text-xs">
                  {t('location.existing.buildings')}
                </span>
              </div>
            </div>
          </div>

          {/* Confirm button - positioned at bottom */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10">
            <Button
              onClick={handleMarkLocation}
              disabled={!selectedLocation}
              className="w-[342px] h-16 bg-[#ffbc12] hover:bg-[#e6a610] text-black rounded-lg border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a] font-['Work_Sans',Helvetica] font-bold text-lg"
            >
              {t('location.continue')}
            </Button>
          </div>
        </div>
      </div>

      {/* Building Modal */}
      <BuildingModal
        isOpen={isModalOpen}
        onClose={closeModal}
        buildingData={selectedBuilding}
      />
    </div>
  );
};
