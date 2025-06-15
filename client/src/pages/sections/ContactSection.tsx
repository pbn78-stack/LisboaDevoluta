import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export const ContactSection = (): JSX.Element => {
  // Data for the ruin criteria list
  const ruinCriteria = [
    "Boarded windows and doors",
    "No construction warning",
    "Sometimes just one wall standing",
    "No residents",
  ];

  return (
    <Card className="w-full rounded-2xl bg-gray-100">
      <CardContent className="flex flex-col gap-4 p-6 py-12">
        <div className="flex flex-col gap-4 w-full">
          <h3 className="font-['Work_Sans',Helvetica] font-bold text-xl tracking-[0.12px] leading-[27px] text-black">
            What can be considered a ruin?
          </h3>

          <ul className="font-['Work_Sans',Helvetica] font-normal text-base tracking-[0.48px] leading-[27px] text-black list-disc pl-5">
            {ruinCriteria.map((criterion, index) => (
              <li key={index}>{criterion}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
