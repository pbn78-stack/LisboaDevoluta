
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export const ProjectDescriptionSection = (): JSX.Element => {
  // Data for carousel items
  const carouselItems = [
    {
      image: "/figmaAssets/screenshot-2025-06-07-123509-1.png",
      caption: "SOME ARE COMMON",
      alt: "Screenshot of a building",
    },
    {
      image: "/figmaAssets/image-21.png",
      caption: "SOME ARE BEAUTIFUL",
      alt: "Image of a building",
    },
    {
      image: "/figmaAssets/business-building-high-quality.png",
      caption: "SOME WERE BUSINESSES",
      alt: "Image of a business building",
    },
    {
      image: "/figmaAssets/1000015747-1.png",
      caption: "SOME ARE JUST WALLS",
      alt: "Element showing a wall",
    },
    {
      image: "/figmaAssets/image-22.png",
      caption: "ALL ARE EMPTY",
      alt: "Image of an empty building",
    },
  ];

  return (
    <section className="w-full py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <Carousel 
          className="w-full"
          opts={{
            align: "start",
            loop: true,
          }}
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {carouselItems.map((item, index) => (
              <CarouselItem key={index} className="pl-2 md:pl-4 basis-full sm:basis-1/2 lg:basis-1/3">
                <Card className="border-0 shadow-none bg-transparent">
                  <CardContent className="p-0">
                    <div className="space-y-4">
                      <div className="aspect-[4/5] w-full overflow-hidden rounded-lg">
                        <img
                          src={item.image}
                          alt={item.alt}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="text-center">
                        <h3 className="text-lg font-bold text-black font-['Work_Sans',sans-serif] tracking-wider">
                          {item.caption}
                        </h3>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4 bg-white/80 hover:bg-white" />
          <CarouselNext className="right-4 bg-white/80 hover:bg-white" />
        </Carousel>
      </div>
    </section>
  );
};
