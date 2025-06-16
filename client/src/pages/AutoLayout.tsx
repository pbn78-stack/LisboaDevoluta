import React, { useState, useEffect, createContext, useContext } from "react";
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

// Language Context
const LanguageContext = createContext({
  language: 'pt', // Default to Portuguese
  setLanguage: (language: string) => {},
});

// Translation files
const translations = {
  en: {
    projectTitle: "LISBOA DEVOLVIDA",
    contributeButton: "CONTRIBUTE RUIN",
    importanceSectionTitle: "Importance",
    projectDescriptionSectionTitle: "Project Description",
    dataOverviewSectionTitle: "Our data",
    mapSectionTitle: "Map",
    contactUsTitle: "CONTACT US",
    followUsTitle: "Follow us on Instagram",
    ourPartnersTitle: "Our partners",
    organizationsSupporting: "Organizations supporting our mission"
  },
  pt: {
    projectTitle: "LISBOA DEVOLVIDA",
    contributeButton: "CONTRIBUIR RUÍNA",
    importanceSectionTitle: "Importância",
    projectDescriptionSectionTitle: "Descrição do Projeto",
    dataOverviewSectionTitle: "Nossos dados",
    mapSectionTitle: "Mapa",
    contactUsTitle: "CONTACTE-NOS",
    followUsTitle: "Siga-nos no Instagram",
    ourPartnersTitle: "Os nossos parceiros",
    organizationsSupporting: "Organizações que apoiam a nossa missão"
  },
};

// Language Provider Component
const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState('pt');

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use the language context
const useLanguage = () => useContext(LanguageContext);

// Language Switcher Component
const LanguageSwitcher = () => {
  const { language, setLanguage } = useLanguage();

  const handleLanguageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(event.target.value);
  };

  return (
    <select
      value={language}
      onChange={handleLanguageChange}
      className="bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
    >
      <option value="pt">Português</option>
      <option value="en">English</option>
    </select>
  );
};

export const AutoLayout = (): JSX.Element => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBuilding, setSelectedBuilding] = useState<any>(null);
  const [approvedBuildingData, setApprovedBuildingData] = useState<any[]>([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const { language } = useLanguage();
  const t = translations[language];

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

  const handleContributeClick = () => {
    navigate('/mark-location');
  };

  return (
    <LanguageProvider>
    <div className="bg-amber-50 flex flex-row justify-center w-full">
      <div className="bg-amber-50 overflow-hidden w-full max-w-[390px] relative">
        <div className="flex flex-col w-full items-center">
          {/* Header */}
          <header className="flex flex-col items-center gap-1.5 pt-9 pb-7 px-4 w-full">
            <div className="flex justify-end w-full">
              <LanguageSwitcher />
            </div>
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
              {t.dataOverviewSectionTitle}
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
          <section className="flex flex-col items-center gap-6 pt-12 pb-6 px-6 w-full">
            <div className="flex flex-col items-center gap-6 max-w-[342px] w-full">
              <h2 className="font-['Work_Sans',Helvetica] font-bold text-2xl text-center tracking-[0.12px] leading-[32px] text-black">
                {t.contactUsTitle}
              </h2>
              <Button
                onClick={() => window.open('mailto:info@lisboadevoluta.org', '_self')}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-['Work_Sans',Helvetica] font-semibold px-12 py-4 rounded-xl flex items-center justify-center gap-3 text-lg shadow-lg hover:shadow-xl transition-shadow duration-200"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 12.713l-11.985-9.713h23.97l-11.985 9.713zm0 2.574l-12-9.725v15.438h24v-15.438l-12 9.725z"/>
                </svg>
                info@lisboadevoluta.org
              </Button>
            </div>
          </section>

          {/* Follow Us Section */}
          <section className="flex flex-col items-center gap-3 pt-3 pb-8 px-6 w-full">
            <div className="flex flex-col items-center gap-6 max-w-[342px] w-full">
              <Button
                onClick={() => window.open('https://instagram.com', '_blank')}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-['Work_Sans',Helvetica] font-semibold px-12 py-4 rounded-xl flex items-center justify-center gap-3 text-lg shadow-lg hover:shadow-xl transition-shadow duration-200"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                {t.followUsTitle}
              </Button>
            </div>
          </section>

          {/* Partners section */}
          <section className="flex flex-col items-center gap-6 pt-12 pb-44 px-6 w-full bg-amber-50">
            <div className="flex flex-col items-center gap-2">
              <h2 className="font-['Work_Sans',Helvetica] font-bold text-2xl text-center tracking-[0.12px] leading-[32px] text-black">
                {t.ourPartnersTitle}
              </h2>
              <p className="font-['Work_Sans',Helvetica] font-normal text-base text-center tracking-[0.08px] leading-6 text-gray-600">
                {t.organizationsSupporting}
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
              onClick={handleContributeClick}
            >
              <span className="[font-family:'Work_Sans',Helvetica] font-bold text-colors-black text-lg text-center tracking-[0] leading-normal whitespace-nowrap">
                {t.contributeButton}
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
    </LanguageProvider>
  );
};