
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useLanguage } from "../../contexts/LanguageContext";

export const HowToSpotARuin = (): JSX.Element => {
  const { t } = useLanguage();
  
  // Data for the ruin criteria with icons
  const ruinCriteriaItems = [
    {
      textKey: "ruin.criteria.boarded",
      icon: "/figmaAssets/door.png"
    },
    {
      textKey: "ruin.criteria.no.warning", 
      icon: "/figmaAssets/warning.png"
    },
    {
      textKey: "ruin.criteria.one.wall",
      icon: "/figmaAssets/ph_wall.png"
    },
    {
      textKey: "ruin.criteria.no.residents",
      icon: "/figmaAssets/ghost.png"
    }
  ];

  return (
    <section className="flex flex-col w-full py-8 px-6 gap-6 pt-[24px] pb-[24px]">
      <Card className="w-full rounded-2xl bg-white border-none shadow-sm">
        <CardContent className="flex flex-col gap-6 p-6 py-8">
          <h2 className="font-['Work_Sans',Helvetica] font-bold text-xl tracking-[0.12px] leading-[27px] text-black">
            {t('ruin.criteria.title')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ruinCriteriaItems.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-6 h-6 flex-shrink-0">
                  <img 
                    src={item.icon} 
                    alt="" 
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="font-['Work_Sans',Helvetica] font-normal text-base tracking-[0.08px] leading-6 text-black">
                  {t(item.textKey)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Accordion sections */}
      <div className="w-full max-w-[66ch] mx-auto">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="why-important" className="border-none">
            <AccordionTrigger className="font-work-sans font-bold text-xl tracking-[0.12px] leading-[27px] text-black hover:no-underline py-6">
              {t('map.importance.title')}
            </AccordionTrigger>
            <AccordionContent className="pb-6">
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
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="how-reconstructing-saves-co2" className="border-none">
            <AccordionTrigger className="font-work-sans font-bold text-xl tracking-[0.12px] leading-[27px] text-black hover:no-underline py-6">
              {t('accordion.co2.title')}
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                Reconstructing <strong>saves massive CO2</strong> compared to new construction. <strong>Reusing existing infrastructure</strong> (roads, pipes, electrical systems) and <strong>building materials</strong> eliminates carbon-heavy processes like mining and cement production. Savings range from <strong>tons to hundreds of tons</strong> per building. Plus, city center locations <strong>reduce commuting emissions</strong> thanks to better public transport versus distant suburbs.
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="regenerative-processes" className="border-none">
            <AccordionTrigger className="font-work-sans font-bold text-xl tracking-[0.12px] leading-[27px] text-black hover:no-underline py-6">
              {t('accordion.regeneration.title')}
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                <strong>Lisbon's rich history</strong> comes with <strong>aging buildings</strong>. Without proper regeneration processes, our <strong>city becomes ruins</strong>. Buildings pass through multiple phases before becoming ruins - at each stage, <strong>targeted incentives could help</strong> owners maintain or rebuild. Current situation prove <strong>regeneration is failing</strong>, and more buildings will crumble yearly <strong>without intervention</strong>. This shrinking housing supply <strong>drives up rents and pushes residents toward expensive suburbs</strong> with longer commutes.
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="floods-ecosystems" className="border-none">
            <AccordionTrigger className="font-work-sans font-bold text-xl tracking-[0.12px] leading-[27px] text-black hover:no-underline py-6">
              {t('accordion.floods.title')}
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                <strong>Without regenerating aging buildings</strong>, Lisbon expands to outskirts 15-20km away, <strong>covering natural flood plains</strong>. This forces rainwater into city sewers that weren't designed for this volume - <strong>causing urban flooding</strong>. Paving over natural habitats <strong>destroys biodiversity</strong> and <strong>eliminates ecosystem</strong> services like flood control and water purification. <strong>Reconstructing</strong> city buildings <strong>preserves these critical natural areas</strong> that regulate water flow and support wildlife around Lisbon.
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="get-data" className="border-none">
            <AccordionTrigger className="font-work-sans font-bold text-xl tracking-[0.12px] leading-[27px] text-black hover:no-underline py-6">
              {t('accordion.data.title')}
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                <strong>Our data is publicly accessible</strong>, but we're concerned about potential misuse by speculative developers that could worsen the housing situation. <strong>Organizations genuinely committed to solving this crisis</strong> can request access by contacting us at <strong>lisboadevolutainfo@gmail.com</strong>. We prioritize partnerships that align with our mission to revitalize abandoned buildings.
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
};
