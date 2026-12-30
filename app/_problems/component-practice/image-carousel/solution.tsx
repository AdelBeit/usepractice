import { useState } from "react";

export type Slide = { id: string; caption: string; color: string };

export function ImageCarousel({ slides }: { slides: Slide[] }) {
   const [index, setIndex] = useState(0);
   const slide = slides[index];

   return (
      <div className="grid gap-2">
         <div className="p-8 text-white" style={{ backgroundColor: slide.color }}>
            {slide.caption}
         </div>
         <div className="flex gap-2">
            <button type="button" onClick={() => setIndex((index - 1 + slides.length) % slides.length)}>
               Previous
            </button>
            <button type="button" onClick={() => setIndex((index + 1) % slides.length)}>
               Next
            </button>
         </div>
         <p>
            Slide {index + 1} of {slides.length}
         </p>
         <div className="flex gap-2">
            {slides.map((item, i) => (
               <button
                  key={item.id}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => setIndex(i)}
               >
                  •
               </button>
            ))}
         </div>
      </div>
   );
}
