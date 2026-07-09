"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { staggerChild } from "@/lib/motion";

/**
 * Browse-by-karat band. Each card deep-links to the shop pre-filtered by purity
 * (see /shop?purity=…), giving lower-carat gold its own entry point alongside
 * the classic 22K and pure 24K pieces.
 */
const purities = [
  { value: 24, label: "24K Gold", note: "Purest 999 · investment", image: "/images/hero-limelight.jpg" },
  { value: 22, label: "22K Gold", note: "Classic 916 hallmark", image: "/images/solaris-necklace.jpg" },
  { value: 18, label: "18K Gold", note: "Everyday 750 · lighter", image: "/images/lumina-ring.jpg" },
  { value: 14, label: "14K Gold", note: "585 · durable & value", image: "/images/stack-rings.jpg" },
];

export function ShopByPurity() {
  return (
    <section id="purity" className="container-lux py-16 lg:py-20">
      <SectionHeading
        align="center"
        eyebrow="By karat"
        title="Shop by Purity"
        className="mb-10 lg:mb-12"
      />

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {purities.map((p) => (
          <motion.div key={p.value} variants={staggerChild}>
            <Link
              href={`/shop?purity=${p.value}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-2xl"
            >
              <Image
                src={p.image}
                alt={p.label}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-[1.2s] ease-lux group-hover:scale-110"
              />
              {/* Burgundy gradient wash */}
              <div className="absolute inset-0 bg-gradient-to-t from-burgundy-deep/90 via-burgundy-deep/20 to-transparent" />
              {/* Gold hover ring */}
              <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-transparent transition-all duration-500 group-hover:ring-gold/70" />

              {/* Karat badge */}
              <span className="absolute left-3 top-3 rounded-full bg-ivory/90 px-2.5 py-1 font-sans text-[0.7rem] font-semibold tracking-wide text-burgundy-deep">
                {p.value}K
              </span>

              <div className="absolute inset-x-0 bottom-0 p-4 text-center">
                <h3 className="font-display text-lg leading-tight text-ivory sm:text-xl">{p.label}</h3>
                <span className="mt-1 block text-[0.68rem] font-medium uppercase tracking-[0.14em] text-gold-light">
                  {p.note}
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
