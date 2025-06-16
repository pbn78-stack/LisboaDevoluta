import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "react-i18next";

export const MapSection = (): JSX.Element => {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col w-full py-8 px-6 gap-6">
      <Card className="border-none shadow-none">
        <CardContent className="p-0 pb-6">
          <div className="flex flex-col gap-4">
            <h2 className="font-work-sans font-bold text-xl tracking-[0.12px] leading-[27px] text-black">
              {t.whyImportant}
            </h2>

            <div className="flex flex-col gap-4">
              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                {t.importanceText1}
              </p>

              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                {t.importanceText2}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};