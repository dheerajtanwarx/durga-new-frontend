"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { collections } from "@/lib/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { staggerChild } from "@/lib/motion";
import { cn } from "@/lib/utils";

// Bento spans: Bridal tall-left, Daily wide-top, then two squares.
const spans = [
  "lg:col-span-1 lg:row-span-2",
  "lg:col-span-2",
  "lg:col-span-1",
  "lg:col-span-1",
];

export function FeaturedCollections() {
  return (
    <section id="collections" className="bg-white py-16 lg:py-20">
      <div className="container-lux">
        <div className="mb-10 flex items-end justify-between gap-6 lg:mb-12">
          <SectionHeading eyebrow="Curated edits" title="Featured Collections" />
          <Link
            href="/shop"
            className="hidden shrink-0 items-center gap-1.5 font-sans text-sm font-medium text-burgundy transition-colors hover:text-burgundy-deep sm:flex"
          >
            View all <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[repeat(2,minmax(0,240px))]"
        >
          {collections.map((col, i) => (
            <motion.div key={col.name} variants={staggerChild} className={cn(spans[i])}>
              <Link
                href="#"
                className="group relative block h-full min-h-[220px] overflow-hidden rounded-2xl"
              >
                <Image
                  src={col.image}
                  alt={col.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-[1.3s] ease-lux group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/15 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 lg:p-6">
                  <div>
                    <p className="font-sans text-[0.66rem] uppercase tracking-[0.18em] text-gold-light">
                      {col.subtitle}
                    </p>
                    <h3 className="mt-1 font-display text-2xl text-ivory lg:text-[1.7rem]">
                      {col.name}
                    </h3>
                  </div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ivory/40 text-ivory transition-all duration-500 ease-lux group-hover:border-gold group-hover:bg-gold group-hover:text-charcoal">
                    <ArrowUpRight className="h-5 w-5" />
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
