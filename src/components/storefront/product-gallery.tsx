"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { shouldBypassImageOptimization } from "@/lib/image-delivery";

interface ProductGalleryProps {
  images: {
    url: string;
    alt: string;
    mediaType: string;
  }[];
}

export function ProductGallery({ images }: ProductGalleryProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[3/4] items-center justify-center rounded-sm bg-accent text-muted">
        No images available
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-sm bg-accent" ref={emblaRef}>
        <div className="flex">
          {images.map((img, i) => {
            const distance = Math.abs(i - selectedIndex);
            const wrappedDistance = Math.min(distance, images.length - distance);
            const shouldLoad = wrappedDistance <= 1;

            return (
              <div key={i} className="relative min-w-0 flex-[0_0_100%]">
                <div className="relative aspect-[3/4]">
                  {!shouldLoad ? null : img.mediaType === "video" ? (
                    <video
                      src={img.url}
                      aria-label={img.alt}
                      className="absolute inset-0 h-full w-full bg-black object-contain"
                      controls
                      muted
                      playsInline
                      preload={i === selectedIndex ? "metadata" : "none"}
                    />
                  ) : (
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      unoptimized={shouldBypassImageOptimization(img.url)}
                      className="object-cover"
                      priority={i === 0}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {images.length > 1 && (
          <>
            <Button
              variant="outline"
              size="icon"
              type="button"
              aria-label="Previous media"
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm border-none hover:bg-white text-foreground rounded-full h-10 w-10 shadow-sm"
              onClick={scrollPrev}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              type="button"
              aria-label="Next media"
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm border-none hover:bg-white text-foreground rounded-full h-10 w-10 shadow-sm"
              onClick={scrollNext}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex justify-center gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              className={`h-1.5 transition-all duration-300 rounded-full ${
                i === selectedIndex ? "w-6 bg-primary" : "w-1.5 bg-border hover:bg-primary/50"
              }`}
              onClick={() => emblaApi?.scrollTo(i)}
              aria-label={`Go to media ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
