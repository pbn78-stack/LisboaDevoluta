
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
  markers?: Array<{ lat: number; lng: number; title?: string; buildingData?: BuildingData }>;
  onMarkerClick?: (buildingData: BuildingData) => void;
  onClick?: (location: { lat: number; lng: number }) => void;
  selectedLocation?: { lat: number; lng: number };
  showCenterPin?: boolean;
  onCenterChange?: (location: { lat: number; lng: number }) => void;
}

export const GoogleMap: React.FC<GoogleMapProps> = ({
  center = { lat: 38.7223, lng: -9.1393 }, // Lisbon coordinates
  zoom = 13,
  markers = [],
  onMarkerClick,
  onClick,
  selectedLocation,
  showCenterPin = false,
  onCenterChange
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const selectedMarkerRef = useRef<google.maps.Marker | null>(null);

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

      try {
        mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
          center,
          zoom,
          styles: [
            {
              featureType: "poi",
              elementType: "labels",
              stylers: [{ visibility: "off" }]
            }
          ]
        });
        console.log('Map initialized successfully');
      } catch (error) {
        console.error('Error initializing map:', error);
      }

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
          if (marker.buildingData && onMarkerClick) {
            googleMarker.addListener('click', () => {
              onMarkerClick(marker.buildingData!);
            });
          }
        });
      }

      // Add click listener to map if onClick prop is provided
      if (onClick) {
        mapInstanceRef.current.addListener('click', (event: google.maps.MapMouseEvent) => {
          if (event.latLng) {
            const lat = event.latLng.lat();
            const lng = event.latLng.lng();
            onClick({ lat, lng });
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

    if (window.google && window.google.maps) {
      initMap();
    } else {
      // Load Google Maps API script
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyDDzYQKdbTFMF7LfSwuNGaUNRslVG_cC2w&callback=initGoogleMap`;
      script.async = true;
      script.defer = true;
      
      script.onerror = (error) => {
        console.error('Failed to load Google Maps API:', error);
      };

      (window as any).initGoogleMap = initMap;
      document.head.appendChild(script);
    }
  }, [center, zoom, markers]);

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
        icon: {
          url: '/figmaAssets/map-pin-6.png',
          scaledSize: new window.google.maps.Size(40, 40)
        },
        title: 'Selected Location'
      });
    }
  }, [selectedLocation]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" style={{ minHeight: '400px' }} />
      {showCenterPin && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
          <img
            src="/figmaAssets/map-pin-6.png"
            alt="Center Pin"
            className="w-10 h-10"
          />
        </div>
      )}
    </div>
  );
};
