"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

type Props = { images: string[]; alt: string };

export default function GalleryLightbox({ images, alt }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const total = images.length;

  const close = useCallback(() => setActive(null), []);
  const next = useCallback(
    () => setActive((i) => (i === null ? i : (i + 1) % total)),
    [total],
  );
  const prev = useCallback(
    () => setActive((i) => (i === null ? i : (i - 1 + total) % total)),
    [total],
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [active, close, next, prev]);

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {images.map((img, i) => (
          <button
            key={img + i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Ampliar foto ${i + 1} de ${total}`}
            className="group relative aspect-video rounded-xl overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            <Image
              src={img}
              alt={`${alt} foto ${i + 2}`}
              fill
              sizes="(min-width: 1024px) 220px, (min-width: 768px) 30vw, 50vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </button>
        ))}
      </div>

      {active !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Galeria de fotos de ${alt}`}
          className="fixed inset-0 z-[100] bg-navy-950/95 backdrop-blur-sm flex items-center justify-center"
          onClick={close}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null || total < 2) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
          }}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-navy-800/80 text-cream-100 hover:text-gold-400 text-2xl leading-none"
          >
            ×
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                aria-label="Foto anterior"
                className="absolute left-2 sm:left-6 z-10 w-11 h-11 rounded-full bg-navy-800/80 text-cream-100 hover:text-gold-400 text-2xl"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                aria-label="Próxima foto"
                className="absolute right-2 sm:right-6 z-10 w-11 h-11 rounded-full bg-navy-800/80 text-cream-100 hover:text-gold-400 text-2xl"
              >
                ›
              </button>
            </>
          )}

          <div
            className="relative w-[92vw] h-[80vh] max-w-6xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              key={images[active]}
              src={images[active]}
              alt={`${alt} foto ${active + 2}`}
              fill
              sizes="92vw"
              className="object-contain"
              priority
            />
          </div>

          <p className="absolute bottom-4 left-0 right-0 text-center text-cream-400 text-sm">
            {active + 1} / {total}
          </p>
        </div>
      )}
    </>
  );
}
