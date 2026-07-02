"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { categories, categorySlug } from "@/lib/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { staggerChild } from "@/lib/motion";

export function ShopByCategory() {
  return (
    <section id="categories" className="container-lux py-16 lg:py-20">
      <SectionHeading
        align="center"
        eyebrow="Find your piece"
        title="Shop by Category"
        className="mb-10 lg:mb-12"
      />

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
      >
        {categories.map((cat) => (
          <motion.div key={cat.name} variants={staggerChild}>
            <Link
              href={`/category/${categorySlug(cat.name)}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-2xl"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-[1.2s] ease-lux group-hover:scale-110"
              />
              {/* Burgundy gradient wash */}
              <div className="absolute inset-0 bg-gradient-to-t from-burgundy-deep/90 via-burgundy-deep/20 to-transparent" />
              {/* Gold hover ring */}
              <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-transparent transition-all duration-500 group-hover:ring-gold/70" />

              <div className="absolute inset-x-0 bottom-0 p-4 text-center">
                <h3 className="font-display text-lg leading-tight text-ivory sm:text-xl">{cat.name}</h3>
                <span className="mt-1 inline-block text-[0.68rem] font-medium uppercase tracking-[0.16em] text-gold-light opacity-0 transition-all duration-500 group-hover:opacity-100">
                  Shop now →
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
