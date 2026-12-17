"use client";

import { useRef, useState } from "react";
import Slider from "react-slick";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";

type Props = {
  images: {
    id: number;
    src: string;
    alt: string;
  }[];
  fallbackImage?: string;
};

export default function ProductImageSlider({
  images,
  fallbackImage,
}: Props) {
  const sliderRef = useRef<Slider | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const displayImages =
    images.length > 0
      ? images
      : fallbackImage
        ? [{ id: 0, src: fallbackImage, alt: "Product Image" }]
        : [];

  const hasMultipleImages = displayImages.length > 1;

  const settings = {
    dots: false,
    infinite: hasMultipleImages,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: hasMultipleImages,
    autoplaySpeed: 4000,
    pauseOnHover: true,
    arrows: false,
    afterChange: (current: number) => {
      setActiveIndex(current);
    },
  };

  if (displayImages.length === 0) {
    return (
      <div className="flex h-[400px] items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
        <div className="text-center">
          <Images size={40} className="mx-auto mb-3" />
          <p>No Image Available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">

      {/* Main Image */}
      <div className="group relative overflow-hidden rounded-2xl bg-gray-100">

        <Slider ref={sliderRef} {...settings}>
          {displayImages.map((image) => (
            <div key={image.id}>
              <div className="relative aspect-square w-full overflow-hidden">
                <Image
                  src={image.src}
                  alt={image.alt || "Product"}
                  unoptimized
                  fill
                  priority
                  className="object-contain p-3 transition-transform duration-700 group-hover:scale-105 sm:p-5"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          ))}
        </Slider>

        {/* Image Counter */}
        {hasMultipleImages && (
          <div className="absolute bottom-4 right-4 z-10 rounded-full bg-black/70 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm">
            {activeIndex + 1} / {displayImages.length}
          </div>
        )}

        {/* Previous Button */}
        {hasMultipleImages && (
          <button
            type="button"
            onClick={() => sliderRef.current?.slickPrev()}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-800 opacity-0 shadow-md transition-all hover:bg-black hover:text-white group-hover:opacity-100 sm:h-12 sm:w-12"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        {/* Next Button */}
        {hasMultipleImages && (
          <button
            type="button"
            onClick={() => sliderRef.current?.slickNext()}
            aria-label="Next image"
            className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-800 opacity-0 shadow-md transition-all hover:bg-black hover:text-white group-hover:opacity-100 sm:h-12 sm:w-12"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>

      {/* Thumbnail Gallery */}
      {hasMultipleImages && (
        <div className="mt-5 flex flex-wrap gap-3">

          {displayImages.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => {
                sliderRef.current?.slickGoTo(index);
                setActiveIndex(index);
              }}
              aria-label={`Show product image ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`relative h-16 w-16 overflow-hidden rounded-xl border-2 bg-white transition-all duration-300 sm:h-20 sm:w-20 ${activeIndex === index
                  ? "border-black ring-2 ring-black/10"
                  : "border-gray-200 opacity-70 hover:border-gray-500 hover:opacity-100"
                }`}
            >
              <Image
                src={image.src}
                alt={image.alt || "Product"}
                fill
                unoptimized
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}

        </div>
      )}
    </div>
  );
}