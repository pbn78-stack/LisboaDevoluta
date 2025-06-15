import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export const ImportanceSection = (): JSX.Element => {
  return (
    <Card className="border-none shadow-none w-full">
      <CardContent className="flex flex-col items-center gap-4 py-8 px-6">
        <p className="font-normal text-lg text-center tracking-[0.54px] leading-[27px] text-black font-['Work_Sans',Helvetica]">
          <span className="tracking-[0.10px]">
            While rents keep rising, there are thousands of crumbling empty
            buildings across Lisbon city.{" "}
          </span>
          <span className="font-semibold tracking-[0.10px]">
            Let&apos;s map them to drive the change!
          </span>
        </p>
      </CardContent>
    </Card>
  );
};
