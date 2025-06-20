import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ChevronLeft, ChevronRight, LogOut, X } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { AdminLogin } from '@/components/AdminLogin';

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
}

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'additions' | 'reports'>('additions');
  const [pendingBuildings, setPendingBuildings] = useState<BuildingData[]>([]);
  const [reportedBuildings, setReportedBuildings] = useState<BuildingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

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

        // Don't require authentication in development/deployed environment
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

        // Also fetch approved buildings for debugging/stats
        const approvedResponse = await fetch('/api/buildings/approved/all');
        if (approvedResponse.ok) {
          const approvedData = await approvedResponse.json();
          console.log('Admin: Found approved buildings:', approvedData.length);
          console.log('Admin: Approved buildings data:', approvedData);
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
                  // Fallback to approved buildings endpoint
                  const approvedResponse = await fetch(`/api/buildings/approved/all`);
                  const allBuildings = await approvedResponse.json();
                  const building = allBuildings.find((b: any) => b.id === report.buildingId);

                  if (building) {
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
                  }
                }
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
  }, []); // Remove dependency on isAuthenticated since we bypass auth for data fetching

  const AdditionCard: React.FC<{ building: BuildingData }> = ({ building }) => {
    const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
    const [residents, setResidents] = useState('');
    const [co2Saved, setCo2Saved] = useState('');
    const [isPhotoEnlarged, setIsPhotoEnlarged] = useState(false);
    const [touchStartX, setTouchStartX] = useState(0);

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
          {/* Photo carousel */}
          <div 
            className="relative h-64 bg-amber-50 rounded-t-2xl overflow-hidden"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <img
              src={building.photos[currentPhotoIndex]}
              alt={`Building photo ${currentPhotoIndex + 1}`}
              className="w-full h-full object-contain cursor-pointer"
              onClick={handlePhotoClick}
            />

            {building.photos.length > 1 && (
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
            <div className="space-y-3">
              <div>
                <Label htmlFor={`residents-${building.id}`} className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600">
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
                <Label htmlFor={`co2-${building.id}`} className="font-['Work_Sans',Helvetica] font-semibold text-sm text-gray-600">
                  CO₂ Saved (t)
                </Label>
                <Input
                  id={`co2-${building.id}`}
                  type="number"
                  value={co2Saved}
                  onChange={(e) => setCo2Saved(e.target.value)}
                  placeholder="Enter CO₂ saved in tons"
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
                disabled={!residents || !co2Saved || isNaN(parseInt(residents)) || isNaN(parseFloat(co2Saved))}
                className={`${
                  !residents || !co2Saved || isNaN(parseInt(residents)) || isNaN(parseFloat(co2Saved))
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed hover:bg-gray-300'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                Approve
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enlarged Photo Modal */}
      {isPhotoEnlarged && building.photos.length > 0 && (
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
            <img
              src={building.photos[currentPhotoIndex]}
              alt={`Building photo ${currentPhotoIndex + 1}`}
              className="w-full h-full object-contain cursor-pointer"
              onClick={handlePhotoClick}
            />

            {building.photos.length > 1 && (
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
      {isPhotoEnlarged && building.photos.length > 0 && (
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

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  // Show loading spinner while checking auth
  if (checkingAuth) {
    return (
      <div className="bg-amber-50 min-h-screen flex items-center justify-center">
        <div className="text-center py-8 text-gray-500">
          Checking authentication...
        </div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-amber-50 min-h-screen">
      <div className="bg-amber-50 w-full max-w-[390px] mx-auto min-h-screen flex flex-col">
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
            ADMIN PORTAL
          </h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="p-2"
            title="Logout"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </header>

        {/* Tab navigation */}
        <div className="flex bg-white mx-4 rounded-lg mb-4">
          <button
            onClick={() => setActiveTab('additions')}
            className={`flex-1 py-3 px-4 rounded-lg font-['Work_Sans',Helvetica] font-semibold text-sm transition-colors ${
              activeTab === 'additions'
                ? 'bg-[#ffbc12] text-black'
                : 'text-gray-600 hover:text-black'
            }`}
          >
            Additions ({pendingBuildings.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`flex-1 py-3 px-4 rounded-lg font-['Work_Sans',Helvetica] font-semibold text-sm transition-colors ${
              activeTab === 'reports'
                ? 'bg-[#ffbc12] text-black'
                : 'text-gray-600 hover:text-black'
            }`}
          >
            Reports ({reportedBuildings.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 px-4 pb-6">
          {loading ? (
            <div className="text-center py-8 text-gray-500">
              Loading...
            </div>
          ) : activeTab === 'additions' ? (
            <div>
              <h2 className="font-['Work_Sans',Helvetica] font-bold text-lg text-black mb-4">
                Pending Additions
              </h2>
              {(() => {
                console.log('Rendering additions tab with pendingBuildings.length:', pendingBuildings.length);
                console.log('pendingBuildings array:', pendingBuildings);
                return pendingBuildings.length === 0;
              })() ? (
                <div className="text-center py-8 text-gray-500">
                  No pending additions to review
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingBuildings.map(building => (
                    <AdditionCard key={building.id} building={building} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <h2 className="font-['Work_Sans',Helvetica] font-bold text-lg text-black mb-4">
                Reported Buildings
              </h2>
              {reportedBuildings.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No reports to review
                </div>
              ) : (
                <div className="space-y-4">
                  {reportedBuildings.map(building => (
                    <ReportCard key={building.id} building={building} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};