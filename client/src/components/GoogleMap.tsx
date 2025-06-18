import React, { useEffect, useRef, useState } from 'react';

interface BuildingData {
  id: string;
  address: string;
  photos: string[];
  dateAdded: string;
  timeAdded: string;
  comments: string;
  coordinates: { lat: number; lng: number };
}

interface GoogleMapProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  markers?: Array<{ lat: number; lng: number; title?: string; buildingId?: string }>;
  onMarkerClick?: (markerData: { lat: number; lng: number; title?: string; buildingId?: string }) => void;
  onClick?: (location: { lat: number; lng: number }) => void;
  selectedLocation?: { lat: number; lng: number };
  showCenterPin?: boolean;
  onCenterChange?: (location: { lat: number; lng: number }) => void;
  userLocation?: { lat: number; lng: number };
}

declare global {
  interface Window {
    google: any;
    initGoogleMapsCallback: () => void;
  }
}

export const GoogleMap: React.FC<GoogleMapProps> = ({
  center = { lat: 38.7223, lng: -9.1393 }, // Lisbon coordinates
  zoom = 13,
  markers = [],
  onMarkerClick,
  onClick,
  selectedLocation,
  showCenterPin = false,
  onCenterChange,
  userLocation
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const selectedMarkerRef = useRef<any>(null);
  const userLocationMarkerRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize map once Google Maps API is loaded
  const initializeMap = () => {
    if (!mapRef.current || !window.google?.maps || mapInstanceRef.current) {
      return;
    }

    try {
      mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
        center: userLocation || center,
        zoom,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }]
          }
        ]
      });

      // Add map click listener
      if (onClick) {
        mapInstanceRef.current.addListener('click', (event: any) => {
          const lat = event.latLng?.lat();
          const lng = event.latLng?.lng();
          if (lat !== undefined && lng !== undefined) {
            onClick({ lat, lng });
          }
        });
      }

      // Add center change listener
      if (showCenterPin && onCenterChange) {
        mapInstanceRef.current.addListener('idle', () => {
          if (mapInstanceRef.current) {
            const center = mapInstanceRef.current.getCenter();
            if (center) {
              const lat = center.lat();
              const lng = center.lng();
              onCenterChange({ lat, lng });
            }
          }
        });
      }

      console.log('Map initialized successfully');
      setIsLoaded(true);
    } catch (error) {
      console.error('Error initializing map:', error);
    }
  };

  // Load Google Maps API
  useEffect(() => {
    // If Google Maps is already loaded, initialize immediately
    if (window.google?.maps) {
      initializeMap();
      return;
    }

    // Check if script is already loading or loaded
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      // Wait for existing script to load
      const checkLoaded = () => {
        if (window.google?.maps) {
          initializeMap();
        } else {
          setTimeout(checkLoaded, 100);
        }
      };
      checkLoaded();
      return;
    }

    // Load the script
    if (!isLoading) {
      setIsLoading(true);
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyDDzYQKdbTFMF7LfSwuNGaUNRslVG_cC2w&callback=initGoogleMapsCallback`;
      script.async = true;
      script.defer = true;

      // Set up callback
      window.initGoogleMapsCallback = () => {
        setIsLoading(false);
        initializeMap();
      };

      script.onerror = () => {
        console.error('Failed to load Google Maps API');
        setIsLoading(false);
      };

      document.head.appendChild(script);
    }
  }, []);

  // Update map center when user location changes
  useEffect(() => {
    if (mapInstanceRef.current && userLocation) {
      mapInstanceRef.current.setCenter(userLocation);
    }
  }, [userLocation]);

  // Handle building markers
  useEffect(() => {
    if (!mapInstanceRef.current || !isLoaded || !window.google?.maps) return;

    // Clear existing building markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    // Add new markers
    markers.forEach((marker) => {
      const googleMarker = new window.google.maps.Marker({
        position: { lat: marker.lat, lng: marker.lng },
        map: mapInstanceRef.current,
        title: marker.title,
        icon: {
          url: '/figmaAssets/map-pin-6.png',
          scaledSize: new window.google.maps.Size(53, 53)
        }
      });

      // Add click listener
      if (marker.buildingId && onMarkerClick) {
        googleMarker.addListener('click', (event: any) => {
          onMarkerClick(marker);
          event.stop?.();
        });
      }

      markersRef.current.push(googleMarker);
    });
  }, [markers, onMarkerClick, isLoaded]);

  // Handle selected location marker
  useEffect(() => {
    if (!mapInstanceRef.current || !isLoaded || !window.google?.maps) return;

    // Remove existing selected marker
    if (selectedMarkerRef.current) {
      selectedMarkerRef.current.setMap(null);
      selectedMarkerRef.current = null;
    }

    // Add new selected marker
    if (selectedLocation) {
      selectedMarkerRef.current = new window.google.maps.Marker({
        position: selectedLocation,
        map: mapInstanceRef.current,
        title: 'Selected Location'
      });
    }
  }, [selectedLocation, isLoaded]);

  // Handle user location marker
  useEffect(() => {
    if (!mapInstanceRef.current || !isLoaded || !window.google?.maps) return;

    // Remove existing user location marker
    if (userLocationMarkerRef.current) {
      userLocationMarkerRef.current.setMap(null);
      userLocationMarkerRef.current = null;
    }

    // Add new user location marker
    if (userLocation) {
      userLocationMarkerRef.current = new window.google.maps.Marker({
        position: userLocation,
        map: mapInstanceRef.current,
        title: 'Your Location',
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="10" cy="10" r="8" fill="#4285F4" stroke="white" stroke-width="2"/>
              <circle cx="10" cy="10" r="3" fill="white"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(20, 20),
          anchor: new window.google.maps.Point(10, 10)
        }
      });
    }
  }, [userLocation, isLoaded]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="flex flex-col items-center gap-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
            <span className="text-sm text-gray-600">Loading map...</span>
          </div>
        </div>
      )}
    </div>
  );
};