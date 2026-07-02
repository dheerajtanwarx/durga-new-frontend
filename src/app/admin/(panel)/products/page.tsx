"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Package, Plus, Trash2 } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { useProducts, useDeleteProduct } from "@/lib/admin/queries";
import { adminSend } from "@/lib/admin/client";
import { toast } from "@/lib/admin/toast-store";
import { DataTable, type Column } from "@/components/admin/ui/DataTable";
import { Badge } from "@/components/admin/ui/Badge";
import { Button } from "@/components/admin/ui/Button";
import { Modal } from "@/components/admin/ui/Modal";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import type { AdminProduct } from "@/lib/admin/types";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminProductsPage() {
  const { data: products = [], isLoading, refetch } = useProducts();
  const del = useDeleteProduct();
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState<AdminProduct | null>(null);

  const toggleVisible = async (p: AdminProduct) => {
    try {
      await adminSend(`/api/admin/products/${p.slug}`, "PATCH", { active: !p.active });
      toast.success(p.active ? "Hidden from store" : "Now visible");
      qc.invalidateQueries({ queryKey: ["products"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    }
  };

  const columns: Column<AdminProduct>[] = [
    {
      key: "name",
      header: "Product",
      sortValue: (p) => p.name,
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="relative h-11 w-9 shrink-0 overflow-hidden rounded-md bg-elevated">
            <Image src={p.image} alt="" fill sizes="36px" className="object-cover" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{p.name}</p>
            <p className="truncate text-xs text-ink-muted">{p.sku ?? p.slug}</p>
          </div>
        </div>
      ),
    },
    { key: "category", header: "Category", sortValue: (p) => p.category, render: (p) => p.category },
    {
      key: "price",
      header: "Price",
      align: "right",
      sortValue: (p) => p.price,
      render: (p) => <span className="font-medium tabular-nums text-ink">{formatINR(p.price)}</span>,
    },
    {
      key: "stock",
      header: "Stock",
      align: "right",
      sortValue: (p) => p.stock,
      render: (p) =>
        p.stock <= p.lowStockThreshold ? (
          <Badge tone="burgundy">{p.stock} low</Badge>
        ) : (
          <span className="tabular-nums text-ink-soft">{p.stock}</span>
        ),
    },
    {
      key: "active",
      header: "Visibility",
      align: "center",
      render: (p) => (
        <button onClick={() => toggleVisible(p)}>
          <Badge tone={p.active ? "green" : "neutral"}>{p.active ? "Visible" : "Hidden"}</Badge>
        </button>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (p) => (
        <div className="flex justify-end gap-2">
          <Link href={`/admin/products/${p.slug}/edit`} className="text-sm font-medium text-burgundy hover:text-burgundy-deep">
            Edit
          </Link>
          <button onClick={() => setConfirm(p)} className="text-ink-muted hover:text-burgundy" aria-label="Delete">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-ink lg:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-ink-muted">{products.length} items in the catalogue</p>
        </div>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="h-4 w-4" /> Add product
          </Button>
        </Link>
      </div>

      <DataTable
        columns={columns}
        rows={products}
        getRowKey={(p) => p.slug}
        loading={isLoading}
        searchable={(p) => `${p.name} ${p.category} ${p.sku ?? ""} ${p.slug}`}
        searchPlaceholder="Search products…"
        pageSize={12}
        empty={
          <EmptyState
            icon={<Package className="h-8 w-8" />}
            title="No products yet"
            description="Add your first product to start selling."
          />
        }
      />

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title="Delete product"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={del.isPending}
              onClick={async () => {
                if (!confirm) return;
                await del.mutateAsync(confirm.slug);
                setConfirm(null);
                refetch();
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        Delete <span className="font-medium text-ink">{confirm?.name}</span>? This cannot be undone.
      </Modal>
    </div>
  );
}
