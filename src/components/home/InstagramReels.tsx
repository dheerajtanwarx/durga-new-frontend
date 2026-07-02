"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Instagram, Play } from "lucide-react";
import { reels } from "@/lib/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { staggerChild } from "@/lib/motion";

export function InstagramReels() {
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="container-lux">
        <div className="mb-10 flex flex-col items-center gap-4 text-center lg:mb-12">
          <SectionHeading align="center" eyebrow="@durgajewellery" title="Seen on Reels" />
          <Link
            href="#"
            className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 font-sans text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-ivory transition-colors hover:bg-burgundy-deep"
          >
            <Instagram className="h-4 w-4" /> Follow us
          </Link>
        </div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
          className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6"
        >
          {reels.map((reel) => (
            <motion.div
              key={reel.caption}
              variants={staggerChild}
              className="w-[42vw] shrink-0 snap-start sm:w-auto"
            >
              <Link
                href="#"
                className="group relative block aspect-[9/16] overflow-hidden rounded-xl bg-charcoal"
              >
                <Image
                  src={reel.image}
                  alt={reel.caption}
                  fill
                  sizes="(max-width: 640px) 42vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover opacity-90 transition-all duration-[1.2s] ease-lux group-hover:scale-110 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-charcoal/20" />

                {/* Play affordance */}
                <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ivory/20 text-ivory backdrop-blur-sm transition-all duration-500 group-hover:scale-110 group-hover:bg-gold group-hover:text-charcoal">
                  <Play className="h-4 w-4 translate-x-px fill-current" />
                </span>

                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3">
                  <span className="font-sans text-[0.66rem] font-medium text-ivory/90">
                    {reel.caption}
                  </span>
                  <span className="flex items-center gap-1 font-sans text-[0.62rem] text-ivory/70">
                    <Play className="h-2.5 w-2.5 fill-current" />
                    {reel.views}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
