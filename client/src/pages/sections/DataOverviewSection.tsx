import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useLanguage } from "../../contexts/LanguageContext";

interface ApprovedBuilding {
  id: string;
  residents: number;
  co2Saved: number;
}

interface DataOverviewSectionProps {
  approvedBuildings?: ApprovedBuilding[];
}

export const DataOverviewSection = ({ approvedBuildings = [] }: DataOverviewSectionProps): JSX.Element => {
  const { t } = useLanguage();
  const [showTooltip, setShowTooltip] = useState(false);
  const [showSecondTooltip, setShowSecondTooltip] = useState(false);
  const [showThirdTooltip, setShowThirdTooltip] = useState(false);

  // Debug when props change
  React.useEffect(() => {
    console.log('DataOverviewSection: Props changed, approvedBuildings:', approvedBuildings);
    console.log('DataOverviewSection: approvedBuildings type:', typeof approvedBuildings);
    console.log('DataOverviewSection: approvedBuildings.length:', approvedBuildings?.length);
    console.log('DataOverviewSection: approvedBuildings array:', JSON.stringify(approvedBuildings, null, 2));
  }, [approvedBuildings]);

  // Calculate totals from approved buildings
  const calculatedData = useMemo(() => {
    console.log('DataOverviewSection: Calculating data from approvedBuildings:', approvedBuildings);
    console.log('DataOverviewSection: approvedBuildings.length:', approvedBuildings.length);
    console.log('DataOverviewSection: approvedBuildings array:', JSON.stringify(approvedBuildings, null, 2));

    const totalBuildings = approvedBuildings.length + 11;
    const totalResidents = approvedBuildings.reduce((sum, building) => {
      console.log('Building residents:', building.residents, 'Type:', typeof building.residents);
      return sum + (building.residents || 0);
    }, 0);
    const totalCo2Saved = approvedBuildings.reduce((sum, building) => {
      console.log('Building co2Saved:', building.co2Saved, 'Type:', typeof building.co2Saved);
      return sum + (building.co2Saved || 0);
    }, 0);

    const result = {
      markedBuildings: totalBuildings.toLocaleString(),
      potentialResidents: totalResidents.toLocaleString(),
      co2Saved: `${totalCo2Saved}t`
    };
    console.log('DataOverviewSection: Calculated result:', result);
    return result;
  }, [approvedBuildings]);

  // Data for the cards to enable mapping
  const overviewData = [
    {
      id: 1,
      icon: "/figmaAssets/frame.svg",
      value: calculatedData.markedBuildings,
      descriptionKey: "data.marked_buildings",
      alt: "Frame",
      isAnimating: false
    },
    {
      id: 2,
      icon: "/figmaAssets/frame-1.svg",
      value: calculatedData.potentialResidents,
      descriptionKey: "data.potential_residents",
      alt: "Frame",
      isAnimating: false
    },
    {
      id: 3,
      icon: "/figmaAssets/ic-baseline-co2.svg",
      value: calculatedData.co2Saved,
      descriptionKey: "data.saved_co2",
      alt: "Ic baseline",
      isAnimating: false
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
                        <div className={`font-medium text-black text-xl text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica] ${item.isAnimating ? 'transition-all duration-100' : ''}`}>
                          {item.value}
                        </div>

                        <div className="font-medium text-[#000000ab] text-sm text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica]">
                          {t(item.descriptionKey)}
                        </div>
                      </div>

                      <Button
                        variant="link"
                        className="p-0 h-auto font-medium text-[#2d2d2e] text-sm text-center tracking-[0.10px] leading-5 underline font-['Work_Sans',Helvetica] mb-3"
                      >
                        {t('data.methodology')}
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
                    <h3 className="font-bold text-lg mb-3 text-black">{t('data.tooltip.buildings.title').replace('{count}', calculatedData.markedBuildings)}</h3>
                    <p className="text-sm leading-relaxed mb-4">
                      {t('data.tooltip.buildings.text')}
                    </p>
                    <button 
                      className="text-sm font-medium underline text-gray-700 hover:text-gray-900"
                      onClick={() => setShowTooltip(false)}
                    >
                      {t('data.tooltip.buildings.dismiss')}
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
                        <div className={`font-medium text-black text-xl text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica] ${item.isAnimating ? 'transition-all duration-100' : ''}`}>
                          {item.value}
                        </div>

                        <div className="font-medium text-[#000000ab] text-sm text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica]">
                          {t(item.descriptionKey)}
                        </div>
                      </div>

                      <Button
                        variant="link"
                        className="p-0 h-auto font-medium text-[#2d2d2e] text-sm text-center tracking-[0.10px] leading-5 underline font-['Work_Sans',Helvetica] mb-3"
                      >
                        {t('data.methodology')}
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
                    <h3 className="font-bold text-lg mb-3 text-black">{t('data.tooltip.residents.title')}</h3>
                    <p className="text-sm leading-relaxed mb-4">
                      {t('data.tooltip.residents.text').replace('{count}', calculatedData.potentialResidents)}
                    </p>
                    <button 
                      className="text-sm font-medium underline text-gray-700 hover:text-gray-900"
                      onClick={() => setShowSecondTooltip(false)}
                    >
                      {t('data.tooltip.residents.dismiss')}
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
                        <div className={`font-medium text-black text-xl text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica] ${item.isAnimating ? 'transition-all duration-100' : ''}`}>
                          {item.value}
                        </div>

                        <div className="font-medium text-[#000000ab] text-sm text-center tracking-[0.10px] leading-5 font-['Work_Sans',Helvetica]">
                          {t(item.descriptionKey)}
                        </div>
                      </div>

                      <Button
                        variant="link"
                        className="p-0 h-auto font-medium text-[#2d2d2e] text-sm text-center tracking-[0.10px] leading-5 underline font-['Work_Sans',Helvetica] mb-3"
                      >
                        {t('data.methodology')}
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
                    <h3 className="font-bold text-lg mb-3 text-black">{t('data.tooltip.co2.title')}</h3>
                    <p className="text-sm leading-relaxed mb-4">
                      {t('data.tooltip.co2.text')}
                    </p>
                    <button 
                      className="text-sm font-medium underline text-gray-700 hover:text-gray-900"
                      onClick={() => setShowThirdTooltip(false)}
                    >
                      {t('data.tooltip.co2.dismiss')}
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