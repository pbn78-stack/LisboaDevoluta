import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin } from "lucide-react";
import { GoogleMap } from "@/components/GoogleMap";

export const ContributeRuinPage: React.FC = () => {
  const navigate = useNavigate();
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          // Default to Lisbon if location access is denied
          setUserLocation({ lat: 38.7223, lng: -9.1393 });
        }
      );
    } else {
      // Default to Lisbon if geolocation is not supported
      setUserLocation({ lat: 38.7223, lng: -9.1393 });
    }
  }, []);

  // Sample building data - same as used in the main page
  const buildingsData = [
    {
      id: "1",
      address: "Rua Augusta 123, Lisboa",
      photos: [
        "/figmaAssets/screenshot-2025-06-07-123509-1.png",
        "/figmaAssets/image-21.png",
        "/figmaAssets/unnamed.jpg"
      ],
      dateAdded: "June 15, 2024",
      timeAdded: "14:30",
      comments: "This beautiful Art Nouveau building has been abandoned for over 10 years. The facade is still in good condition but needs restoration.",
      coordinates: { lat: 38.7150, lng: -9.1500 }
    },
    {
      id: "2",
      address: "Travessa do Carmo 45, Lisboa",
      photos: [
        "/figmaAssets/image-22.png",
        "/figmaAssets/1000015747-1.png"
      ],
      dateAdded: "June 12, 2024",
      timeAdded: "09:15",
      comments: "Former commercial building, completely gutted inside. Could house multiple families if renovated.",
      coordinates: { lat: 38.7250, lng: -9.1300 }
    },
    {
      id: "3",
      address: "Rua do Ouro 78, Lisboa",
      photos: [
        "/figmaAssets/unnamed.jpg"
      ],
      dateAdded: "June 10, 2024",
      timeAdded: "16:45",
      comments: "Historic building in Chiado area. Structural issues but great potential for restoration.",
      coordinates: { lat: 38.7300, lng: -9.1400 }
    }
  ];

  // Convert building data to map markers
  const markers = buildingsData.map((building) => ({
    lat: building.coordinates.lat,
    lng: building.coordinates.lng,
    title: building.address,
    buildingData: building
  }));

  return (
    <div className="bg-amber-50 min-h-screen flex flex-col">
      <div className="bg-amber-50 w-full max-w-[390px] mx-auto relative min-h-screen flex flex-col">
        {/* Header */}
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
            onClick={setSelectedLocation}
            selectedLocation={selectedLocation}
            userLocation={userLocation}
          />

          {/* Instruction overlay */}
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-3 max-w-xs mx-4 z-10">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span className="font-['Work_Sans',Helvetica] text-gray-700">
                Tap on the map to mark the exact building location
              </span>
            </div>
          </div>

          {/* Confirm button - positioned at bottom */}
          {selectedLocation && (
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10">
              <Button
                onClick={() => {
                  console.log("Location marked:", selectedLocation);
                  navigate("/");
                }}
                className="bg-[#ffbc12] hover:bg-[#e6a610] text-black px-8 py-3 rounded-lg border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a] font-['Work_Sans',Helvetica] font-bold"
              >
                CONFIRM LOCATION
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};