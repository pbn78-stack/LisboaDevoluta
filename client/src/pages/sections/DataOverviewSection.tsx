import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const DataOverviewSection = (): JSX.Element => {
  // Data for the cards to enable mapping
  const overviewData = [
    {
      id: 1,
      icon: "/figmaAssets/frame.svg",
      value: "1.217",
      description: "marked buildings",
      alt: "Frame",
    },
    {
      id: 2,
      icon: "/figmaAssets/frame-1.svg",
      value: "6.085",
      description: "potential residents",
      alt: "Frame",
    },
    {
      id: 3,
      icon: "/figmaAssets/ic-baseline-co2.svg",
      value: "57.199t",
      description: "of saved CO2",
      alt: "Ic baseline",
    },
  ];

  return (
    <section className="flex flex-col items-start gap-2.5 pb-8">
      <div className="flex w-full justify-between gap-4">
        {overviewData.map((item) => (
          <Card
            key={item.id}
            className="flex flex-col w-[111px] h-[166px] items-center border-[1.5px] border-[#00000033] rounded-lg bg-white"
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
        ))}
      </div>
    </section>
  );
};
