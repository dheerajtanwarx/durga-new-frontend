"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminGet } from "@/lib/admin/client";
import { ProductForm, type ProductFormValues } from "@/components/admin/ProductForm";
import type { AdminProduct } from "@/lib/admin/types";
import { Skeleton } from "@/components/admin/ui/Skeleton";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [initial, setInitial] = useState<ProductFormValues | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminGet<{ product: AdminProduct }>(`/api/admin/products/${slug}`)
      .then(({ product: d }) => {
        if (!active || !d) return;
        setName(d.name);
        setInitial({
          slug: d.slug,
          name: d.name,
          mrp: d.mrp != null ? String(d.mrp) : "",
          category: d.category,
          metal: d.metal,
          purity: String(d.purity),
          netWeight: String(d.netWeight),
          makingType: d.makingType,
          makingValue: String(d.makingValue),
          wastagePercent: String(d.wastagePercent),
          stoneCost: String(d.stoneCost),
          image: d.image,
          gallery: d.gallery ?? [],
          description: d.description,
          highlights: (d.highlights ?? []).join("\n"),
          rating: String(d.rating),
          reviews: String(d.reviews),
          tag: d.tag ?? "",
          trending: Boolean(d.trending),
          bestseller: Boolean(d.bestseller),
          active: Boolean(d.active),
          sku: d.sku ?? "",
          stock: String(d.stock ?? 0),
          lowStockThreshold: String(d.lowStockThreshold ?? 5),
        });
      })
      .catch(() => router.replace("/admin/products"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug, router]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/products" className="text-sm text-ink-muted hover:text-burgundy">
          ← Products
        </Link>
        <h1 className="mt-2 font-display text-2xl text-ink lg:text-3xl">{name ? `Edit · ${name}` : "Edit product"}</h1>
      </div>
      {loading || !initial ? <Skeleton className="h-96 w-full rounded-2xl" /> : <ProductForm mode="edit" initial={initial} />}
    </div>
  );
}
