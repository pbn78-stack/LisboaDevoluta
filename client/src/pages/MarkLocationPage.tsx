
import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { GoogleMap } from '@/components/GoogleMap';

export const MarkLocationPage: React.FC = () => {
  const navigate = useNavigate();
  
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Sample building data - same as used in the main page
  const buildingsData = [
    {
      id: "1",
      address: "Rua Augusta, 123, Lisbon",
      photos: ["/figmaAssets/image-21.png", "/figmaAssets/image-22.png"],
      dateAdded: "15 Jun 2025",
      timeAdded: "14:30",
      comments: "Large building with potential for 20+ apartments",
      coordinates: { lat: 38.7223, lng: -9.1393 }
    },
    {
      id: "2", 
      address: "Avenida da Liberdade, 456, Lisbon",
      photos: ["/figmaAssets/image.png"],
      dateAdded: "14 Jun 2025",
      timeAdded: "16:45",
      comments: "Historic building requiring restoration",
      coordinates: { lat: 38.7250, lng: -9.1400 }
    },
    {
      id: "3",
      address: "Rua do Carmo, 789, Lisbon", 
      photos: ["/figmaAssets/1000015747-1.png"],
      dateAdded: "13 Jun 2025",
      timeAdded: "10:15",
      comments: "Small residential building with garden",
      coordinates: { lat: 38.7200, lng: -9.1350 }
    }
  ];

  const markers = buildingsData.map(building => ({
    lat: building.coordinates.lat,
    lng: building.coordinates.lng,
    title: building.address,
    buildingData: building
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

  const handleMarkLocation = () => {
    if (selectedLocation) {
      // Here you would typically save the location or navigate to next step
      console.log('Selected location:', selectedLocation);
      // For now, navigate back to main page
      navigate('/');
    }
  };

  return (
    <div className="bg-amber-50 w-full max-w-[390px] mx-auto relative min-h-screen flex flex-col">
      {/* Header with back button only */}
      <header className="flex items-center p-4 pt-9 bg-amber-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="p-2"
        >
          <ArrowLeft className="h-6 w-6" />
        </Button>
      </header>

      {/* Title outside header */}
      <div className="px-4 pb-6">
        <h1 className="font-['Work_Sans',Helvetica] font-bold text-xl text-black text-center">
          Mark the Exact Location
        </h1>
      </div>

      {/* Map container */}
      <div className="px-4">
        <div className="w-full h-[400px] relative">
          <GoogleMap
            center={userLocation || { lat: 38.7223, lng: -9.1393 }}
            zoom={15}
            markers={markers}
            showCenterPin={true}
            onCenterChange={setSelectedLocation}
            userLocation={userLocation}
          />
          
          {/* Instruction overlay */}
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-3 max-w-xs mx-4 z-10">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span className="font-['Work_Sans',Helvetica] text-gray-700">
                Move the map to position the pin on the exact building location
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Button positioned 32px under the map - always visible */}
      <div className="px-4" style={{ paddingTop: '32px' }}>
        <Button
          onClick={handleMarkLocation}
          disabled={!selectedLocation}
          className={`w-full px-8 py-3 rounded-lg border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a] font-['Work_Sans',Helvetica] font-bold ${
            selectedLocation 
              ? 'bg-[#ffbc12] hover:bg-[#e6a610] text-black' 
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          MARK THE LOCATION
        </Button>
      </div>
    </div>
  );
};
