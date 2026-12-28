"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useKeenSlider } from "keen-slider/react";
import Lightbox from "yet-another-react-lightbox";
import "keen-slider/keen-slider.min.css";
import "yet-another-react-lightbox/styles.css";

export default function EventPhotoSlider({ photos }) {
  const [current, setCurrent] = useState(0);
  const [index, setIndex] = useState(-1);
  const drag = useRef({ x: 0, moved: false });
  const multiple = photos.length > 1;
  const [sliderRef, instanceRef] = useKeenSlider({
    loop: multiple,
    slides: {
      perView: 1.2,
      spacing: 8,
    },
    breakpoints: {
      "(min-width: 768px)": {
        slides: { perView: 1.65, spacing: 8 },
      },
    },
    slideChanged(slider) {
      setCurrent(slider.track.details.rel);
    },
  });

  if (!photos.length) return null;

  const slides = photos.map((photo) => ({ src: photo.url, alt: photo.alt || "" }));

  return (
    <div>
      <div className="-mr-5 md:-mr-[46px]">
        <div
          ref={sliderRef}
          className="keen-slider cursor-grab active:cursor-grabbing"
          role="region"
          aria-roledescription="carousel"
          aria-label="Photos"
          tabIndex={multiple ? 0 : undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              instanceRef.current?.next();
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              instanceRef.current?.prev();
            }
          }}
        >
          {photos.map((photo, i) => (
            <div
              key={photo.id}
              className="keen-slider__slide cursor-pointer bg-zinc-100"
              onPointerDown={(e) => {
                drag.current = { x: e.clientX, moved: false };
              }}
              onPointerMove={(e) => {
                if (Math.abs(e.clientX - drag.current.x) > 8) drag.current.moved = true;
              }}
              onClick={() => {
                if (!drag.current.moved) setIndex(i);
              }}
            >
              <Image
                src={photo.url}
                alt={photo.alt}
                width={1600}
                height={900}
                loading={i === 0 ? "eager" : "lazy"}
                sizes="(min-width: 1024px) 45vw, 85vw"
                className="aspect-[16/9] h-auto w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
      {multiple ? (
        <div className="flex justify-center gap-4 pt-5">
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              type="button"
              aria-label={`Photo ${i + 1}`}
              aria-current={i === current ? "true" : undefined}
              onClick={() => instanceRef.current?.moveToIdx(i)}
              className={`size-2 cursor-pointer rounded-full ${i === current ? "bg-ink" : "bg-ink/25"}`}
            />
          ))}
        </div>
      ) : null}
      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={slides}
        controller={{ closeOnBackdropClick: true }}
      />
    </div>
  );
}
