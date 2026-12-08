"use client";

import { useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Loader2,
} from "lucide-react";
import { ItemPhoto } from "@/lib/types";
import { photoProxyUrl } from "@/lib/images";

function Slide({
  photo,
  itemName,
  active,
}: {
  photo: ItemPhoto;
  itemName: string | null;
  active: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed || !photo.filePath) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 gap-2 bg-[#18181a]">
        <ImageOff size={36} strokeWidth={1.5} />
        <span className="text-sm font-medium text-zinc-400">
          Photo unavailable
        </span>
      </div>
    );
  }

  return (
    <>
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <Loader2 size={28} className="text-zinc-500 animate-spin" />
        </div>
      )}
      <img
        src={photoProxyUrl(photo.filePath)}
        alt={itemName ?? "Item photo"}
        loading={active ? "eager" : "lazy"}
        draggable={false}
        className={`w-full h-full object-cover transition-opacity duration-200 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
      />
    </>
  );
}

export function PhotoCarousel({
  photos,
  itemName,
}: {
  photos: ItemPhoto[];
  itemName: string | null;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (photos.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 gap-3">
        <ImageOff size={48} strokeWidth={1.5} className="text-zinc-500" />
        <span className="text-base font-medium text-zinc-300">
          No photo uploaded
        </span>
      </div>
    );
  }

  if (photos.length === 1) {
    return (
      <div className="relative w-full h-full">
        <Slide photo={photos[0]} itemName={itemName} active />
      </div>
    );
  }

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;

    const target = Math.max(0, Math.min(index, photos.length - 1));
    track.scrollTo({ left: target * track.clientWidth, behavior: "smooth" });
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;

    const index = Math.round(track.scrollLeft / track.clientWidth);
    setActiveIndex(Math.max(0, Math.min(index, photos.length - 1)));
  };

  return (
    <div className="relative w-full h-full">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex h-full w-full overflow-x-auto snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {photos.map((photo, index) => (
          <div
            key={photo.photoID}
            className="relative min-w-full h-full snap-center shrink-0"
          >
            <Slide
              photo={photo}
              itemName={itemName}
              active={index === activeIndex}
            />
          </div>
        ))}
      </div>

      {/* Counter */}
      <div className="absolute top-3 right-3 z-20 bg-black/55 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full pointer-events-none">
        {activeIndex + 1} / {photos.length}
      </div>

      {/* Arrows */}
      <button
        type="button"
        onClick={() => goTo(activeIndex - 1)}
        disabled={activeIndex === 0}
        aria-label="Previous photo"
        className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 backdrop-blur-sm text-white items-center justify-center hover:bg-black/65 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type="button"
        onClick={() => goTo(activeIndex + 1)}
        disabled={activeIndex === photos.length - 1}
        aria-label="Next photo"
        className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 backdrop-blur-sm text-white items-center justify-center hover:bg-black/65 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight size={20} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
        {photos.map((photo, index) => (
          <button
            key={photo.photoID}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Go to photo ${index + 1}`}
            aria-current={index === activeIndex}
            className={`h-1.5 rounded-full transition-all ${
              index === activeIndex
                ? "w-5 bg-white"
                : "w-1.5 bg-white/50 hover:bg-white/75"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
