import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

export const ContributeRuinSection = (): JSX.Element => {
  const navigate = useNavigate();

  const handleContributeClick = () => {
    navigate("/mark-location");
  };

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
        <Button 
              onClick={handleContributeClick}
              className="bg-black hover:bg-gray-800 text-white font-['Work_Sans',Helvetica] font-bold text-base tracking-[0.08px] leading-6 px-8 py-3 rounded-full"
            >
              Add a ruin
            </Button>
      </CardContent>
    </Card>
  );
};