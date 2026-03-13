"use client";

import { useCards } from "@/hooks/use-cards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ImageOff, Tags, Ruler } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function StatsCards() {
  const { data, isLoading } = useCards({ limit: 100, withPhoto: -1 });

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = data?.pages.flatMap((p) => p.cards) ?? [];
  const totalProducts = cards.length;
  const withoutPhoto = cards.filter((c) => c.photos.length === 0).length;
  const categories = new Set(cards.map((c) => c.subjectName)).size;
  const totalSizes = cards.reduce((acc, c) => acc + c.sizes.length, 0);

  const stats = [
    {
      title: "Всего товаров",
      value: totalProducts,
      icon: Package,
    },
    {
      title: "Без фото",
      value: withoutPhoto,
      icon: ImageOff,
    },
    {
      title: "Категорий",
      value: categories,
      icon: Tags,
    },
    {
      title: "Всего размеров",
      value: totalSizes,
      icon: Ruler,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
