"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon, Plus, Trash2, Pencil } from "lucide-react";
import { useBanners, useSaveBanner, useDeleteBanner } from "@/lib/admin/queries";
import { adminUpload } from "@/lib/admin/client";
import { Card } from "@/components/admin/ui/Card";
import { Badge } from "@/components/admin/ui/Badge";
import { Button } from "@/components/admin/ui/Button";
import { Modal } from "@/components/admin/ui/Modal";
import { Skeleton } from "@/components/admin/ui/Skeleton";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import type { Banner } from "@/lib/admin/types";

interface FormState {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
  order: string;
  active: boolean;
}

const BLANK: FormState = { eyebrow: "", title: "", subtitle: "", image: "", ctaLabel: "", ctaHref: "", order: "0", active: true };

function toForm(b: Banner): FormState {
  return {
    eyebrow: b.eyebrow ?? "",
    title: b.title,
    subtitle: b.subtitle ?? "",
    image: b.image,
    ctaLabel: b.ctaLabel ?? "",
    ctaHref: b.ctaHref ?? "",
    order: String(b.order),
    active: b.active,
  };
}

export function BannersPanel() {
  const { data: banners = [], isLoading } = useBanners();
  const save = useSaveBanner();
  const del = useDeleteBanner();
  const [editing, setEditing] = useState<Banner | "new" | null>(null);
  const [form, setForm] = useState<FormState>(BLANK);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const open = (b: Banner | "new") => {
    setError(null);
    setForm(b === "new" ? BLANK : toForm(b));
    setEditing(b);
  };

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const data = await adminUpload<{ image: { url: string } }>("/api/admin/upload", files[0]);
      setForm((f) => ({ ...f, image: data.image.url }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    setError(null);
    if (!form.title.trim()) return setError("Please enter a headline.");
    if (!form.image) return setError("Please upload a banner image.");
    const body: Record<string, unknown> = {
      eyebrow: form.eyebrow.trim(),
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      image: form.image,
      ctaLabel: form.ctaLabel.trim(),
      ctaHref: form.ctaHref.trim(),
      order: form.order ? Number(form.order) : 0,
      active: form.active,
    };
    try {
      await save.mutateAsync({ id: editing && editing !== "new" ? editing._id : undefined, body });
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-muted">Hero slides shown on the storefront homepage, in order.</p>
        <Button onClick={() => open("new")}>
          <Plus className="h-4 w-4" /> New banner
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-48 w-full rounded-2xl" />)}</div>
      ) : banners.length === 0 ? (
        <Card><EmptyState icon={<ImageIcon className="h-8 w-8" />} title="No banners yet" description="Add a hero slide to feature on the homepage. Until then the storefront uses its built-in default." /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {banners.map((b) => (
            <Card key={b._id} className="flex flex-col gap-3 overflow-hidden !p-0">
              <div className="relative h-40 w-full bg-elevated">
                <Image src={b.image} alt={b.title} fill sizes="(max-width:640px) 100vw, 50vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  {b.eyebrow && <p className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-gold-light">{b.eyebrow}</p>}
                  <p className="font-display text-lg leading-tight text-ivory">{b.title}</p>
                </div>
                <div className="absolute right-3 top-3">
                  <Badge tone={b.active ? "green" : "neutral"}>{b.active ? "Active" : "Hidden"}</Badge>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 px-4 pb-4">
                <span className="text-xs text-ink-muted">Order {b.order}{b.ctaLabel ? ` · ${b.ctaLabel}` : ""}</span>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => open(b)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                  <Button variant="danger" size="sm" onClick={() => del.mutate(b._id)}><Trash2 className="h-3.5 w-3.5" /> Delete</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "New banner" : "Edit banner"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button loading={save.isPending} onClick={submit}>Save</Button>
          </>
        }
      >
        <div className="space-y-4">
          {error && <p className="rounded-lg bg-burgundy/10 px-3 py-2 text-sm text-burgundy">{error}</p>}

          <Field label="Banner image">
            <div className="flex items-center gap-3">
              <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-line bg-elevated">
                {form.image ? (
                  <Image src={form.image} alt="" fill sizes="128px" className="object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center text-ink-muted"><ImageIcon className="h-6 w-6" /></div>
                )}
              </div>
              <label className="cursor-pointer rounded-lg border border-dashed border-line px-4 py-2 text-xs text-ink-muted hover:border-burgundy hover:text-burgundy">
                {uploading ? "Uploading…" : form.image ? "Replace image" : "+ Upload image"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files)} />
              </label>
            </div>
          </Field>

          <Field label="Eyebrow (optional)">
            <input value={form.eyebrow} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} placeholder="The House of Durga · Since 1952" className={inputCls} />
          </Field>
          <Field label="Headline">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="The Bridal Edit, cast in pure gold." className={inputCls} />
          </Field>
          <Field label="Subtitle (optional)">
            <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Hallmarked 22k gold & 925 silver." className={inputCls} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Button label (optional)">
              <input value={form.ctaLabel} onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })} placeholder="Shop Collection" className={inputCls} />
            </Field>
            <Field label="Button link (optional)">
              <input value={form.ctaHref} onChange={(e) => setForm({ ...form, ctaHref: e.target.value })} placeholder="/shop" className={inputCls} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Order">
              <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} className={inputCls} />
            </Field>
            <label className="flex items-end gap-2 pb-2.5 text-sm text-ink-soft">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 accent-burgundy" />
              Active
            </label>
          </div>
        </div>
      </Modal>
    </div>
  );
}

const inputCls = "h-10 w-full rounded-lg border border-line bg-app px-3 text-sm text-ink outline-none focus:border-burgundy";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-soft">{label}</span>
      {children}
    </label>
  );
}
