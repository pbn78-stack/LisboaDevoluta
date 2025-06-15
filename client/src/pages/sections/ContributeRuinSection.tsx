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
          <svg
            className="h-[21px] w-auto"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <linearGradient id="instagram-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f09433" />
              <stop offset="25%" stopColor="#e6683c" />
              <stop offset="50%" stopColor="#dc2743" />
              <stop offset="75%" stopColor="#cc2366" />
              <stop offset="100%" stopColor="#bc1888" />
            </linearGradient>
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="url(#instagram-gradient)" />
            <path d="m16 11.37a4 4 0 1 1-7.74 0" fill="none" stroke="white" strokeWidth="2" />
            <circle cx="17.5" cy="6.5" r="1.5" fill="white" />
          </svg>
          <p className="[font-family:'Work_Sans',Helvetica] font-normal text-black text-[12px] text-center tracking-[0.36px] leading-[27px] w-full">
            info@lisboadevoluta.org
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
