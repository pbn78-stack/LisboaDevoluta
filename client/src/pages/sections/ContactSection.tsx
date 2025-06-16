import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "../../contexts/LanguageContext";

export const ContactSection = (): JSX.Element => {
  const { t } = useLanguage();
  
  // Data for the ruin criteria list
  const ruinCriteriaKeys = [
    "ruin.criteria.boarded",
    "ruin.criteria.no.warning",
    "ruin.criteria.one.wall",
    "ruin.criteria.no.residents",
  ];

  return (
    <Card className="w-full rounded-2xl bg-white">
      <CardContent className="flex flex-col gap-4 p-6 py-12">
        <div className="flex flex-col gap-4 w-full">
          <h3 className="font-['Work_Sans',Helvetica] font-bold text-xl tracking-[0.12px] leading-[27px] text-black">
            {t('ruin.criteria.title')}
          </h3>

          <ul className="font-['Work_Sans',Helvetica] font-normal text-base tracking-[0.48px] leading-[27px] text-black list-disc pl-5">
            {ruinCriteriaKeys.map((criterionKey, index) => (
              <li key={index}>{t(criterionKey)}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
