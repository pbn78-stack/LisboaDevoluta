import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export const MapSection = (): JSX.Element => {
  return (
    <section className="flex flex-col w-full py-8 px-6 gap-6">
      <Card className="border-none shadow-none">
        <CardContent className="p-0 pb-6">
          <div className="flex flex-col gap-4">
            <h2 className="font-work-sans font-bold text-xl tracking-[0.12px] leading-[27px] text-black">
              Why is this project important?
            </h2>

            <div className="flex flex-col gap-4">
              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                This project aims at
                <span className="font-bold">
                  {" "}
                  mapping all dilapidated buildings
                </span>{" "}
                in Lisbon city, estimate how many people could live in them, and
                how much CO₂ could be saved through restoration.{" "}
                <span className="font-bold">All data will be made public</span>{" "}
                to support actions by municipalities and organizations.
              </p>

              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                Lisbon&apos;s <span className="font-bold">housing crisis</span>{" "}
                has been <span className="font-bold">critical for years</span>.
                While most attention goes to{" "}
                <span className="font-bold">Airbnb</span> and{" "}
                <span className="font-bold">short-term rentals</span>, freeing
                up those units offers only a short-term fix.
              </p>

              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                <span className="font-bold">
                  Reconstructing abandoned buildings
                </span>
                , however, could be part of a{" "}
                <span className="font-bold">long-term solution</span>
                —especially if supported by policy changes.
              </p>

              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                Today, the{" "}
                <span className="font-bold">
                  municipality lacks a clear picture
                </span>{" "}
                of the problem and instead promotes{" "}
                <span className="font-bold">mass construction</span> on the
                outskirts—destroying ecosystems, increasing flood risks, and
                offering high-priced housing{" "}
                <span className="font-bold">
                  that doesn&apos;t serve average citizens
                </span>
                .
              </p>

              <p className="font-work-sans text-base tracking-[0.08px] leading-6 text-black">
                {/* Empty paragraph preserved from original code */}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};
