import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ApprovedBuilding {
  id: string;
  residents: number;
  co2Saved: number;
}

export const DataOverviewSection = (): JSX.Element => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [showSecondTooltip, setShowSecondTooltip] = useState(false);
  const [showThirdTooltip, setShowThirdTooltip] = useState(false);

  // Sample approved buildings data - this would come from your backend/state management
  const approvedBuildings: ApprovedBuilding[] = [
    // Currently empty as no buildings are approved yet
    // Example structure:
    // { id: "1", residents: 25, co2Saved: 120 },
    // { id: "2", residents: 18, co2Saved: 95 }
  ];

  // Calculate totals from approved buildings
  const calculatedData = useMemo(() => {
    const totalBuildings = approvedBuildings.length;
    const totalResidents = approvedBuildings.reduce((sum, building) => sum + building.residents, 0);
    const totalCo2Saved = approvedBuildings.reduce((sum, building) => sum + building.co2Saved, 0);

    return {
      markedBuildings: totalBuildings.toLocaleString(),
      potentialResidents: totalResidents.toLocaleString(),
      co2Saved: `${totalCo2Saved}t`
    };
  }, [approvedBuildings]);

  // Data for the cards to enable mapping
  const overviewData = [
    {
      id: 1,
      icon: "/figmaAssets/frame.svg",
      value: calculatedData.markedBuildings,
      description: "marked buildings",
      alt: "Frame",
    },
    {
      id: 2,
      icon: "/figmaAssets/frame-1.svg",
      value: calculatedData.potentialResidents,
      description: "potential residents",
      alt: "Frame",
    },
    {
      id: 3,
      icon: "/figmaAssets/ic-baseline-co2.svg",
      value: calculatedData.co2Saved,
      description: "of saved CO2",
      alt: "Ic baseline",
    },
  ];

  return (
    <TooltipProvider>
      <section className="flex flex-col items-start gap-2.5 pb-8">
        <div className="flex w-full justify-between gap-4">
          {overviewData.map((item, index) => (
            index === 0 ? (
              <Tooltip key={item.id} open={showTooltip}>
                <TooltipTrigger asChild>
                  <Card
                    className="flex flex-col w-[111px] h-[166px] items-center border-[1.5px] border-[#00000033] rounded-lg bg-white cursor-pointer"
                    onClick={() => setShowTooltip(!showTooltip)}
                  >
                    <CardContent className="flex flex-col items-center h-full p-0 pt-3">
                      <img className="w-8 h-8" alt={item.alt} src={item.icon} />

                      <div className="flex flex-col items-center gap-0.5 w-full flex-grow justify-center">
                        <div className="font-medium text-black text-xl text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica]">
                          {item.value}
                        </div>

                        <div className="font-medium text-[#000000ab] text-sm text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica]">
                          {item.description}
                        </div>
                      </div>

                      <Button
                        variant="link"
                        className="p-0 h-auto font-medium text-[#2d2d2e] text-sm text-center tracking-[0.10px] leading-5 underline font-['Work_Sans',Helvetica] mb-3"
                      >
                        Methodology
                      </Button>
                    </CardContent>
                  </Card>
                </TooltipTrigger>
                <TooltipContent 
                  side="bottom" 
                  className="max-w-[350px] p-6 bg-white border border-gray-200 rounded-2xl shadow-lg"
                  onPointerDownOutside={() => setShowTooltip(false)}
                >
                  <div className="text-gray-800">
                    <h3 className="font-bold text-lg mb-3 text-black">Users marked {calculatedData.markedBuildings} buildings</h3>
                    <p className="text-sm leading-relaxed mb-4">
                      Each marked building requires verification by our project team to ensure accurate data.
                    </p>
                    <button 
                      className="text-sm font-medium underline text-gray-700 hover:text-gray-900"
                      onClick={() => setShowTooltip(false)}
                    >
                      Okay, got it!
                    </button>
                  </div>
                </TooltipContent>
              </Tooltip>
            ) : index === 1 ? (
              <Tooltip key={item.id} open={showSecondTooltip}>
                <TooltipTrigger asChild>
                  <Card
                    className="flex flex-col w-[111px] h-[166px] items-center border-[1.5px] border-[#00000033] rounded-lg bg-white cursor-pointer"
                    onClick={() => setShowSecondTooltip(!showSecondTooltip)}
                  >
                    <CardContent className="flex flex-col items-center h-full p-0 pt-3">
                      <img className="w-8 h-8" alt={item.alt} src={item.icon} />

                      <div className="flex flex-col items-center gap-0.5 w-full flex-grow justify-center">
                        <div className="font-medium text-black text-xl text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica]">
                          {item.value}
                        </div>

                        <div className="font-medium text-[#000000ab] text-sm text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica]">
                          {item.description}
                        </div>
                      </div>

                      <Button
                        variant="link"
                        className="p-0 h-auto font-medium text-[#2d2d2e] text-sm text-center tracking-[0.10px] leading-5 underline font-['Work_Sans',Helvetica] mb-3"
                      >
                        Methodology
                      </Button>
                    </CardContent>
                  </Card>
                </TooltipTrigger>
                <TooltipContent 
                  side="bottom" 
                  className="max-w-[350px] p-6 bg-white border border-gray-200 rounded-2xl shadow-lg"
                  onPointerDownOutside={() => setShowSecondTooltip(false)}
                >
                  <div className="text-gray-800">
                    <h3 className="font-bold text-lg mb-3 text-black">Estimated Residents</h3>
                    <p className="text-sm leading-relaxed mb-4">
                      The {calculatedData.potentialResidents} residents could be living in these buildings. We calculate it by approximating household size and the number of apartments in each building, using local averages and data from nearby buildings.
                    </p>
                    <button 
                      className="text-sm font-medium underline text-gray-700 hover:text-gray-900"
                      onClick={() => setShowSecondTooltip(false)}
                    >
                      Okay, got it!
                    </button>
                  </div>
                </TooltipContent>
              </Tooltip>
            ) : (
              <Tooltip key={item.id} open={showThirdTooltip}>
                <TooltipTrigger asChild>
                  <Card
                    className="flex flex-col w-[111px] h-[166px] items-center border-[1.5px] border-[#00000033] rounded-lg bg-white cursor-pointer"
                    onClick={() => setShowThirdTooltip(!showThirdTooltip)}
                  >
                    <CardContent className="flex flex-col items-center h-full p-0 pt-3">
                      <img className="w-9 h-9" alt={item.alt} src={item.icon} />

                      <div className="flex flex-col items-center gap-0.5 w-full flex-grow justify-center">
                        <div className="font-medium text-black text-xl text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica]">
                          {item.value}
                        </div>

                        <div className="font-medium text-[#000000ab] text-sm text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica]">
                          <div>of saved</div>
                          <div>CO₂</div>
                        </div>
                      </div>

                      <Button
                        variant="link"
                        className="p-0 h-auto font-medium text-[#2d2d2e] text-sm text-center tracking-[0.10px] leading-5 underline font-['Work_Sans',Helvetica] mb-3"
                      >
                        Methodology
                      </Button>
                    </CardContent>
                  </Card>
                </TooltipTrigger>
                <TooltipContent 
                  side="bottom" 
                  className="max-w-[350px] p-6 bg-white border border-gray-200 rounded-2xl shadow-lg"
                  onPointerDownOutside={() => setShowThirdTooltip(false)}
                >
                  <div className="text-gray-800">
                    <h3 className="font-bold text-lg mb-3 text-black">Why Restoration Saves CO₂</h3>
                    <p className="text-sm leading-relaxed mb-4">
                      Restoring buildings, instead constructing new ones, can save thousands of tons of CO₂ by reusing materials and infrastructure. The total shown is the sum of CO₂ savings estimated by our admin team for each approved building based on its condition and restoration potential.
                    </p>
                    <button 
                      className="text-sm font-medium underline text-gray-700 hover:text-gray-900"
                      onClick={() => setShowThirdTooltip(false)}
                    >
                      Okay, got it!
                    </button>
                  </div>
                </TooltipContent>
              </Tooltip>
            )
          ))}
        </div>
      </section>
    </TooltipProvider>
  );
};