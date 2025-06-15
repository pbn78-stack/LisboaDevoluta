import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export const ContributeRuinSection = (): JSX.Element => {
  return (
    <Card className="border-none shadow-none w-full py-8">
      <CardContent className="flex flex-col items-center gap-4 p-0">
        <h2 className="font-bold text-[20px] text-center tracking-[0.60px] [font-family:'Work_Sans',Helvetica] text-black">
          CONTACT US
        </h2>

        <div className="flex flex-col items-center justify-center gap-4 w-full max-w-[342px]">
          <img
            className="h-10 w-10"
            src="/figmaAssets/Instagram.png"
            alt="Instagram"
          />
          <p className="[font-family:'Work_Sans',Helvetica] font-normal text-black text-[16px] text-center tracking-[0.36px] leading-[27px] w-full">
            info@lisboadevoluta.org
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
