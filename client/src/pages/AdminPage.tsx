import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ChevronLeft, ChevronRight, LogOut, X } from "lucide-react";
import { useLocation } from 'wouter';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { AdminLogin } from '@/components/AdminLogin';
import { GoogleMap } from '@/components/GoogleMap';
import { BuildingModal } from '@/components/BuildingModal';

interface BuildingData {
  id: string;
  address: string;
  photos: string[];
  dateAdded: string;
  timeAdded: string;
  comments: string;
  coordinates: { lat: number; lng: number };
  status: 'pending' | 'approved' | 'reported';
  reportReason?: string;
  reportId?: number;
  buildingId?: number;
  isLoadingPhotos?: boolean;
}

export const AdminPage: React.FC = () => {
  const [location, setLocation] = useLocation();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'additions' | 'reports'>('additions');
  const [pendingBuildings, setPendingBuildings] = useState<BuildingData[]>([]);
  const [reportedBuildings, setReportedBuildings] = useState<BuildingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [approvedBuildings, setApprovedBuildings] = useState<BuildingData[]>([]);
  const [editingLocation, setEditingLocation] = useState<string | null>(null);
  const [approvedBuildingModal, setApprovedBuildingModal] = useState<{
    isOpen: boolean;
    building: BuildingData | null;
  }>({ isOpen: false, building: null });
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Check authentication status on mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        // First, try to initialize admin user (will fail if already exists)
        await fetch('/api/admin/init', { method: 'POST' });

        // Then check if currently authenticated
        const response = await fetch('/api/admin/check-auth');
        const data = await response.json();
        setIsAuthenticated(data.isAuthenticated);
      } catch (error) {
        console.error('Auth check failed:', error);
        setIsAuthenticated(false);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAuthStatus();
  }, []);

  // Fetch pending buildings and reports from API
  useEffect(() => {
    // Only fetch admin data if we're actually on the admin page
    if (window.location.pathname !== '/admin') {
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch pending buildings
        console.log('AdminPage: Fetching pending buildings...', { isAuthenticated, timestamp: new Date().toISOString() });

        const buildingsResponse = await fetch('/api/buildings/pending');
        console.log('AdminPage: Buildings response status:', buildingsResponse.status);

        if (buildingsResponse.ok) {
          const buildings = await buildingsResponse.json();
          console.log('AdminPage: Raw buildings data:', buildings);
          // Transform API data to match component structure
          const transformedBuildings = buildings.map((building: any) => ({
            id: building.id.toString(),
            address: building.address,
            photos: building.photos || [],
            dateAdded: new Date(building.submittedAt).toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'short', 
              day: 'numeric' 
            }),
            timeAdded: new Date(building.submittedAt).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            comments: building.comments || '',
            coordinates: building.coordinates,
            status: building.status
          }));
          console.log('AdminPage: Transformed buildings:', transformedBuildings);
          setPendingBuildings(transformedBuildings);
          console.log('State should be updated with', transformedBuildings.length, 'buildings');
        } else {
          console.error('Failed to fetch buildings:', buildingsResponse.status);
        }

        // Fetch approved buildings for map display
        try {
          const approvedResponse = await fetch('/api/buildings/approved/all');
          if (approvedResponse.ok) {
            const approvedBuildings = await approvedResponse.json();
            const transformedApproved = approvedBuildings.map((building: any) => ({
              id: building.id.toString(),
              address: building.address,
              coordinates: building.coordinates,
              status: 'approved'
            }));
            setApprovedBuildings(transformedApproved);
          }
        } catch (error) {
          console.error('Failed to fetch approved buildings:', error);
        }

        // Fetch pending reports
        const reportsResponse = await fetch('/api/reports/pending');
        if (reportsResponse.ok) {
          const reports = await reportsResponse.json();
          console.log('AdminPage: Raw reports data:', reports);

          // Transform reports data and fetch building details for each report
          const reportedBuildingsData = await Promise.all(
            reports.map(async (report: any) => {
              try {
                // Fetch the building details for this report from the specific building endpoint
                const buildingResponse = await fetch(`/api/buildings/${report.buildingId}/details`);
                if (buildingResponse.ok) {
                  const building = await buildingResponse.json();
                  return {
                    id: `report-${report.id}`,
                    reportId: report.id,
                    buildingId: report.buildingId,
                    address: building.address,
                    photos: building.photos || [],
                    dateAdded: new Date(report.reportedAt).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric' 
                    }),
                    timeAdded: new Date(report.reportedAt).toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    }),
                    comments: building.comments || '',
                    coordinates: building.coordinates,
                    status: 'reported' as const,
                    reportReason: report.reason
                  };
                } else {
                  // Fallback if building is not found
                  return {
                    id: `report-${report.id}`,
                    reportId: report.id,
                    buildingId: report.buildingId,
                    address: `Building ID: ${report.buildingId} (Not Found)`,
                    photos: [],
                    dateAdded: new Date(report.reportedAt).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric' 
                    }),
                    timeAdded: new Date(report.reportedAt).toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    }),
                    comments: '',
                    coordinates: { lat: 0, lng: 0 },
                    status: 'reported' as const,
                    reportReason: report.reason
                  };
                }
              } catch (error) {
                console.error('Error fetching building for report:', error);
                return {
                  id: `report-${report.id}`,
                  reportId: report.id,
                  buildingId: report.buildingId,
                  address: `Building ID: ${report.buildingId} (Error)`,
                  photos: [],
                  dateAdded: new Date(report.reportedAt).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                  }),
                  timeAdded: new Date(report.reportedAt).toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  }),
                  comments: '',
                  coordinates: { lat: 0, lng: 0 },
                  status: 'reported' as const,
                  reportReason: report.reason
                };
              }
            })
          );
          setReportedBuildings(reportedBuildingsData);
        }
      } catch (error) {
        console.error('AdminPage: Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const LocationMap: React.FC<{ building: BuildingData }> = ({ building }) => {
    const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [isChangingAddress, setIsChangingAddress] = useState(false);

    // Create markers for approved buildings + current building
    const allMarkers = [
      ...approvedBuildings.map(b => ({
        lat: b.coordinates.lat,
        lng: b.coordinates.lng,
        title: b.address,
        buildingId: b.id
      })),
      {
        lat: building.coordinates.lat,
        lng: building.coordinates.lng,
        title: building.address,
        buildingId: building.id,
        isCurrentBuilding: true
      }
    ];

    const handleLocationChange = async () => {
      if (!selectedLocation) return;

      try {
        const response = await fetch(`/api/buildings/${building.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            coordinates: selectedLocation,
            address: `Location: ${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`
          }),
        });

        if (response.ok) {
          // Update building coordinates locally
          building.coordinates = selectedLocation;
          building.address = `Location: ${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`;
          setIsChangingAddress(false);
          setSelectedLocation(null);
          alert('Location updated successfully!');
        } else {
          alert('Failed to update location. Please try again.');
        }
      } catch (error) {
        console.error('Error updating location:', error);
        alert('An error occurred while updating the location.');
      }
    };

    const handleApprovedBuildingClick = async (markerData: any) => {
      // Don't handle clicks on the current building being reviewed
      if (markerData.isCurrentBuilding) return;

      try {
        console.log('AdminPage: Loading building details for ID:', markerData.buildingId);
        
        // Find the approved building data
        const approvedBuilding = approvedBuildings.find(b => b.id === markerData.buildingId);
        if (approvedBuilding) {
          // Show modal immediately with basic data
          const modalData: BuildingData = {
            id: approvedBuilding.id,
            address: approvedBuilding.address,
            photos: [], // Will be loaded asynchronously
            dateAdded: new Date(approvedBuilding.submittedAt || Date.now()).toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'short', 
              day: 'numeric' 
            }),
            timeAdded: new Date(approvedBuilding.submittedAt || Date.now()).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            comments: approvedBuilding.comments || '',
            coordinates: approvedBuilding.coordinates,
            status: 'approved',
            isLoadingPhotos: true // Flag to show loading state
          };
          
          setApprovedBuildingModal({ isOpen: true, building: modalData });
          
          // Load photos asynchronously
          const response = await fetch(`/api/buildings/${markerData.buildingId}/details`);
          if (response.ok) {
            const buildingDetails = await response.json();
            console.log('AdminPage: Loaded building photos:', buildingDetails.photos?.length || 0);
            
            // Update modal with photos
            setApprovedBuildingModal(prev => prev.isOpen ? {
              ...prev,
              building: prev.building ? {
                ...prev.building,
                photos: buildingDetails.photos || [],
                comments: buildingDetails.comments || prev.building.comments,
                isLoadingPhotos: false
              } : null
            } : prev);
          } else {
            console.error('Failed to load building photos');
            setApprovedBuildingModal(prev => prev.isOpen ? {
              ...prev,
              building: prev.building ? {
                ...prev.building,
                isLoadingPhotos: false
              } : null
            } : prev);
          }
        } else {
          console.error('Building not found in approved buildings list');
          alert('Building details not available.');
        }
      } catch (error) {
        console.error('Error loading building details:', error);
        setApprovedBuildingModal(prev => prev.isOpen ? {
          ...prev,
          building: prev.building ? {
            ...prev.building,
            isLoadingPhotos: false
          } : null
        } : prev);
      }
    };

    return (
      <div>
        <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
          Location
        </h4>
        <div className="relative h-64 rounded-lg border overflow-hidden mb-2">
          <GoogleMap
            center={building.coordinates}
            zoom={15}
            markers={allMarkers.map(marker => ({
              ...marker,
              // Use default red pin for current building, custom pin for approved buildings
              icon: marker.isCurrentBuilding ? null : {
                url: '/figmaAssets/map-pin-6.png',
                scaledSize: { width: 53, height: 53 }
              }
            }))}
            onMarkerClick={!isChangingAddress ? handleApprovedBuildingClick : undefined}
            onClick={isChangingAddress ? (location) => setSelectedLocation(location) : undefined}
            selectedLocation={selectedLocation}
          />
        </div>
        
        {!isChangingAddress ? (
          <Button
            onClick={() => setIsChangingAddress(true)}
            variant="outline"
            size="sm"
            className="w-full mb-2"
          >
            Change Address
          </Button>
        ) : (
          <div className="space-y-2 mb-2">
            <p className="text-xs text-gray-600">
              Click on the map to select a new location
            </p>
            {selectedLocation && (
              <p className="text-xs text-blue-600">
                New location: {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
              </p>
            )}
            <div className="flex gap-2">
              <Button
                onClick={handleLocationChange}
                disabled={!selectedLocation}
                size="sm"
                className="flex-1"
              >
                Save Location
              </Button>
              <Button
                onClick={() => {
                  setIsChangingAddress(false);
                  setSelectedLocation(null);
                }}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
        
        
      </div>
    );
  };

  const AdditionCard: React.FC<{ building: BuildingData }> = ({ building }) => {
    const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
    const [residents, setResidents] = useState('');
    const [co2Saved, setCo2Saved] = useState('');
    const [isPhotoEnlarged, setIsPhotoEnlarged] = useState(false);
    const [touchStartX, setTouchStartX] = useState(0);
    const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [isChangingAddress, setIsChangingAddress] = useState(false);
    
    const handleMarkerClick = async (buildingId: string) => {
      try {
        const response = await fetch(`/api/buildings/${buildingId}/details`);
        if (response.ok) {
          const buildingDetails = await response.json();
          
          const modalData: BuildingData = {
            id: buildingDetails.id.toString(),
            address: buildingDetails.address,
            photos: buildingDetails.photos || [],
            dateAdded: new Date(buildingDetails.submittedAt).toLocaleDateString(),
            timeAdded: new Date(buildingDetails.submittedAt).toLocaleTimeString(),
            comments: buildingDetails.comments || '',
            coordinates: buildingDetails.coordinates,
            status: buildingDetails.status as 'pending' | 'approved' | 'reported'
          };
          
          setApprovedBuildingModal({ isOpen: true, building: modalData });
        }
      } catch (error) {
        console.error('Error fetching building details:', error);
      }
    };

    const handleChangeAddress = () => {
      setIsChangingAddress(true);
      setSelectedLocation(building.coordinates);
    };

    const handleLocationSelect = (location: { lat: number; lng: number }) => {
      if (isChangingAddress) {
        setSelectedLocation(location);
      }
    };

    const handleSaveNewLocation = async () => {
      if (!selectedLocation) return;

      try {
        const newAddress = `Location: ${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`;
        
        const response = await fetch(`/api/buildings/${building.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            coordinates: selectedLocation,
            address: newAddress
          }),
        });

        if (response.ok) {
          // Update the building data locally to reflect the change immediately
          building.coordinates = selectedLocation;
          building.address = newAddress;
          
          // Update the parent state to refresh the list
          setPendingBuildings(prev => 
            prev.map(b => b.id === building.id 
              ? { ...b, coordinates: selectedLocation, address: newAddress }
              : b
            )
          );
          
          setIsChangingAddress(false);
          setSelectedLocation(null);
          alert('Location updated successfully!');
        } else {
          alert('Failed to update location. Please try again.');
        }
      } catch (error) {
        console.error('Error updating location:', error);
        alert('An error occurred while updating the location.');
      }
    };

    const handleCancelLocationChange = () => {
      setIsChangingAddress(false);
      setSelectedLocation(null);
    };

    // Helper function to generate markers for the map
    const getMapMarkers = () => {
      const currentMarker = {
        lat: (selectedLocation || building.coordinates).lat,
        lng: (selectedLocation || building.coordinates).lng,
        title: isChangingAddress ? 'Drag to new location' : building.address,
        buildingId: building.id,
        isDraggable: isChangingAddress
      };

      const approvedMarkers = isChangingAddress ? [] : approvedBuildings.map(approvedBuilding => ({
        lat: approvedBuilding.coordinates.lat,
        lng: approvedBuilding.coordinates.lng,
        title: approvedBuilding.address,
        buildingId: approvedBuilding.id,
        isDraggable: false
      }));

      return [currentMarker, ...approvedMarkers];
    };

    const handleMarkerDragEnd = (markerData: any) => {
      if (isChangingAddress && markerData.buildingId === building.id) {
        setSelectedLocation({ lat: markerData.lat, lng: markerData.lng });
      }
    };
    
    // Create carousel items: photos + map
    const carouselItems = [
      ...building.photos,
      'MAP_VIEW' // Special item for map
    ];
    
    const totalItems = carouselItems.length;

    // Create markers for approved buildings + current building
    const allMarkers = [
      ...approvedBuildings.map(b => ({
        lat: b.coordinates.lat,
        lng: b.coordinates.lng,
        title: b.address,
        buildingId: b.id
      })),
      {
        lat: building.coordinates.lat,
        lng: building.coordinates.lng,
        title: building.address,
        buildingId: building.id,
        isCurrentBuilding: true
      }
    ];

    const handleLocationChange = async () => {
      if (!selectedLocation) return;

      try {
        const response = await fetch(`/api/buildings/${building.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            coordinates: selectedLocation,
            address: `Location: ${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`
          }),
        });

        if (response.ok) {
          // Update building coordinates locally
          building.coordinates = selectedLocation;
          building.address = `Location: ${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`;
          setIsChangingAddress(false);
          setSelectedLocation(null);
          alert('Location updated successfully!');
          // Force re-render by updating the pending buildings state
          setPendingBuildings(prev => prev.map(b => 
            b.id === building.id ? { ...b, coordinates: selectedLocation, address: building.address } : b
          ));
        } else {
          alert('Failed to update location. Please try again.');
        }
      } catch (error) {
        console.error('Error updating location:', error);
        alert('An error occurred while updating the location.');
      }
    };

    const handleApprovedBuildingClick = async (markerData: any) => {
      // Don't handle clicks on the current building being reviewed
      if (markerData.isCurrentBuilding) return;

      try {
        console.log('AdminPage: Loading building details for ID:', markerData.buildingId);
        
        // Find the approved building data
        const approvedBuilding = approvedBuildings.find(b => b.id === markerData.buildingId);
        if (approvedBuilding) {
          // Show modal immediately with basic data
          const modalData: BuildingData = {
            id: approvedBuilding.id,
            address: approvedBuilding.address,
            photos: [], // Will be loaded asynchronously
            dateAdded: new Date(approvedBuilding.submittedAt || Date.now()).toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'short', 
              day: 'numeric' 
            }),
            timeAdded: new Date(approvedBuilding.submittedAt || Date.now()).toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            comments: approvedBuilding.comments || '',
            coordinates: approvedBuilding.coordinates,
            status: 'approved',
            isLoadingPhotos: true
          };
          
          setSelectedBuilding(modalData);
          setIsModalOpen(true);
        }
      } catch (error) {
        console.error('AdminPage: Error handling building click:', error);
      }
    };

    const handleApprove = async () => {
      // Validate required fields
      if (!residents || !co2Saved) {
        alert('Please fill in both Number of Residents and CO₂ Saved before approving.');
        return;
      }

      if (isNaN(parseInt(residents)) || isNaN(parseFloat(co2Saved))) {
        alert('Please enter valid numbers for both fields.');
        return;
      }

      try {
        const updateData: any = {
          status: 'approved',
          estimatedResidents: parseInt(residents),
          co2Saved: parseFloat(co2Saved)
        };

        console.log('Sending approval data:', updateData);

        const response = await fetch(`/api/buildings/${building.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updateData),
        });

        const responseData = await response.text();
        console.log('Approval response:', response.status, responseData);

        if (response.ok) {
          setPendingBuildings(prev => prev.filter(b => b.id !== building.id));
          alert('Building approved successfully!');
          console.log('Approved building:', building.id, { residents, co2Saved });
        } else {
          console.error('Failed to approve building:', responseData);
          alert('Failed to approve building. Please try again.');
        }
      } catch (error) {
        console.error('Error approving building:', error);
        alert('An error occurred while approving the building.');
      }
    };

    const handleDelete = async () => {
      try {
        console.log('Attempting to delete building:', building.id);
        const response = await fetch(`/api/buildings/${building.id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setPendingBuildings(prev => prev.filter(b => b.id !== building.id));
          console.log('Successfully deleted building:', building.id);
          alert('Building deleted successfully!');
        } else if (response.status === 404) {
          // Building not found - might have been already deleted
          console.log('Building not found, removing from local state:', building.id);
          setPendingBuildings(prev => prev.filter(b => b.id !== building.id));
          alert('Building was already deleted.');
        } else {
          const errorData = await response.text();
          console.error('Failed to delete building:', response.status, errorData);
          alert('Failed to delete building. Please try again.');
        }
      } catch (error) {
        console.error('Error deleting building:', error);
        alert('An error occurred while deleting the building.');
      }
    };

    const handlePhotoClick = () => {
      setIsPhotoEnlarged(true);
    };
  
    const handleEnlargedPhotoClose = () => {
      setIsPhotoEnlarged(false);
    };
  
    const onTouchStart = (e: React.TouchEvent) => {
      setTouchStartX(e.changedTouches[0].clientX);
    };
  
    const onTouchMove = (e: React.TouchEvent) => {
      if (!touchStartX) return;
  
      const currentX = e.changedTouches[0].clientX;
      const diffX = touchStartX - currentX;
  
      if (diffX > 50) {
        // swipe left
        setCurrentPhotoIndex(prev => (prev === building.photos.length - 1 ? 0 : prev + 1));
        setTouchStartX(0);
      }
  
      if (diffX < -50) {
        // swipe right
        setCurrentPhotoIndex(prev => (prev === 0 ? building.photos.length - 1 : prev - 1));
        setTouchStartX(0);
      }
    };
  
    const onTouchEnd = () => {
      setTouchStartX(0);
    };

    return (
      <>
      <Card className="bg-amber-50 rounded-2xl max-w-md w-full mb-4">
        <CardContent className="p-0">
          {/* Photo and Map carousel */}
          <div 
            className="relative h-64 bg-amber-50 rounded-t-2xl overflow-hidden"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            {(() => {
              const totalItems = (building.photos?.length || 0) + 1; // +1 for map
              const isMapView = currentPhotoIndex === (building.photos?.length || 0);
              
              if (isMapView) {
                // Show map view as last item in carousel
                return (
                  <div className="w-full h-full relative">
                    <GoogleMap
                      center={selectedLocation || building.coordinates}
                      zoom={16}
                      markers={getMapMarkers()}
                      onMarkerClick={(markerData) => {
                        if (!isChangingAddress && markerData.buildingId && markerData.buildingId !== building.id) {
                          handleMarkerClick(markerData.buildingId);
                        }
                      }}
                      onMarkerDragEnd={handleMarkerDragEnd}
                      selectedLocation={selectedLocation || building.coordinates}
                      showCenterPin={false}
                      onClick={isChangingAddress ? handleLocationSelect : undefined}
                    />
                    <div className="absolute top-2 left-2 bg-white bg-opacity-90 px-2 py-1 rounded text-xs font-medium">
                      {isChangingAddress ? 'Click to select new location' : 'Map View'}
                    </div>
                    {!isChangingAddress ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleChangeAddress}
                        className="absolute bottom-2 right-2 bg-white bg-opacity-90 hover:bg-white text-xs"
                      >
                        Change Address
                      </Button>
                    ) : (
                      <div className="absolute bottom-2 right-2 flex gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCancelLocationChange}
                          className="bg-white bg-opacity-90 hover:bg-white text-xs"
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleSaveNewLocation}
                          className="bg-green-600 hover:bg-green-700 text-white text-xs"
                        >
                          Save
                        </Button>
                      </div>
                    )}
                  </div>
                );
              } else if (building.photos && building.photos.length > 0) {
                // Show photo
                return (
                  <img
                    src={building.photos[currentPhotoIndex]}
                    alt={`Building photo ${currentPhotoIndex + 1}`}
                    className="w-full h-full object-contain cursor-pointer"
                    onClick={handlePhotoClick}
                  />
                );
              } else {
                // No photos available, show map as default view
                return (
                  <div className="w-full h-full relative">
                    <GoogleMap
                      center={selectedLocation || building.coordinates}
                      zoom={16}
                      markers={getMapMarkers()}
                      onMarkerClick={(markerData) => {
                        if (!isChangingAddress && markerData.buildingId && markerData.buildingId !== building.id) {
                          handleMarkerClick(markerData.buildingId);
                        }
                      }}
                      onMarkerDragEnd={handleMarkerDragEnd}
                      selectedLocation={selectedLocation || building.coordinates}
                      showCenterPin={false}
                      onClick={isChangingAddress ? handleLocationSelect : undefined}
                    />
                    <div className="absolute top-2 left-2 bg-white bg-opacity-90 px-2 py-1 rounded text-xs font-medium">
                      {isChangingAddress ? 'Click to select new location' : 'Map View - No Photos'}
                    </div>
                    {!isChangingAddress ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleChangeAddress}
                        className="absolute bottom-2 right-2 bg-white bg-opacity-90 hover:bg-white text-xs"
                      >
                        Change Address
                      </Button>
                    ) : (
                      <div className="absolute bottom-2 right-2 flex gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCancelLocationChange}
                          className="bg-white bg-opacity-90 hover:bg-white text-xs"
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleSaveNewLocation}
                          className="bg-green-600 hover:bg-green-700 text-white text-xs"
                        >
                          Save
                        </Button>
                      </div>
                    )}
                  </div>
                );
              }
            })()}

            {/* Navigation buttons - show when there are multiple items */}
            {((building.photos?.length || 0) + 1) > 1 && (
              <>
                <button
                  onClick={() => setCurrentPhotoIndex(prev => {
                    const totalItems = (building.photos?.length || 0) + 1;
                    return prev === 0 ? totalItems - 1 : prev - 1;
                  })}
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 rounded-full p-1 hover:bg-opacity-100"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setCurrentPhotoIndex(prev => {
                    const totalItems = (building.photos?.length || 0) + 1;
                    return prev === totalItems - 1 ? 0 : prev + 1;
                  })}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 rounded-full p-1 hover:bg-opacity-100"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
                  {/* Photo indicators */}
                  {building.photos?.map((_, index) => (
                    <div
                      key={`photo-${index}`}
                      className={`w-2 h-2 rounded-full ${
                        index === currentPhotoIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                      }`}
                    />
                  ))}
                  {/* Map indicator */}
                  <div
                    className={`w-2 h-2 rounded-full ${
                      currentPhotoIndex === (building.photos?.length || 0) ? 'bg-white' : 'bg-white bg-opacity-50'
                    }`}
                  />
                </div>
              </>
            )}
          </div>

          {/* Content */}
          <div className="p-4 space-y-4">
            {/* Address */}
            <div>
              <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                Address
              </h4>
              <a
                href={`https://www.google.com/maps?q=${building.coordinates.lat},${building.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-['Work_Sans',Helvetica] text-sm text-blue-600 hover:text-blue-800 underline"
              >
                {building.address}
              </a>
            </div>

            {/* Date and time */}
            <div>
              <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                Added on
              </h4>
              <p className="font-['Work_Sans',Helvetica] text-sm text-black">
                {building.dateAdded} at {building.timeAdded}
              </p>
            </div>

            {/* Comments */}
            {building.comments && (
              <div>
                <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                  Comments
                </h4>
                <p className="font-['Work_Sans',Helvetica] text-sm text-black leading-relaxed">
                  {building.comments}
                </p>
              </div>
            )}

            {/* Admin input fields */}
            <div className="space-y-3 pt-2 border-t border-gray-200">
              <div>
                <Label htmlFor={`residents-${building.id}`} className="text-sm font-medium text-gray-600">
                  Number of Residents
                </Label>
                <Input
                  id={`residents-${building.id}`}
                  type="number"
                  value={residents}
                  onChange={(e) => setResidents(e.target.value)}
                  placeholder="Enter estimated residents"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor={`co2-${building.id}`} className="text-sm font-medium text-gray-600">
                  CO₂ Saved (tons)
                </Label>
                <Input
                  id={`co2-${building.id}`}
                  type="number"
                  step="0.1"
                  value={co2Saved}
                  onChange={(e) => setCo2Saved(e.target.value)}
                  placeholder="Enter CO₂ saved"
                  className="mt-1"
                />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex justify-between items-center pt-2">
              <Button
                onClick={handleDelete}
                variant="outline"
                className="text-red-600 border-red-600 hover:bg-red-50"
              >
                Delete
              </Button>
              <Button
                onClick={handleApprove}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Approve
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enlarged Photo Modal */}
      {isPhotoEnlarged && building.photos && building.photos.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[2147483648] p-4">
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Close button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEnlargedPhotoClose}
              className="absolute top-4 right-4 h-10 w-10 p-0 bg-white/20 hover:bg-white/30 text-white z-20"
            >
              <X className="h-6 w-6" />
            </Button>

            {/* Enlarged photo with swipe support */}
            <div 
              className="relative w-full h-full flex items-center justify-center"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <img
                src={building.photos[currentPhotoIndex]}
                alt={`Building photo ${currentPhotoIndex + 1} enlarged`}
                className="max-w-full max-h-full object-contain cursor-pointer"
                onClick={handleEnlargedPhotoClose}
              />

              {building.photos.length > 1 && (
                <>
                  {/* Navigation buttons for enlarged view */}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setCurrentPhotoIndex(prev => 
                      prev === 0 ? building.photos.length - 1 : prev - 1
                    )}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 h-12 w-12 p-0 bg-white/20 hover:bg-white/30 text-white z-10"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setCurrentPhotoIndex(prev => 
                      prev === building.photos.length - 1 ? 0 : prev + 1
                    )}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 h-12 w-12 p-0 bg-white/20 hover:bg-white/30 text-white z-10"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </Button>

                  {/* Photo indicators for enlarged view */}
                  <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
                    {building.photos.map((_, index) => (
                      <div
                        key={index}
                        className={`w-3 h-3 rounded-full ${
                          index === currentPhotoIndex ? 'bg-white' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
    );
  };

  const ReportCard: React.FC<{ building: BuildingData }> = ({ building }) => {
    const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
    const [isPhotoEnlarged, setIsPhotoEnlarged] = useState(false);
    const [touchStartX, setTouchStartX] = useState(0);

    const handleResolve = async () => {
      if (!building.reportId) return;

      try {
        const response = await fetch(`/api/reports/${building.reportId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: 'resolved' }),
        });

        if (response.ok) {
          console.log('Resolved report - keeping building:', building.id);
          setReportedBuildings(prev => prev.filter(b => b.id !== building.id));
          alert('Report resolved successfully.');
        } else {
          const errorData = await response.text();
          console.error('Failed to resolve report:', errorData);
          alert('Failed to resolve report. Please try again.');
        }
      } catch (error) {
        console.error('Error resolving report:', error);
        alert('An error occurred while resolving the report.');
      }
    };

    const handleDelete = async () => {
      if (!building.buildingId) return;

      try {
        // Delete the building
        const buildingResponse = await fetch(`/api/buildings/${building.buildingId}`, {
          method: 'DELETE',
        });

        if (buildingResponse.ok || buildingResponse.status === 404) {
          // Mark the report as dismissed
          if (building.reportId) {
            await fetch(`/api/reports/${building.reportId}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ status: 'dismissed' }),
            });
          }

          console.log('Deleted reported building:', building.id);
          setReportedBuildings(prev => prev.filter(b => b.id !== building.id));
          alert('Building deleted successfully.');
        } else {
          const errorData = await buildingResponse.text();
          console.error('Failed to delete building:', errorData);
          alert('Failed to delete building. Please try again.');
        }
      } catch (error) {
        console.error('Error deleting building:', error);
        alert('An error occurred while deleting the building.');
      }
    };

    const handlePhotoClick = () => {
      setIsPhotoEnlarged(true);
    };
  
    const handleEnlargedPhotoClose = () => {
      setIsPhotoEnlarged(false);
    };
  
    const onTouchStart = (e: React.TouchEvent) => {
      setTouchStartX(e.changedTouches[0].clientX);
    };
  
    const onTouchMove = (e: React.TouchEvent) => {
      if (!touchStartX) return;
  
      const currentX = e.changedTouches[0].clientX;
      const diffX = touchStartX - currentX;
  
      if (diffX > 50) {
        // swipe left
        setCurrentPhotoIndex(prev => (prev === building.photos.length - 1 ? 0 : prev + 1));
        setTouchStartX(0);
      }
  
      if (diffX < -50) {
        // swipe right
        setCurrentPhotoIndex(prev => (prev === 0 ? building.photos.length - 1 : prev - 1));
        setTouchStartX(0);
      }
    };
  
    const onTouchEnd = () => {
      setTouchStartX(0);
    };

    return (
      <>
      <Card className="bg-amber-50 rounded-2xl max-w-md w-full mb-4">
        <CardContent className="p-0">
          {/* Photo carousel */}
          <div 
            className="relative h-64 bg-amber-50 rounded-t-2xl overflow-hidden"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            {building.photos && building.photos.length > 0 ? (
              <img
                src={building.photos[currentPhotoIndex]}
                alt={`Building photo ${currentPhotoIndex + 1}`}
                className="w-full h-full object-contain cursor-pointer"
                onClick={handlePhotoClick}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-200">
                <p className="text-gray-500 text-sm">No photos available</p>
              </div>
            )}

            {building.photos && building.photos.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentPhotoIndex(prev => 
                    prev === 0 ? building.photos.length - 1 : prev - 1
                  )}
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 rounded-full p-1 hover:bg-opacity-100"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setCurrentPhotoIndex(prev => 
                    prev === building.photos.length - 1 ? 0 : prev + 1
                  )}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 rounded-full p-1 hover:bg-opacity-100"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
                  {building.photos.map((_, index) => (
                    <div
                      key={index}
                      className={`w-2 h-2 rounded-full ${
                        index === currentPhotoIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Content */}
          <div className="p-4 space-y-4">
            {/* Address */}
            <div>
              <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                Address
              </h4>
              <a
                href={`https://www.google.com/maps?q=${building.coordinates.lat},${building.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-['Work_Sans',Helvetica] text-sm text-blue-600 hover:text-blue-800 underline"
              >
                {building.address}
              </a>
            </div>

            {/* Date and time */}
            <div>
              <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                Added on
              </h4>
              <p className="font-['Work_Sans',Helvetica] text-sm text-black">
                {building.dateAdded} at {building.timeAdded}
              </p>
            </div>

            {/* Original Comments */}
            {building.comments && (
              <div>
                <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600 mb-1">
                  Original Comments
                </h4>
                <p className="font-['Work_Sans',Helvetica] text-sm text-black leading-relaxed">
                  {building.comments}
                </p>
              </div>
            )}

            {/* Report Reason */}
            {building.reportReason && (
              <div>
                <h4 className="font-['Work_Sans',Helvetica] font-semibold text-sm text-red-600 mb-1">
                  Report Reason
                </h4>
                <p className="font-['Work_Sans',Helvetica] text-sm text-black leading-relaxed">
                  {building.reportReason}
                </p>
              </div>
            )}



            {/* Action buttons */}
            <div className="flex justify-between items-center pt-2">
              <Button
                onClick={handleDelete}
                variant="outline"
                className="text-red-600 border-red-600 hover:bg-red-50"
              >
                Delete
              </Button>
              <Button
                onClick={handleResolve}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Resolve
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enlarged Photo Modal */}
      {isPhotoEnlarged && building.photos && building.photos.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[2147483648] p-4">
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Close button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEnlargedPhotoClose}
              className="absolute top-4 right-4 h-10 w-10 p-0 bg-white/20 hover:bg-white/30 text-white z-20"
            >
              <X className="h-6 w-6" />
            </Button>

            {/* Enlarged photo with swipe support */}
            <div 
              className="relative w-full h-full flex items-center justify-center"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <img
                src={building.photos[currentPhotoIndex]}
                alt={`Building photo ${currentPhotoIndex + 1} enlarged`}
                className="max-w-full max-h-full object-contain cursor-pointer"
                onClick={handleEnlargedPhotoClose}
              />

              {building.photos.length > 1 && (
                <>
                  {/* Navigation buttons for enlarged view */}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setCurrentPhotoIndex(prev => 
                      prev === 0 ? building.photos.length - 1 : prev - 1
                    )}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 h-12 w-12 p-0 bg-white/20 hover:bg-white/30 text-white z-10"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setCurrentPhotoIndex(prev => 
                      prev === building.photos.length - 1 ? 0 : prev + 1
                    )}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 h-12 w-12 p-0 bg-white/20 hover:bg-white/30 text-white z-10"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </Button>

                  {/* Photo indicators for enlarged view */}
                  <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
                    {building.photos.map((_, index) => (
                      <div
                        key={index}
                        className={`w-3 h-3 rounded-full ${
                          index === currentPhotoIndex ? 'bg-white' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
    );
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      setIsAuthenticated(false);
      setPendingBuildings([]);
      setReportedBuildings([]);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (checkingAuth) {
    return (
      <div className="bg-amber-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="bg-amber-50 min-h-screen">
      <div className="bg-amber-50 w-full max-w-[390px] mx-auto min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between p-4 pt-9 bg-amber-50 z-10">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/")}
            className="p-2"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="font-['Work_Sans',Helvetica] font-bold text-xl text-black">
            ADMIN PORTAL
          </h1>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="p-2"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="flex bg-amber-50 border-b border-gray-200 mx-4">
          <button
            onClick={() => setActiveTab('additions')}
            className={`flex-1 py-3 text-center font-medium ${
              activeTab === 'additions'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500'
            }`}
          >
            Additions ({pendingBuildings.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`flex-1 py-3 text-center font-medium ${
              activeTab === 'reports'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500'
            }`}
          >
            Reports ({reportedBuildings.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading...</p>
            </div>
          ) : (
            <>
              {activeTab === 'additions' && (
                <div className="space-y-4">
                  <h2 className="font-['Work_Sans',Helvetica] font-bold text-lg text-black">
                    Pending Additions ({pendingBuildings.length})
                  </h2>
                  {pendingBuildings.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No pending additions to review</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center space-y-4">
                      {pendingBuildings.map((building) => (
                        <AdditionCard key={building.id} building={building} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reports' && (
                <div className="space-y-4">
                  <h2 className="font-['Work_Sans',Helvetica] font-bold text-lg text-black">
                    Pending Reports ({reportedBuildings.length})
                  </h2>
                  {reportedBuildings.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No reports to review</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center space-y-4">
                      {reportedBuildings.map((building) => (
                        <ReportCard key={building.id} building={building} />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Building Modal */}
      <BuildingModal
        isOpen={approvedBuildingModal.isOpen}
        onClose={() => setApprovedBuildingModal({ isOpen: false, building: null })}
        buildingData={approvedBuildingModal.building}
      />
      
      {/* Secondary Building Modal for approved buildings clicked on map */}
      <BuildingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        buildingData={selectedBuilding}
      />
    </div>
  );
};