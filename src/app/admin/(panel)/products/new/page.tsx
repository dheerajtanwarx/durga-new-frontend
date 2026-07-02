import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default function NewProductPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/products" className="text-sm text-ink-muted hover:text-burgundy">
          ← Products
        </Link>
        <h1 className="mt-2 font-display text-2xl text-ink lg:text-3xl">New product</h1>
      </div>
      <ProductForm mode="create" />
    </div>
  );
}
