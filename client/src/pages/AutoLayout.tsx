import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ContactSection } from "./sections/ContactSection";
import { ContributeRuinSection } from "./sections/ContributeRuinSection";
import { DataOverviewSection } from "./sections/DataOverviewSection";
import { ImportanceSection } from "./sections/ImportanceSection";
import { MapSection } from "./sections/MapSection";
import { ProjectDescriptionSection } from "./sections/ProjectDescriptionSection";

export const AutoLayout = (): JSX.Element => {
  

  // Map pins data
  const mapPins = [
    { id: 1, top: "217px", left: "161px" },
    { id: 2, top: "155px", left: "66px" },
    { id: 3, top: "60px", left: "337px" },
  ];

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

          <DataOverviewSection />

          {/* Map section with pins */}
          <div className="relative w-full h-[440px] bg-[url(/figmaAssets/google-maps.png)] bg-[100%_100%]">
            {mapPins.map((pin) => (
              <img
                key={pin.id}
                className={`absolute w-[53px] h-[53px] top-[${pin.top}] left-[${pin.left}] object-cover`}
                alt="Map pin"
                src="/figmaAssets/map-pin-6.png"
              />
            ))}
          </div>

          <MapSection />
          <ContactSection />
          <ContributeRuinSection />

          {/* Partners section */}
          <section className="flex flex-col items-center gap-6 pt-12 pb-32 px-6 w-full bg-amber-50">
            <div className="flex flex-col items-center gap-2">
              <h2 className="font-['Work_Sans',Helvetica] font-bold text-2xl text-center tracking-[0.12px] leading-[32px] text-black">
                Our partners
              </h2>
              <p className="font-['Work_Sans',Helvetica] font-normal text-base text-center tracking-[0.08px] leading-6 text-gray-600">
                Organizations supporting our mission
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full max-w-[342px]">
              <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
                <CardContent className="flex flex-col items-center gap-3 p-6">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">🏠</span>
                  </div>
                  <span className="font-['Work_Sans',Helvetica] font-semibold text-sm text-center text-black">
                    Habitat III
                  </span>
                </CardContent>
              </Card>

              <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
                <CardContent className="flex flex-col items-center gap-3 p-6">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">♻️</span>
                  </div>
                  <span className="font-['Work_Sans',Helvetica] font-semibold text-sm text-center text-black">
                    Zero Waste Lisboa
                  </span>
                </CardContent>
              </Card>

              <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
                <CardContent className="flex flex-col items-center gap-3 p-6">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">🏛️</span>
                  </div>
                  <span className="font-['Work_Sans',Helvetica] font-semibold text-sm text-center text-black">
                    Cidadãos Ativos
                  </span>
                </CardContent>
              </Card>

              <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
                <CardContent className="flex flex-col items-center gap-3 p-6">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">🏛️</span>
                  </div>
                  <span className="font-['Work_Sans',Helvetica] font-semibold text-sm text-center text-black">
                    SOS Património
                  </span>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>

        {/* Fixed contribute button */}
        <Card className="w-[327px] fixed top-[770px] left-1/2 transform -translate-x-1/2 bg-[#ffbc12] rounded-lg overflow-hidden border-2 border-solid border-[#18191f] shadow-[0px_16px_16px_6px_#0c0c0d1a]">
          <CardContent className="flex items-center justify-center p-4">
            <Button
              variant="ghost"
              className="h-auto p-0 bg-transparent hover:bg-transparent"
            >
              <span className="[font-family:'Work_Sans',Helvetica] font-bold text-colors-black text-lg text-center tracking-[0] leading-normal whitespace-nowrap">
                CONTRIBUTE RUIN
              </span>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
