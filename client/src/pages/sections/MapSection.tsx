import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "../../contexts/LanguageContext";

export const MapSection = (): JSX.Element => {
  const { t } = useLanguage();

  return (
    <section className="flex flex-col w-full py-8 px-6 gap-6">
      <Card className="border-none shadow-none">
        <CardContent className="p-0 pb-6">
          <div className="flex flex-col gap-4">
            <h2 className="font-work-sans font-bold text-xl tracking-[0.12px] leading-[27px] text-black">
              {t('map.importance.title')}
            </h2>

            <div className="flex flex-col gap-4">
              <p 
                className="font-work-sans text-base tracking-[0.08px] leading-6 text-black"
                dangerouslySetInnerHTML={{ __html: t('map.importance.para1') }}
              />

              <p 
                className="font-work-sans text-base tracking-[0.08px] leading-6 text-black"
                dangerouslySetInnerHTML={{ __html: t('map.importance.para2') }}
              />

              <p 
                className="font-work-sans text-base tracking-[0.08px] leading-6 text-black"
                dangerouslySetInnerHTML={{ __html: t('map.importance.para3') }}
              />

              <p 
                className="font-work-sans text-base tracking-[0.08px] leading-6 text-black"
                dangerouslySetInnerHTML={{ __html: t('map.importance.para4') }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ruin Criteria Section */}
      <Card className="border-none shadow-none">
        <CardContent className="p-0 pb-6">
          <div className="flex flex-col gap-4">
            <h2 className="font-work-sans font-bold text-xl tracking-[0.12px] leading-[27px] text-black">
              {t('ruin.criteria.title')}
            </h2>

            <ul className="font-work-sans font-normal text-base tracking-[0.08px] leading-6 text-black list-disc pl-5">
              <li>{t('ruin.criteria.boarded')}</li>
              <li>{t('ruin.criteria.no.warning')}</li>
              <li>{t('ruin.criteria.one.wall')}</li>
              <li>{t('ruin.criteria.no.residents')}</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};