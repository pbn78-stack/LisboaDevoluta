
import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin } from "lucide-react";
import { useNavigate } from 'react-router-dom';

export const MarkLocationPage: React.FC = () => {
  const navigate = useNavigate();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);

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
          setSelectedLocation(location);
        },
        (error) => {
          console.error('Error getting location:', error);
          // Default to Lisbon if location access is denied
          const defaultLocation = { lat: 38.7223, lng: -9.1393 };
          setUserLocation(defaultLocation);
          setSelectedLocation(defaultLocation);
        }
      );
    } else {
      // Default to Lisbon if geolocation is not supported
      const defaultLocation = { lat: 38.7223, lng: -9.1393 };
      setUserLocation(defaultLocation);
      setSelectedLocation(defaultLocation);
    }
  }, []);

  useEffect(() => {
    if (userLocation) {
      initMap();
    }
  }, [userLocation]);

  const initMap = () => {
    if (!mapRef.current || !window.google || !userLocation) return;

    mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
      center: userLocation,
      zoom: 18,
      styles: [
        {
          featureType: "poi",
          elementType: "labels",
          stylers: [{ visibility: "off" }]
        }
      ]
    });

    // Create draggable marker
    markerRef.current = new window.google.maps.Marker({
      position: userLocation,
      map: mapInstanceRef.current,
      draggable: true,
      icon: {
        url: '/figmaAssets/map-pin-6.png',
        scaledSize: new window.google.maps.Size(40, 40)
      }
    });

    // Add click listener to map to move marker
    mapInstanceRef.current.addListener('click', (event: google.maps.MapMouseEvent) => {
      const newPosition = {
        lat: event.latLng!.lat(),
        lng: event.latLng!.lng()
      };
      setSelectedLocation(newPosition);
      markerRef.current?.setPosition(newPosition);
    });

    // Add drag listener to marker
    markerRef.current.addListener('dragend', (event: google.maps.MapMouseEvent) => {
      const newPosition = {
        lat: event.latLng!.lat(),
        lng: event.latLng!.lng()
      };
      setSelectedLocation(newPosition);
    });
  };

  const handleMarkLocation = () => {
    if (selectedLocation) {
      // Here you would typically save the location or navigate to next step
      console.log('Selected location:', selectedLocation);
      // For now, navigate back to main page
      navigate('/');
    }
  };

  const loadGoogleMapsScript = () => {
    if (window.google && window.google.maps) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyDDzYQKdbTFMF7LfSwuNGaUNRslVG_cC2w`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      document.head.appendChild(script);
    });
  };

  useEffect(() => {
    if (userLocation) {
      loadGoogleMapsScript().then(() => {
        initMap();
      });
    }
  }, [userLocation]);

  return (
    <div className="bg-amber-50 min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-4 shadow-sm" style={{ backgroundColor: '#FFFBEB' }}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="flex items-center"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="font-['Work_Sans',Helvetica] font-bold text-lg text-black text-center flex-1">
          Mark the Exact Building Location
        </h1>
        <div className="w-8"></div> {/* Spacer for centering */}
      </header>

      {/* Map container */}
      <div className="flex-1 relative">
        <div ref={mapRef} className="w-full h-full" />
        
        {/* Instruction overlay */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-3 max-w-xs mx-4">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-blue-600" />
            <span className="font-['Work_Sans',Helvetica] text-gray-700">
              Tap on the map or drag the pin to mark the exact building location
            </span>
          </div>
        </div>
      </div>

      {/* Floating action button */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <Button
          onClick={handleMarkLocation}
          disabled={!selectedLocation}
          className="bg-black hover:bg-gray-800 text-white px-8 py-3 rounded-full font-['Work_Sans',Helvetica] font-semibold shadow-lg"
        >
          MARK THE LOCATION
        </Button>
      </div>
    </div>
  );
};
