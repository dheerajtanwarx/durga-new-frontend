"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  alt: string;
}

export function ProductGallery({ images, alt }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col-reverse gap-3 lg:flex-row lg:gap-4">
        {/* Thumbnails */}
        <div className="flex gap-3 lg:flex-col">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              aria-current={i === active}
              className={cn(
                "relative aspect-square w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-300 lg:w-20",
                i === active ? "border-burgundy" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>

        {/* Main image — click to zoom */}
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Zoom image"
          className="group relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-3xl bg-ivory-200"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={images[active]}
                alt={alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>
          <span className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-charcoal opacity-0 shadow-sm backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
            <ZoomIn className="h-4 w-4" />
          </span>
          <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-charcoal/5" />
        </button>
      </div>

      <Lightbox
        images={images}
        alt={alt}
        index={active}
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        onIndexChange={setActive}
      />
    </>
  );
}

/** Full-screen zoom viewer with mouse-move panning and thumbnail navigation. */
function Lightbox({
  images,
  alt,
  index,
  open,
  onClose,
  onIndexChange,
}: {
  images: string[];
  alt: string;
  index: number;
  open: boolean;
  onClose: () => void;
  onIndexChange: (i: number) => void;
}) {
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [zoomed, setZoomed] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setZoomed(false);
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndexChange((index + 1) % images.length);
      if (e.key === "ArrowLeft") onIndexChange((index - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, index, images.length, onClose, onIndexChange]);

  const onMove = (e: React.MouseEvent) => {
    if (!zoomed) return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    setOrigin({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex flex-col bg-charcoal/95"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="flex items-center justify-between p-4">
            <span className="text-sm text-ivory/70">
              {index + 1} / {images.length}
            </span>
            <button
              type="button"
              aria-label="Close zoom"
              onClick={onClose}
              className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-ivory hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center px-4 pb-4">
            {images.length > 1 && (
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => onIndexChange((index - 1 + images.length) % images.length)}
                className="absolute left-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-ivory hover:bg-white/20"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <div
              ref={frameRef}
              onMouseMove={onMove}
              onClick={() => setZoomed((z) => !z)}
              className={cn(
                "relative h-full max-h-[75vh] w-full max-w-3xl overflow-hidden rounded-2xl",
                zoomed ? "cursor-zoom-out" : "cursor-zoom-in",
              )}
            >
              <Image
                src={images[index]}
                alt={alt}
                fill
                sizes="90vw"
                className="object-contain transition-transform duration-200"
                style={{
                  transform: zoomed ? "scale(2)" : "scale(1)",
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                }}
              />
            </div>

            {images.length > 1 && (
              <button
                type="button"
                aria-label="Next image"
                onClick={() => onIndexChange((index + 1) % images.length)}
                className="absolute right-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-ivory hover:bg-white/20"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>

          <div className="flex justify-center gap-2 pb-6">
            {images.map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => onIndexChange(i)}
                aria-label={`View image ${i + 1}`}
                className={cn(
                  "relative aspect-square w-12 overflow-hidden rounded-lg border-2 transition-all",
                  i === index ? "border-gold" : "border-transparent opacity-60 hover:opacity-100",
                )}
              >
                <Image src={src} alt="" fill sizes="48px" className="object-cover" />
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
