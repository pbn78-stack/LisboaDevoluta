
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
}

export const GoogleMap: React.FC<GoogleMapProps> = ({
  center = { lat: 38.7223, lng: -9.1393 }, // Lisbon coordinates
  zoom = 13,
  markers = [],
  onMarkerClick
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);

  useEffect(() => {
    const initMap = () => {
      if (!mapRef.current || !window.google) return;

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
    };

    if (window.google && window.google.maps) {
      initMap();
    } else {
      // Load Google Maps API script
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyDDzYQKdbTFMF7LfSwuNGaUNRslVG_cC2w&callback=initGoogleMap`;
      script.async = true;
      script.defer = true;

      (window as any).initGoogleMap = initMap;
      document.head.appendChild(script);
    }
  }, [center, zoom, markers]);

  return <div ref={mapRef} className="w-full h-full" />;
};
