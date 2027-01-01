"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Slide = { id: string; caption: string; color: string };
type ImageCarouselProps = { slides: Slide[] };

const SLIDES: Slide[] = [
   { id: "a", caption: "Sunrise", color: "#f59e0b" },
   { id: "b", caption: "Forest", color: "#16a34a" },
   { id: "c", caption: "Ocean", color: "#0284c7" },
   { id: "d", caption: "Night", color: "#4338ca" },
];

function Demo({ ImageCarousel }: { ImageCarousel: ComponentType<ImageCarouselProps> }) {
   return (
      <div>
         <ImageCarousel slides={SLIDES} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo ImageCarousel={exported<ComponentType<ImageCarouselProps>>(userModule, "ImageCarousel")} />;
}
