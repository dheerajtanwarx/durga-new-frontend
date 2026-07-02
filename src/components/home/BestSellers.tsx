"use client";

import { motion } from "framer-motion";
import type { Product } from "@/lib/products";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { staggerChild } from "@/lib/motion";

export function BestSellers({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section className="bg-ivory-50 py-16 lg:py-20">
      <div className="container-lux">
        <SectionHeading
          align="center"
          eyebrow="Customer favourites"
          title="Best Sellers"
          className="mb-10 lg:mb-12"
        />

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          {products.slice(0, 8).map((product, i) => (
            <motion.div key={product.slug} variants={staggerChild}>
              <ProductCard product={product} priority={i < 4} />
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-12 flex justify-center">
          <Button href="/shop" variant="primary" withArrow>
            View all products
          </Button>
        </div>
      </div>
    </section>
  );
}
