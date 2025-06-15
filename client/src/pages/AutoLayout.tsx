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
  // Partners data for mapping
  const partners = [
    {
      id: 1,
      src: "/figmaAssets/streamline-interface-presentation-podium-work-desk-notes-company.svg",
      alt: "Streamline interface",
    },
    {
      id: 2,
      src: "/figmaAssets/arcticons-urban-company.svg",
      alt: "Arcticons urban",
    },
    {
      id: 3,
      src: "/figmaAssets/simple-icons-theboringcompany.svg",
      alt: "Simple icons",
    },
    {
      id: 4,
      src: "/figmaAssets/carbon-location-company-filled.svg",
      alt: "Carbon location",
    },
    {
      id: 5,
      src: "/figmaAssets/streamline-interface-presentation-podium-work-desk-notes-company.svg",
      alt: "Streamline interface",
    },
    {
      id: 6,
      src: "/figmaAssets/arcticons-urban-company.svg",
      alt: "Arcticons urban",
    },
  ];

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
          <section className="flex flex-col items-start gap-2.5 pt-8 pb-0 px-0 w-full">
            <div className="flex flex-col w-full max-w-[342px] mx-auto items-center gap-4 pt-4 pb-0 px-0">
              <h3 className="w-full h-6 font-bold text-sm text-center tracking-[0.42px] leading-normal [font-family:'Work_Sans',Helvetica] text-black">
                Partners of the project
              </h3>

              <div className="relative w-[304px] h-6">
                {partners.map((partner, index) => (
                  <img
                    key={partner.id}
                    className={`absolute w-6 h-6 top-0 left-[${index * 14}px]`}
                    alt={partner.alt}
                    src={partner.src}
                  />
                ))}
              </div>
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
