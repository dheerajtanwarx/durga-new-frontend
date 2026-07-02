"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { occasions } from "@/lib/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { staggerChild } from "@/lib/motion";

export function ShopByOccasion() {
  return (
    <section className="container-lux py-16 lg:py-20">
      <SectionHeading
        align="center"
        eyebrow="For every celebration"
        title="Shop by Occasion"
        className="mb-10 lg:mb-12"
      />

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {occasions.map((occ) => (
          <motion.div key={occ.name} variants={staggerChild}>
            <Link
              href="#"
              className="group relative block aspect-[3/4] overflow-hidden rounded-2xl"
            >
              <Image
                src={occ.image}
                alt={`${occ.name} jewellery`}
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover transition-transform duration-[1.3s] ease-lux group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-burgundy-deep/85 via-burgundy-deep/25 to-transparent transition-opacity duration-500 group-hover:from-burgundy/90" />

              <div className="absolute inset-0 flex flex-col items-center justify-end p-5 text-center">
                <h3 className="font-display text-2xl text-ivory">{occ.name}</h3>
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-ivory/40 px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ivory transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-charcoal">
                  Explore
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
