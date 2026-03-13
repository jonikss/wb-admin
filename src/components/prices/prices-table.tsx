"use client";

import { useState } from "react";
import { useGoodsPrices, useUpdatePrices } from "@/hooks/use-prices";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import type { GoodsListItem, PriceUploadItem } from "@/types/wb";

export function PricesTable() {
  const [offset, setOffset] = useState(0);
  const limit = 20;

  const { data, isLoading } = useGoodsPrices({ limit, offset });
  const updatePrices = useUpdatePrices();

  // Track local edits: nmID -> { price?, discount? }
  const [edits, setEdits] = useState<
    Record<number, { price?: number; discount?: number }>
  >({});

  const goods = data?.data.listGoods ?? [];
  const hasEdits = Object.keys(edits).length > 0;

  function updateEdit(
    nmID: number,
    field: "price" | "discount",
    value: string
  ) {
    const num = parseInt(value);
    setEdits((prev) => ({
      ...prev,
      [nmID]: {
        ...prev[nmID],
        [field]: isNaN(num) ? undefined : num,
      },
    }));
  }

  function getDisplayPrice(item: GoodsListItem): number {
    return edits[item.nmID]?.price ?? item.sizes[0]?.price ?? 0;
  }

  function getDisplayDiscount(item: GoodsListItem): number {
    return edits[item.nmID]?.discount ?? item.discount;
  }

  async function handleSave() {
    const updates: PriceUploadItem[] = Object.entries(edits)
      .filter(([, v]) => v.price !== undefined || v.discount !== undefined)
      .map(([nmID, v]) => ({
        nmID: parseInt(nmID),
        price: v.price,
        discount: v.discount,
      }));

    if (updates.length === 0) return;

    try {
      await updatePrices.mutateAsync(updates);
      toast.success(`Цены обновлены для ${updates.length} товар(ов)`);
      setEdits({});
    } catch {
      toast.error("Ошибка при обновлении цен");
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {hasEdits && (
        <div className="flex items-center gap-3 rounded-md border bg-muted/50 p-3">
          <span className="text-sm">
            Изменено: {Object.keys(edits).length} товар(ов)
          </span>
          <Button size="sm" onClick={handleSave} disabled={updatePrices.isPending}>
            {updatePrices.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Сохранить изменения
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setEdits({})}
          >
            Отменить
          </Button>
        </div>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Артикул WB</TableHead>
              <TableHead>Артикул</TableHead>
              <TableHead>Размеры</TableHead>
              <TableHead>Цена, ₽</TableHead>
              <TableHead>Скидка, %</TableHead>
              <TableHead>Цена со скидкой</TableHead>
              <TableHead>Цена WB Клуба</TableHead>
              <TableHead>Валюта</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {goods.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                  Товары не найдены
                </TableCell>
              </TableRow>
            ) : (
              goods.map((item) => {
                const price = getDisplayPrice(item);
                const discount = getDisplayDiscount(item);
                const discounted = Math.round(price * (1 - discount / 100));
                const isEdited = !!edits[item.nmID];

                return (
                  <TableRow
                    key={item.nmID}
                    className={isEdited ? "bg-muted/30" : undefined}
                  >
                    <TableCell className="font-mono text-sm">
                      {item.nmID}
                    </TableCell>
                    <TableCell>{item.vendorCode}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.sizes
                        .map((s) => s.techSizeName)
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        className="w-24 h-8"
                        value={
                          edits[item.nmID]?.price ??
                          item.sizes[0]?.price ??
                          0
                        }
                        onChange={(e) =>
                          updateEdit(item.nmID, "price", e.target.value)
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        className="w-20 h-8"
                        value={
                          edits[item.nmID]?.discount ?? item.discount
                        }
                        onChange={(e) =>
                          updateEdit(item.nmID, "discount", e.target.value)
                        }
                      />
                    </TableCell>
                    <TableCell className="font-medium">{discounted}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.sizes[0]?.clubDiscountedPrice ?? "—"}
                    </TableCell>
                    <TableCell>{item.currencyIsoCode4217}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center gap-3 justify-center">
        <Button
          variant="outline"
          size="sm"
          disabled={offset === 0}
          onClick={() => setOffset(Math.max(0, offset - limit))}
        >
          Назад
        </Button>
        <span className="text-sm text-muted-foreground">
          {offset + 1}–{offset + goods.length}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={goods.length < limit}
          onClick={() => setOffset(offset + limit)}
        >
          Далее
        </Button>
      </div>
    </div>
  );
}
