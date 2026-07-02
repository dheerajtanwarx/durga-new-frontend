"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { easeLux } from "@/lib/motion";
import type { Banner } from "@/lib/api";

export function Hero({ banners = [] }: { banners?: Banner[] }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  // Subtle parallax: image drifts slower than the fold as you scroll away.
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-12%"]);

  // Rotate through admin-managed banners; fall back to the built-in slide.
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setActive((i) => (i + 1) % banners.length), 6000);
    return () => clearInterval(t);
  }, [banners.length]);

  const banner = banners[active];

  return (
    <section ref={ref} className="relative h-[86vh] min-h-[560px] w-full overflow-hidden">
      {/* Banner image with a slow Ken-Burns zoom */}
      <motion.div style={{ y: imageY }} className="absolute inset-0">
        {banner ? (
          <AnimatePresence mode="sync">
            <motion.div
              key={banner.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: easeLux }}
              className="absolute inset-0"
            >
              <div className={reduce ? "absolute inset-0" : "absolute inset-0 animate-kenburns"}>
                <Image
                  src={banner.image}
                  alt={banner.title}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover object-[70%_center]"
                />
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className={reduce ? "absolute inset-0" : "absolute inset-0 animate-kenburns"}>
            <Image
              src="/images/hero-limelight.jpg"
              alt="Model wearing hand-crafted Durga bridal gold jewellery"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[70%_center]"
            />
          </div>
        )}
      </motion.div>

      {/* Legibility scrim — burgundy-tinted for warmth */}
      <div className="absolute inset-0 bg-gradient-to-r from-burgundy-deep/80 via-burgundy-deep/35 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/50 via-transparent to-transparent" />

      {/* Content */}
      <motion.div
        style={{ y: contentY }}
        className="container-lux relative z-10 flex h-full flex-col justify-center"
      >
        {banner ? (
          <AnimatePresence mode="wait">
            <BannerContent key={banner.id} banner={banner} />
          </AnimatePresence>
        ) : (
          <DefaultContent />
        )}
      </motion.div>

      {/* Slide dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {banners.map((b, i) => (
            <button
              key={b.id}
              onClick={() => setActive(i)}
              aria-label={`Show banner ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-gold" : "w-1.5 bg-ivory/50 hover:bg-ivory/80"}`}
            />
          ))}
        </div>
      )}

      {/* Scroll cue */}
      {banners.length <= 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 1 }}
          className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 sm:block"
        >
          <div className="flex h-11 w-7 items-start justify-center rounded-full border border-ivory/40 p-1.5">
            <motion.span
              animate={reduce ? undefined : { y: [0, 10, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="h-2 w-1 rounded-full bg-gold"
            />
          </div>
        </motion.div>
      )}
    </section>
  );
}

/** Admin-managed banner slide content. */
function BannerContent({ banner }: { banner: Banner }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.7, ease: easeLux }}
      className="max-w-xl"
    >
      {banner.eyebrow && <span className="eyebrow text-gold-light">{banner.eyebrow}</span>}
      <h1 className="mt-5 display text-[2.9rem] leading-[1.05] text-ivory sm:text-[3.8rem] lg:text-[4.4rem]">
        {banner.title}
      </h1>
      {banner.subtitle && (
        <p className="mt-5 max-w-md text-pretty text-base text-ivory/85 sm:text-lg">{banner.subtitle}</p>
      )}
      {banner.ctaLabel && (
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button href={banner.ctaHref || "/shop"} size="lg" withArrow>
            {banner.ctaLabel}
          </Button>
        </div>
      )}
    </motion.div>
  );
}

/** Built-in slide used when no banners are configured. */
function DefaultContent() {
  return (
    <div className="max-w-xl">
      <motion.span
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: easeLux, delay: 0.2 }}
        className="eyebrow text-gold-light"
      >
        The House of Durga · Since 1952
      </motion.span>

      <motion.h1
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: easeLux, delay: 0.35 }}
        className="mt-5 display text-[2.9rem] leading-[1.05] text-ivory sm:text-[3.8rem] lg:text-[4.4rem]"
      >
        The Bridal Edit,
        <br />
        <em className="text-metal not-italic">cast in pure gold.</em>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: easeLux, delay: 0.5 }}
        className="mt-5 max-w-md text-pretty text-base text-ivory/85 sm:text-lg"
      >
        Hallmarked 22k gold & 925 silver, hand-made in Jaipur.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: easeLux, delay: 0.65 }}
        className="mt-8 flex flex-wrap items-center gap-3"
      >
        <Button href="/shop" size="lg" withArrow>
          Shop Collection
        </Button>
        <Button
          href="#collections"
          size="lg"
          className="border border-ivory/40 text-ivory hover:border-gold hover:text-gold"
          variant="ghost"
        >
          Bridal Edit
        </Button>
      </motion.div>
    </div>
  );
}
