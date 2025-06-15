import React, { useState, useEffect } from "react";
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
      image: "/figmaAssets/image.png",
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

  const [api, setApi] = useState(null);
  const [autoPlayCompleted, setAutoPlayCompleted] = useState(false);

  useEffect(() => {
    if (!api || autoPlayCompleted) {
      return;
    }

    let currentSlide = 0;
    const totalSlides = carouselItems.length;

    const autoPlay = () => {
      if (currentSlide < totalSlides - 1) {
        setTimeout(() => {
          api.scrollNext();
          currentSlide++;
          autoPlay();
        }, 1800); // Stay for 1800ms
      } else {
        // After showing all slides, go back to first slide and stop
        setTimeout(() => {
          api.scrollTo(0);
          setAutoPlayCompleted(true);
        }, 1800);
      }
    };

    // Start autoplay after a brief delay
    const timer = setTimeout(() => {
      autoPlay();
    }, 1800);

    return () => clearTimeout(timer);
  }, [api, autoPlayCompleted, carouselItems.length]);

  useEffect(() => {
    if (!api) {
      return;
    }

    const handleSelect = () => {
      const currentIndex = api.selectedScrollSnap();
      const totalSlides = carouselItems.length;

      // Check if we're at the last slide and need to loop to first
      if (currentIndex === totalSlides - 1) {
        api.on('pointerUp', () => {
          setTimeout(() => {
            if (api.selectedScrollSnap() === totalSlides - 1) {
              api.scrollTo(0);
            }
          }, 100);
        });
      }

      // Check if we're at the first slide and need to loop to last
      if (currentIndex === 0) {
        api.on('pointerUp', () => {
          setTimeout(() => {
            if (api.selectedScrollSnap() === 0) {
              api.scrollTo(totalSlides - 1);
            }
          }, 100);
        });
      }
    };

    api.on('select', handleSelect);

    return () => {
      api.off('select', handleSelect);
    };
  }, [api, carouselItems.length]);

  return (
    <section className="w-full py-8">
      <Carousel 
        className="w-full max-w-5xl mx-auto"
        setApi={setApi}
        opts={{
          duration: 500, // 500ms transition duration
          loop: true, // Enable infinite loop
        }}
      >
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