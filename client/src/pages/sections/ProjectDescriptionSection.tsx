
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export const ProjectDescriptionSection = (): JSX.Element => {
  const { t } = useLanguage();
  
  // Data for carousel items
  const carouselItems = [
    {
      image: "/figmaAssets/screenshot-2025-06-07-123509-1.png",
      caption: t.carouselCaptions.common,
      alt: "Screenshot of a building",
    },
    {
      image: "/figmaAssets/image-21.png",
      caption: t.carouselCaptions.beautiful,
      alt: "Image of a building",
    },
    {
      image: "/figmaAssets/unnamed.jpg",
      caption: t.carouselCaptions.businesses,
      alt: "Image of a business building",
    },
    {
      image: "/figmaAssets/1000015747-1.png",
      caption: t.carouselCaptions.walls,
      alt: "Element showing a wall",
    },
    {
      image: "/figmaAssets/image-22.png",
      caption: t.carouselCaptions.empty,
      alt: "Image of an empty building",
    },
  ];

  return (
    <section className="w-full py-8">
      <Carousel className="w-full max-w-5xl mx-auto" opts={{ loop: true }}>
        <CarouselContent>
          {carouselItems.map((item, index) => (
            <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1">
                <Card className="border-none">
                  <CardContent className="flex flex-col items-center p-0">
                    <div className="relative w-[267px] h-[300px] overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="mt-4 mb-2 font-bold text-lg text-center font-['Work_Sans',Helvetica]">
                      {item.caption}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-0" />
        <CarouselNext className="right-0" />
      </Carousel>
    </section>
  );
};
