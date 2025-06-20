import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "../../contexts/LanguageContext";

export const ImportanceSection = (): JSX.Element => {
  const { t } = useLanguage();

  return (
    <Card className="border-none shadow-none w-full">
      <CardContent className="flex flex-col items-center gap-4 py-8 px-6">
        <p className="font-['Work_Sans',Helvetica] font-normal text-base text-center tracking-[0.08px] leading-6 text-gray-600 max-w-[60ch] mx-auto">
              {t('importance.subtitle')}
            </p>
        <p className="font-normal text-lg text-center tracking-[0.54px] leading-[27px] text-black font-['Work_Sans',Helvetica]">
          <span className="tracking-[0.10px]">
            {t('home.importance.text')}{" "}
          </span>
          <span className="font-semibold tracking-[0.10px]">
            {t('home.importance.highlight')}
          </span>
        </p>
      </CardContent>
    </Card>
  );
};