
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, MapPin } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { GoogleMap } from '@/components/GoogleMap';

export const MarkLocationPage: React.FC = () => {
  const navigate = useNavigate();
  
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [address, setAddress] = useState<string>('');

  // Building data will be loaded from approved submissions only
  const approvedBuildingsData: any[] = [];

  const markers = approvedBuildingsData.map(building => ({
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
      console.log('Selected location:', selectedLocation);
      
      // Store location data in localStorage for PhotoUploadPage
      localStorage.setItem('selectedLocation', JSON.stringify(selectedLocation));
      
      // Store address (either user input or coordinates)
      const finalAddress = address.trim() || `Location: ${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`;
      localStorage.setItem('selectedAddress', finalAddress);
      
      navigate('/upload-photos');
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
            onClick={() => navigate("/")}
            className="p-2"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="font-['Work_Sans',Helvetica] font-bold text-xl text-black">
            MARK EXACT LOCATION
          </h1>
          <div className="w-10" /> {/* Spacer for centering */}
        </header>

        {/* Map container - fills remaining space */}
        <div className="flex-1 relative">
          <GoogleMap
            center={userLocation || { lat: 38.7223, lng: -9.1393 }}
            zoom={15}
            markers={markers}
            showCenterPin={true}
            onCenterChange={setSelectedLocation}
            userLocation={userLocation}
          />
          
          {/* Address input overlay */}
          <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-4 max-w-sm z-10 w-80">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-blue-600" />
                <span className="font-['Work_Sans',Helvetica] text-gray-700">
                  Move the map to position the pin on the exact building location
                </span>
              </div>
              <div>
                <Label htmlFor="address" className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600">
                  Building Address (Optional)
                </Label>
                <Input
                  id="address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter building address"
                  className="mt-1"
                />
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
              CONFIRM LOCATION
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
