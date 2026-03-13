"use client";

import { use } from "react";
import { useCards } from "@/hooks/use-cards";
import { ProductForm } from "@/components/products/product-form";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditProductPage({
  params,
}: {
  params: Promise<{ nmID: string }>;
}) {
  const { nmID } = use(params);
  const nmIDNum = parseInt(nmID);

  const { data, isLoading } = useCards({
    limit: 100,
    withPhoto: -1,
  });

  const card = data?.pages
    .flatMap((p) => p.cards)
    .find((c) => c.nmID === nmIDNum);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full max-w-4xl" />
      </div>
    );
  }

  if (!card) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Товар не найден</h1>
        <p className="text-muted-foreground">
          Карточка с артикулом {nmID} не найдена.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">
        Редактирование — {card.title || card.vendorCode}
      </h1>
      <ProductForm initialData={card} />
    </div>
  );
}
