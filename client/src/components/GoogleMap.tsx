import React, { useEffect, useRef } from 'react';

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
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const selectedMarkerRef = useRef<google.maps.Marker | null>(null);
  const userLocationMarkerRef = useRef<google.maps.Marker | null>(null);
  const isInitializedRef = useRef<boolean>(false);

  useEffect(() => {
    const initMap = () => {
      if (!mapRef.current) {
        console.error('Map container ref not available');
        return;
      }

      if (!window.google) {
        console.error('Google Maps API not loaded');
        return;
      }

      // Only initialize the map once, unless user location changes from null to actual location
      if (isInitializedRef.current && mapInstanceRef.current) {
        // If map exists and user location is now available, update center
        if (userLocation) {
          mapInstanceRef.current.setCenter(userLocation);
        }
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
        isInitializedRef.current = true;
        console.log('Map initialized successfully');
      } catch (error) {
        console.error('Error initializing map:', error);
      }

      // Add click listener to map if onClick prop is provided and not using center pin
      if (onClick && !showCenterPin) {
        mapInstanceRef.current.addListener('click', (event: google.maps.MapMouseEvent) => {
          if (event.latLng) {
            const lat = event.latLng.lat();
            const lng = event.latLng.lng();
            onClick({ lat, lng });

            // Prevent any default map behavior
            event.stop();
          }
        });
      }

      // Add idle listener for center pin functionality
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
    };

    // Check if Google Maps is already loaded
    if (window.google && window.google.maps) {
      initMap();
      return;
    }

    // Check if script is already being loaded
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      // Script already exists, wait for it to load
      const checkGoogleMaps = () => {
        if (window.google && window.google.maps) {
          initMap();
        } else {
          setTimeout(checkGoogleMaps, 100);
        }
      };
      checkGoogleMaps();
      return;
    }

    // Load Google Maps API script only if not already loaded
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyDDzYQKdbTFMF7LfSwuNGaUNRslVG_cC2w&loading=async`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      initMap();
    };

    script.onerror = (error) => {
      console.error('Failed to load Google Maps API:', error);
    };

    document.head.appendChild(script);
  }, [center, zoom, userLocation]); // Re-initialize or update center when user location becomes available

  // Handle building markers separately
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google) return;

    // Clear existing markers (except selected and user location)
    // Note: In a real app, you'd want to keep track of these markers to clean them up

    // Add markers if provided
    if (markers.length > 0) {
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

        // Add click listener to marker
        if (marker.buildingId && onMarkerClick) {
          googleMarker.addListener('click', (event: google.maps.MapMouseEvent) => {
            onMarkerClick(marker);
            // Prevent map from moving or changing zoom when clicking markers
            event.stop();
          });
        }
      });
    }
  }, [markers, onMarkerClick]);

  // Handle selected location marker
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google) return;

    // Remove existing selected marker
    if (selectedMarkerRef.current) {
      selectedMarkerRef.current.setMap(null);
      selectedMarkerRef.current = null;
    }

    // Add new selected marker if location is provided
    if (selectedLocation) {
      selectedMarkerRef.current = new window.google.maps.Marker({
        position: selectedLocation,
        map: mapInstanceRef.current,
        // Use default Google Maps pin for user-placed locations
        title: 'Selected Location'
      });

      // Do not move the map to the selected location - keep current view
      // The marker will appear at the clicked location without repositioning the map
    }
  }, [selectedLocation]);

  // Handle user location marker separately
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google || !userLocation) return;

    // Remove existing user location marker
    if (userLocationMarkerRef.current) {
      userLocationMarkerRef.current.setMap(null);
      userLocationMarkerRef.current = null;
    }

    // Add user location marker
    userLocationMarkerRef.current = new window.google.maps.Marker({
      position: userLocation,
      map: mapInstanceRef.current,
      title: 'Your Location',
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: '#4285F4',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2
      }
    });
  }, [userLocation]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" style={{ minHeight: '400px' }} />
      {showCenterPin && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
          <svg 
            width="32" 
            height="40" 
            viewBox="0 0 32 40" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-lg"
          >
            <path 
              d="M16 0C7.163 0 0 7.163 0 16c0 16 16 24 16 24s16-8 16-24C32 7.163 24.837 0 16 0zm0 22c-3.314 0-6-2.686-6-6s2.686-6 6-6 6 2.686 6 6-2.686 6-6 6z" 
              fill="#EA4335"
            />
            <circle cx="16" cy="16" r="4" fill="white"/>
          </svg>
        </div>
      )}
    </div>
  );
};