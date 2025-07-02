
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "../../contexts/LanguageContext";

export const HowToSpotARuin = (): JSX.Element => {
  const { t } = useLanguage();
  
  // Data for the ruin criteria with icons
  const ruinCriteriaItems = [
    {
      textKey: "ruin.criteria.boarded",
      icon: "/figmaAssets/door.png"
    },
    {
      textKey: "ruin.criteria.no.warning", 
      icon: "/figmaAssets/warning.png"
    },
    {
      textKey: "ruin.criteria.one.wall",
      icon: "/figmaAssets/ph_wall.png"
    },
    {
      textKey: "ruin.criteria.no.residents",
      icon: "/figmaAssets/ghost.png"
    }
  ];

  return (
    <section className="flex flex-col w-full py-8 px-6 gap-6 pt-[24px] pb-[24px]">
      <Card className="w-full rounded-2xl bg-white border-none shadow-sm">
        <CardContent className="flex flex-col gap-6 p-6 py-8">
          <h2 className="font-['Work_Sans',Helvetica] font-bold text-xl tracking-[0.12px] leading-[27px] text-black">
            {t('ruin.criteria.title')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ruinCriteriaItems.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-6 h-6 flex-shrink-0">
                  <img 
                    src={item.icon} 
                    alt="" 
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="font-['Work_Sans',Helvetica] font-normal text-base tracking-[0.08px] leading-6 text-black">
                  {t(item.textKey)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
};
