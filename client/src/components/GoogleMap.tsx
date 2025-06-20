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
  const [isFullscreen, setIsFullscreen] = useState(false);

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

  // Load Google Maps API with better error handling
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const loadGoogleMaps = () => {
      // If Google Maps is already loaded, initialize immediately
      if (window.google?.maps) {
        console.log('Google Maps already loaded, initializing...');
        initializeMap();
        return;
      }

      // Check if script is already loading
      const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
      if (existingScript && !window.google?.maps) {
        console.log('Google Maps script found but not loaded, waiting...');
        // Wait for existing script to load with timeout
        let attempts = 0;
        const checkLoaded = () => {
          attempts++;
          if (window.google?.maps) {
            console.log('Google Maps loaded after waiting');
            initializeMap();
          } else if (attempts < 50) { // 5 seconds max wait
            setTimeout(checkLoaded, 100);
          } else {
            console.error('Timeout waiting for Google Maps to load');
            // Remove the failed script and try again
            existingScript.remove();
            loadGoogleMaps();
          }
        };
        checkLoaded();
        return;
      }

      // Load the script if not already loading
      if (!isLoading && !existingScript) {
        console.log('Loading Google Maps script...');
        setIsLoading(true);
        
        // Create a unique callback name to avoid conflicts
        const callbackName = `initGoogleMapsCallback_${Date.now()}`;
        
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyDDzYQKdbTFMF7LfSwuNGaUNRslVG_cC2w&callback=${callbackName}`;
        script.async = true;
        script.defer = true;

        // Set up callback
        (window as any)[callbackName] = () => {
          console.log('Google Maps API loaded successfully');
          setIsLoading(false);
          delete (window as any)[callbackName]; // Clean up
          initializeMap();
        };

        script.onerror = () => {
          console.error('Failed to load Google Maps API');
          setIsLoading(false);
          delete (window as any)[callbackName]; // Clean up
          script.remove();
        };

        // Set timeout as fallback
        timeoutId = setTimeout(() => {
          if (isLoading) {
            console.error('Google Maps loading timeout');
            setIsLoading(false);
            script.remove();
            delete (window as any)[callbackName];
          }
        }, 10000);

        document.head.appendChild(script);
      }
    };

    loadGoogleMaps();

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, []);

  // Update map center when user location changes
  useEffect(() => {
    if (mapInstanceRef.current && userLocation) {
      mapInstanceRef.current.setCenter(userLocation);
    }
  }, [userLocation]);

  // Handle building markers with performance optimization
  useEffect(() => {
    if (!mapInstanceRef.current || !isLoaded || !window.google?.maps) {
      console.log('GoogleMap: Skipping markers - map not ready');
      return;
    }

    console.log('GoogleMap: Processing markers:', markers.length);

    // Clear existing building markers
    markersRef.current.forEach(marker => {
      try {
        marker.setMap(null);
      } catch (error) {
        console.warn('Error clearing marker:', error);
      }
    });
    markersRef.current = [];

    // Process markers in batches to avoid blocking UI
    const batchSize = 10;
    let currentBatch = 0;
    
    const processBatch = () => {
      const startIndex = currentBatch * batchSize;
      const endIndex = Math.min(startIndex + batchSize, markers.length);
      
      for (let i = startIndex; i < endIndex; i++) {
        const marker = markers[i];
        try {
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
        } catch (error) {
          console.error('Error creating marker:', error);
        }
      }
      
      currentBatch++;
      if (endIndex < markers.length) {
        // Process next batch
        setTimeout(processBatch, 50);
      } else {
        console.log('GoogleMap: All markers processed successfully');
      }
    };

    if (markers.length > 0) {
      processBatch();
    }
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

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleFullscreenClose = () => {
    setIsFullscreen(false);
  };

  return (
    <>
      <div className="relative w-full h-full">
        <div ref={mapRef} className="w-full h-full" />
        
        {/* Fullscreen button */}
        <button
          onClick={toggleFullscreen}
          className="absolute top-2 right-2 bg-white hover:bg-gray-50 border border-gray-300 rounded-md p-2 shadow-sm z-10"
          title="Toggle fullscreen"
        >
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        </button>

        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600"></div>
              <span className="text-sm text-gray-600">Loading map...</span>
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[2147483647]">
          <div className="relative w-full h-full">
            {/* Close button */}
            <button
              onClick={handleFullscreenClose}
              className="absolute top-4 right-4 bg-white hover:bg-gray-50 border border-gray-300 rounded-md p-2 shadow-sm z-10"
              title="Exit fullscreen"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Fullscreen map */}
            <div className="w-full h-full">
              <GoogleMap
                center={center}
                zoom={zoom}
                markers={markers}
                onMarkerClick={onMarkerClick}
                onClick={onClick}
                selectedLocation={selectedLocation}
                showCenterPin={showCenterPin}
                onCenterChange={onCenterChange}
                userLocation={userLocation}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};