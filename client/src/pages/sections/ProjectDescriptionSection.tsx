import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useLanguage } from "../../contexts/LanguageContext";

export const ProjectDescriptionSection = (): JSX.Element => {
  const { t } = useLanguage();

  // Data for carousel items
  const carouselItems = [
    {
      image: "/figmaAssets/screenshot-2025-06-07-123509-1.png",
      captionKey: "carousel.some.common",
      alt: "Screenshot of a building",
    },
    {
      image: "/figmaAssets/image-21.png",
      captionKey: "carousel.some.beautiful",
      alt: "Image of a building",
    },
    {
      image: "/figmaAssets/unnamed.jpg",
      captionKey: "carousel.some.businesses",
      alt: "Image of a business building",
    },
    {
      image: "/figmaAssets/1000015747-1.png",
      captionKey: "carousel.some.walls",
      alt: "Element showing a wall",
    },
    {
      image: "/figmaAssets/image-22.png",
      captionKey: "carousel.all.empty",
      alt: "Image of an empty building",
    },
  ];

  return (
    <section className="flex flex-col items-center gap-6 pt-8 pb-8 px-6 w-full">
      <div className="flex flex-col items-center gap-6 max-w-[342px] md:max-w-md lg:max-w-[66ch] w-full">
        <Carousel className="w-full max-w-5xl mx-auto" opts={{ loop: true }}>
          <CarouselContent>
            {carouselItems.map((item, index) => (
              <CarouselItem key={index} className="basis-full">
                <div className="p-1">
                  <Card className="border-none shadow-none">
                    <CardContent className="flex flex-col items-center p-0">
                      <div className="relative w-[267px] h-[300px] overflow-hidden rounded-lg">
                        <img
                          src={item.image}
                          alt={item.alt}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                      <div className="mt-4 mb-2 font-bold text-lg text-center font-['Work_Sans',Helvetica]">
                        {t(item.captionKey)}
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
      </div>
    </section>
  );
};