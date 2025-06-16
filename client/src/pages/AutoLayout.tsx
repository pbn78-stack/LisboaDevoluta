import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ProjectDescriptionSection } from "./sections/ProjectDescriptionSection";
import { ImportanceSection } from "./sections/ImportanceSection";
import { DataOverviewSection } from "./sections/DataOverviewSection";
import { MapSection } from "./sections/MapSection";
import { ContactSection } from "./sections/ContactSection";
import { SuccessModal } from "../components/SuccessModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GoogleMap } from "@/components/GoogleMap";
import { BuildingModal } from "@/components/BuildingModal";

export const AutoLayout = (): JSX.Element => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBuilding, setSelectedBuilding] = useState<any>(null);
  const [approvedBuildingData, setApprovedBuildingData] = useState<any[]>([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Check for successful submission on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('submission') === 'success') {
      setShowSuccessModal(true);
      // Clean up the URL parameter
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Load approved buildings from API
  React.useEffect(() => {
    const fetchApprovedBuildings = async () => {
      try {
        const response = await fetch('/api/buildings/approved');
        if (response.ok) {
          const buildings = await response.json();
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
            residents: building.estimatedResidents || 0,
            co2Saved: building.co2Saved ? parseFloat(building.co2Saved) : 0
          }));
          setApprovedBuildingData(transformedBuildings);
        }
      } catch (error) {
        console.error('Error fetching approved buildings:', error);
      }
    };

    fetchApprovedBuildings();
  }, []);

  // Map pins data with building information - empty until buildings are approved
  const mapPins = approvedBuildingData.map((building) => ({
    lat: building.coordinates.lat,
    lng: building.coordinates.lng,
    title: building.address,
    buildingData: building
  }));

  const handleMarkerClick = (buildingData: any) => {
    setSelectedBuilding(buildingData);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedBuilding(null);
  };

  return (
    <div className="bg-amber-50 flex flex-row justify-center w-full">
      <div className="bg-amber-50 overflow-hidden w-full max-w-[390px] relative">
        <div className="flex flex-col w-full items-center">
          {/* Header */}
          <header className="flex flex-col items-center gap-1.5 pt-9 pb-7 px-4 w-full">
            <img
              className="w-[58px] h-[58px] object-cover"
              alt="Map pin"
              src="/figmaAssets/map-pin-6.png"
            />
            <img
              className="w-[218px] h-[24.58px] object-cover"
              alt="Element"
              src="/figmaAssets/95857504-9531-4b0c-8a8e-2715ef937974.png"
            />
          </header>

          {/* Main content sections */}
          <ImportanceSection />
          <ProjectDescriptionSection />

          {/* Our data heading */}
          <div className="flex items-center justify-center gap-2.5 pt-0 pb-4 px-0 w-full">
            <h2 className="flex-1 font-semibold text-[22px] text-center tracking-[0.66px] leading-normal [font-family:'Work_Sans',Helvetica] text-black">
              Our data
            </h2>
          </div>

          <DataOverviewSection approvedBuildings={approvedBuildingData} />

          {/* Map section */}
          <div className="relative w-full h-[440px]">
            <GoogleMap 
              center={{ lat: 38.7223, lng: -9.1393 }}
              zoom={13}
              markers={mapPins}
              onMarkerClick={handleMarkerClick}
            />
          </div>

          <MapSection />
          {/* Contact Us Section */}
          <section className="flex flex-col items-center gap-4 pt-12 pb-6 px-6 w-full">
            <div className="flex flex-col items-center gap-2 max-w-[342px] w-full">
              <h2 className="font-['Work_Sans',Helvetica] font-bold text-2xl text-center tracking-[0.12px] leading-[32px] text-black">
                CONTACT US
              </h2>
              <a 
                href="mailto:info@lisboadevoluta.org"
                className="font-['Work_Sans',Helvetica] font-normal text-blue-600 hover:text-blue-800 text-base underline transition-colors"
              >
                info@lisboadevoluta.org
              </a>
            </div>
          </section>

          {/* Follow Us Section */}
          <section className="flex flex-col items-center gap-4 pt-6 pb-8 px-6 w-full">
            <div className="flex flex-col items-center gap-4 max-w-[342px] w-full">
              <h2 className="font-['Work_Sans',Helvetica] font-bold text-2xl text-center tracking-[0.12px] leading-[32px] text-black">
                FOLLOW US
              </h2>
              <div className="w-12 h-12 flex items-center justify-center">
                <img
                  className="w-10 h-10"
                  src="/figmaAssets/Instagram.png"
                  alt="Instagram"
                />
              </div>
            </div>
          </section>

          {/* Partners section */}
          <section className="flex flex-col items-center gap-6 pt-12 pb-44 px-6 w-full bg-amber-50">
            <div className="flex flex-col items-center gap-2">
              <h2 className="font-['Work_Sans',Helvetica] font-bold text-2xl text-center tracking-[0.12px] leading-[32px] text-black">
                Our partners
              </h2>
              <p className="font-['Work_Sans',Helvetica] font-normal text-base text-center tracking-[0.08px] leading-6 text-gray-600">
                Organizations supporting our mission
              </p>
            </div>

            <div className="flex flex-col gap-4 w-full max-w-[342px]">
              <Card className="rounded-xl border border-gray-200 shadow-[0px_8px_16px_4px_rgba(0,0,0,0.15)]" style={{ backgroundColor: '#95BC85' }}>
                <CardContent className="flex flex-col items-center gap-3 p-6">
                  <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
                    <img 
                      src="/figmaAssets/JUST A CHANGE.png" 
                      alt="Just A Change Logo" 
                      className="w-10 h-10 object-contain"
                      onError={(e) => {
                        console.error('Image failed to load:', e);
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <span className="font-['Work_Sans',Helvetica] font-semibold text-[17.5px] text-center text-white">
                    JUST A CHANGE
                  </span>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>

        {/* Fixed contribute button */}
        <Card className="w-[327px] sm:w-[342px] md:w-[360px] fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-[#ffbc12] rounded-lg overflow-hidden border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a]">
          <CardContent className="p-0">
            <Button
              className="w-full h-full p-4 bg-transparent hover:bg-transparent rounded-lg border-none shadow-none"
              onClick={() => navigate('/mark-location')}
            >
              <span className="[font-family:'Work_Sans',Helvetica] font-bold text-colors-black text-lg text-center tracking-[0] leading-normal whitespace-nowrap">
                CONTRIBUTE RUIN
              </span>
            </Button>
          </CardContent>
        </Card>

        {/* Building Modal */}
        <BuildingModal
          isOpen={isModalOpen}
          onClose={closeModal}
          buildingData={selectedBuilding}
        />

      <SuccessModal 
        isOpen={showSuccessModal} 
        onClose={() => setShowSuccessModal(false)} 
      />
      </div>
    </div>
  );
};