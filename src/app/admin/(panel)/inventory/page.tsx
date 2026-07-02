"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Boxes } from "lucide-react";
import { formatINR, cn } from "@/lib/utils";
import { useInventory, useSetStock } from "@/lib/admin/queries";
import { Card } from "@/components/admin/ui/Card";
import { StatCard } from "@/components/admin/ui/StatCard";
import { Badge } from "@/components/admin/ui/Badge";
import { Button } from "@/components/admin/ui/Button";
import { Skeleton } from "@/components/admin/ui/Skeleton";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import type { InventoryItem } from "@/lib/admin/types";

export default function InventoryPage() {
  const { data: items = [], isLoading } = useInventory();
  const [lowOnly, setLowOnly] = useState(false);

  const stats = useMemo(() => {
    const low = items.filter((i) => i.stock <= i.lowStockThreshold).length;
    const out = items.filter((i) => i.stock === 0).length;
    const value = items.reduce((s, i) => s + i.stock * i.price, 0);
    return { low, out, value, units: items.reduce((s, i) => s + i.stock, 0) };
  }, [items]);

  const rows = lowOnly ? items.filter((i) => i.stock <= i.lowStockThreshold) : items;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl text-ink lg:text-3xl">Inventory</h1>
        <p className="mt-1 text-sm text-ink-muted">Track and adjust stock levels.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Units in stock" value={String(stats.units)} loading={isLoading} index={0} />
        <StatCard label="Stock value" value={formatINR(stats.value)} loading={isLoading} index={1} />
        <StatCard label="Low stock" value={String(stats.low)} loading={isLoading} index={2} />
        <StatCard label="Out of stock" value={String(stats.out)} loading={isLoading} index={3} />
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setLowOnly(false)}
          className={cn("rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors", !lowOnly ? "bg-burgundy text-ivory" : "border border-line text-ink-soft hover:bg-elevated")}
        >
          All products
        </button>
        <button
          onClick={() => setLowOnly(true)}
          className={cn("rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors", lowOnly ? "bg-burgundy text-ivory" : "border border-line text-ink-soft hover:bg-elevated")}
        >
          Low stock only
        </button>
      </div>

      <Card className="p-0">
        {isLoading ? (
          <div className="space-y-3 p-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : rows.length === 0 ? (
          <EmptyState icon={<Boxes className="h-8 w-8" />} title={lowOnly ? "Nothing low" : "No products"} description={lowOnly ? "All products are above their threshold." : "Add products to manage stock."} />
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((item) => (
              <InventoryRow key={item.slug} item={item} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function InventoryRow({ item }: { item: InventoryItem }) {
  const setStock = useSetStock();
  const [value, setValue] = useState(String(item.stock));
  const dirty = Number(value) !== item.stock;
  const low = item.stock <= item.lowStockThreshold;

  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <div className="relative h-11 w-9 shrink-0 overflow-hidden rounded-md bg-elevated">
        {item.image && <Image src={item.image} alt="" fill sizes="36px" className="object-cover" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink">{item.name}</p>
        <p className="truncate text-xs text-ink-muted">{item.sku ?? item.slug} · {item.category}</p>
      </div>
      {low && <Badge tone="burgundy">Low</Badge>}
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-9 w-20 rounded-lg border border-line bg-app px-2 text-right text-sm text-ink outline-none focus:border-burgundy"
        />
        <Button
          size="sm"
          disabled={!dirty || setStock.isPending}
          onClick={() => setStock.mutate({ slug: item.slug, stock: Number(value) })}
        >
          Save
        </Button>
      </div>
    </li>
  );
}
