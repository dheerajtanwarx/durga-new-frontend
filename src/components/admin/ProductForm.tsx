"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { categories } from "@/lib/products";
import { adminSend, adminUpload } from "@/lib/admin/client";
import { toast } from "@/lib/admin/toast-store";
import { Button } from "@/components/admin/ui/Button";

const CATEGORY_NAMES = categories.map((c) => c.name);
const METALS = ["Gold", "Silver"] as const;
const TAGS = ["", "Bestseller", "New", "Trending"] as const;

export interface ProductFormValues {
  slug: string;
  name: string;
  price: string;
  mrp: string;
  category: string;
  metal: (typeof METALS)[number];
  image: string;
  gallery: string[];
  description: string;
  purity: string;
  weight: string;
  highlights: string;
  rating: string;
  reviews: string;
  tag: (typeof TAGS)[number];
  trending: boolean;
  bestseller: boolean;
  active: boolean;
  sku: string;
  stock: string;
  lowStockThreshold: string;
}

const BLANK: ProductFormValues = {
  slug: "", name: "", price: "", mrp: "", category: CATEGORY_NAMES[0] ?? "",
  metal: "Gold", image: "", gallery: [], description: "", purity: "", weight: "",
  highlights: "", rating: "5", reviews: "0", tag: "", trending: false, bestseller: false, active: true,
  sku: "", stock: "0", lowStockThreshold: "5",
};

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function ProductForm({ mode, initial }: { mode: "create" | "edit"; initial?: ProductFormValues }) {
  const router = useRouter();
  const [v, setV] = useState<ProductFormValues>(initial ?? BLANK);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ProductFormValues>(key: K, val: ProductFormValues[K]) =>
    setV((prev) => ({ ...prev, [key]: val }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError(null);
    if (!v.image) {
      setError("Please upload a main image.");
      return;
    }

    const payload = {
      slug: v.slug || slugify(v.name),
      name: v.name,
      price: Number(v.price),
      mrp: v.mrp.trim() ? Number(v.mrp) : undefined,
      category: v.category,
      metal: v.metal,
      image: v.image,
      gallery: v.gallery.length ? v.gallery : [v.image],
      description: v.description,
      purity: v.purity,
      weight: v.weight,
      highlights: v.highlights.split("\n").map((h) => h.trim()).filter(Boolean),
      rating: Number(v.rating),
      reviews: Number(v.reviews),
      tag: v.tag || undefined,
      trending: v.trending,
      bestseller: v.bestseller,
      active: v.active,
      sku: v.sku.trim() || undefined,
      stock: Number(v.stock || 0),
      lowStockThreshold: Number(v.lowStockThreshold || 5),
    };

    setSaving(true);
    try {
      if (mode === "create") {
        await adminSend("/api/admin/products", "POST", payload);
      } else {
        const { slug, ...rest } = payload;
        void slug;
        await adminSend(`/api/admin/products/${v.slug}`, "PATCH", rest);
      }
      toast.success(mode === "create" ? "Product created" : "Product saved");
      router.push("/admin/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {error && <p role="alert" className="rounded-lg bg-burgundy/10 px-3 py-2 text-sm text-burgundy">{error}</p>}

      <div className="grid gap-5 rounded-2xl border border-line bg-surface p-6 lg:grid-cols-2">
        <Text label="Name" value={v.name} onChange={(x) => set("name", x)} required />
        <Text
          label="Slug"
          value={v.slug}
          onChange={(x) => set("slug", slugify(x))}
          placeholder={slugify(v.name) || "auto-generated"}
          disabled={mode === "edit"}
          hint={mode === "edit" ? "Slug can't be changed after creation" : "Leave blank to auto-generate"}
        />
        <Select label="Category" value={v.category} onChange={(x) => set("category", x)} options={CATEGORY_NAMES} />
        <Select label="Metal" value={v.metal} onChange={(x) => set("metal", x as ProductFormValues["metal"])} options={[...METALS]} />
        <Text label="Price (₹)" value={v.price} onChange={(x) => set("price", x)} type="number" required />
        <Text label="MRP (₹, optional)" value={v.mrp} onChange={(x) => set("mrp", x)} type="number" />
        <Text label="Purity" value={v.purity} onChange={(x) => set("purity", x)} placeholder="22K (916) Hallmarked Gold" required />
        <Text label="Approx. weight" value={v.weight} onChange={(x) => set("weight", x)} placeholder="6.1 g (approx.)" required />
        <Text label="Rating (0–5)" value={v.rating} onChange={(x) => set("rating", x)} type="number" />
        <Text label="Reviews" value={v.reviews} onChange={(x) => set("reviews", x)} type="number" />
        <Select label="Tag" value={v.tag} onChange={(x) => set("tag", x as ProductFormValues["tag"])} options={[...TAGS]} optionLabel={(o) => o || "None"} />
        <div className="flex items-end gap-5">
          <Check label="Trending" checked={v.trending} onChange={(x) => set("trending", x)} />
          <Check label="Bestseller" checked={v.bestseller} onChange={(x) => set("bestseller", x)} />
          <Check label="Visible" checked={v.active} onChange={(x) => set("active", x)} />
        </div>
      </div>

      {/* Inventory */}
      <div className="grid gap-5 rounded-2xl border border-line bg-surface p-6 sm:grid-cols-3">
        <Text label="SKU" value={v.sku} onChange={(x) => set("sku", x)} placeholder="DRG-…" />
        <Text label="Stock" value={v.stock} onChange={(x) => set("stock", x)} type="number" />
        <Text label="Low-stock alert at" value={v.lowStockThreshold} onChange={(x) => set("lowStockThreshold", x)} type="number" />
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <label className="mb-2 block text-sm font-medium text-ink-soft">Description</label>
        <textarea
          value={v.description}
          onChange={(e) => set("description", e.target.value)}
          rows={4}
          required
          className="w-full rounded-xl border border-line bg-app p-3 text-sm text-ink outline-none focus:border-burgundy"
        />
        <label className="mb-2 mt-5 block text-sm font-medium text-ink-soft">
          Highlights <span className="font-normal text-ink-muted">(one per line)</span>
        </label>
        <textarea
          value={v.highlights}
          onChange={(e) => set("highlights", e.target.value)}
          rows={4}
          className="w-full rounded-xl border border-line bg-app p-3 text-sm text-ink outline-none focus:border-burgundy"
        />
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <p className="mb-3 text-sm font-medium text-ink-soft">Main image</p>
        <ImagePicker value={v.image ? [v.image] : []} multiple={false} onChange={(urls) => set("image", urls[0] ?? "")} />
        <p className="mb-3 mt-6 text-sm font-medium text-ink-soft">Gallery images</p>
        <ImagePicker value={v.gallery} multiple onChange={(urls) => set("gallery", urls)} />
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" loading={saving}>
          {mode === "create" ? "Create product" : "Save changes"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.push("/admin/products")}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

/* ── Field primitives ─────────────────────────────────────── */

function Text({
  label, value, onChange, type = "text", placeholder, required, disabled, hint,
}: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; required?: boolean; disabled?: boolean; hint?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-ink-soft">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        step={type === "number" ? "any" : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-xl border border-line bg-app px-3 text-sm text-ink outline-none focus:border-burgundy disabled:opacity-60"
      />
      {hint && <span className="text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

function Select({
  label, value, onChange, options, optionLabel,
}: {
  label: string; value: string; onChange: (v: string) => void; options: string[]; optionLabel?: (o: string) => string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-ink-soft">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-xl border border-line bg-app px-3 text-sm text-ink outline-none focus:border-burgundy"
      >
        {options.map((o) => (
          <option key={o} value={o}>{optionLabel ? optionLabel(o) : o}</option>
        ))}
      </select>
    </label>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink-soft">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-burgundy" />
      {label}
    </label>
  );
}

function ImagePicker({ value, multiple, onChange }: { value: string[]; multiple: boolean; onChange: (urls: string[]) => void }) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setErr(null);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const data = await adminUpload<{ image: { url: string } }>("/api/admin/upload", file);
        uploaded.push(data.image.url);
      }
      onChange(multiple ? [...value, ...uploaded] : uploaded.slice(0, 1));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((url) => (
          <div key={url} className="group relative h-24 w-20 overflow-hidden rounded-lg border border-line bg-elevated">
            <Image src={url} alt="" fill sizes="80px" className="object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((u) => u !== url))}
              className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-burgundy text-xs text-ivory opacity-0 transition-opacity group-hover:opacity-100"
              aria-label="Remove image"
            >
              ×
            </button>
          </div>
        ))}
        <label className="grid h-24 w-20 cursor-pointer place-items-center rounded-lg border border-dashed border-line text-center text-xs text-ink-muted hover:border-burgundy hover:text-burgundy">
          {uploading ? "Uploading…" : "+ Upload"}
          <input type="file" accept="image/*" multiple={multiple} className="hidden" onChange={(e) => upload(e.target.files)} />
        </label>
      </div>
      {err && <p className="mt-2 text-xs text-burgundy">{err}</p>}
    </div>
  );
}
