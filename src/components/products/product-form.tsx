"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateCard, useUpdateCard } from "@/hooks/use-cards";
import { CategorySelect } from "./category-select";
import { CharacteristicsFields } from "./characteristics-fields";
import { SizesEditor, type SizeRow } from "./sizes-editor";
import { ImageUpload } from "./image-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { WbCard } from "@/types/wb";

interface ProductFormProps {
  initialData?: WbCard;
}

export function ProductForm({ initialData }: ProductFormProps) {
  const router = useRouter();
  const createCard = useCreateCard();
  const updateCard = useUpdateCard();
  const isEdit = !!initialData;

  // Category
  const [parentID, setParentID] = useState<number | undefined>(undefined);
  const [subjectID, setSubjectID] = useState<number | undefined>(
    initialData?.subjectID
  );
  const [subjectName, setSubjectName] = useState(
    initialData?.subjectName ?? ""
  );

  // Basic info
  const [vendorCode, setVendorCode] = useState(
    initialData?.vendorCode ?? ""
  );
  const [brand, setBrand] = useState(initialData?.brand ?? "");
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );

  // Dimensions
  const [length, setLength] = useState(
    initialData?.dimensions.length ?? ""
  );
  const [width, setWidth] = useState(initialData?.dimensions.width ?? "");
  const [height, setHeight] = useState(
    initialData?.dimensions.height ?? ""
  );
  const [weightBrutto, setWeightBrutto] = useState(
    initialData?.dimensions.weightBrutto ?? ""
  );

  // Characteristics
  const [charValues, setCharValues] = useState<
    Record<number, string[] | number | string>
  >(() => {
    if (!initialData) return {};
    const map: Record<number, string[] | number | string> = {};
    for (const ch of initialData.characteristics) {
      map[ch.id] = ch.value;
    }
    return map;
  });

  // Sizes
  const [sizes, setSizes] = useState<SizeRow[]>(() => {
    if (initialData) {
      return initialData.sizes.map((s) => ({
        chrtID: s.chrtID,
        techSize: s.techSize,
        wbSize: s.wbSize,
        price: s.price ?? "",
        skus: s.skus.join(", "),
      }));
    }
    return [{ techSize: "", wbSize: "", price: "", skus: "" }];
  });

  const isPending = createCard.isPending || updateCard.isPending;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!vendorCode) {
      toast.error("Артикул продавца обязателен");
      return;
    }

    const characteristics = Object.entries(charValues)
      .filter(([, v]) => {
        if (Array.isArray(v)) return v.some((s) => s.length > 0);
        return v !== "" && v !== undefined;
      })
      .map(([id, value]) => ({ id: parseInt(id), value }));

    const sizesData = sizes
      .filter((s) => s.techSize || s.wbSize || s.skus)
      .map((s) => ({
        ...(s.chrtID ? { chrtID: s.chrtID } : {}),
        techSize: s.techSize,
        wbSize: s.wbSize,
        price: typeof s.price === "number" ? s.price : undefined,
        skus: s.skus
          ? s.skus.split(",").map((b) => b.trim()).filter(Boolean)
          : undefined,
      }));

    try {
      if (isEdit) {
        await updateCard.mutateAsync([
          {
            nmID: initialData!.nmID,
            vendorCode,
            brand,
            title,
            description,
            dimensions: {
              length: Number(length) || 0,
              width: Number(width) || 0,
              height: Number(height) || 0,
              weightBrutto: Number(weightBrutto) || 0,
            },
            characteristics,
            sizes:
              sizesData.length > 0
                ? sizesData
                : [{ techSize: "0", wbSize: "", skus: [] }],
          },
        ]);
        toast.success("Карточка обновлена");
      } else {
        if (!subjectID) {
          toast.error("Выберите категорию и предмет");
          return;
        }
        await createCard.mutateAsync([
          {
            subjectID,
            variants: [
              {
                vendorCode,
                brand,
                title,
                description,
                dimensions: {
                  length: Number(length) || 0,
                  width: Number(width) || 0,
                  height: Number(height) || 0,
                  weightBrutto: Number(weightBrutto) || 0,
                },
                characteristics,
                sizes:
                  sizesData.length > 0
                    ? sizesData
                    : undefined,
              },
            ],
          },
        ]);
        toast.success("Карточка создана");
      }
      router.push("/products");
    } catch {
      toast.error("Ошибка при сохранении");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* Category */}
      <Card>
        <CardHeader>
          <CardTitle>Категория</CardTitle>
        </CardHeader>
        <CardContent>
          {isEdit ? (
            <p className="text-sm text-muted-foreground">
              {subjectName} (ID: {subjectID}) — категорию нельзя изменить
            </p>
          ) : (
            <CategorySelect
              parentID={parentID}
              subjectID={subjectID}
              onParentChange={setParentID}
              onSubjectChange={(id, name) => {
                setSubjectID(id);
                setSubjectName(name);
              }}
            />
          )}
        </CardContent>
      </Card>

      {/* Basic info */}
      <Card>
        <CardHeader>
          <CardTitle>Основная информация</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Артикул продавца *</Label>
              <Input
                value={vendorCode}
                onChange={(e) => setVendorCode(e.target.value)}
                placeholder="VEN-001"
                maxLength={72}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Бренд</Label>
              <Input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Название бренда"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Наименование</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Название товара"
              maxLength={60}
            />
            <p className="text-xs text-muted-foreground">
              {title.length}/60
            </p>
          </div>
          <div className="space-y-2">
            <Label>Описание</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Описание товара"
              rows={4}
              maxLength={5000}
            />
            <p className="text-xs text-muted-foreground">
              {description.length}/5000
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle>Изображения</CardTitle>
        </CardHeader>
        <CardContent>
          {isEdit ? (
            <ImageUpload
              nmId={initialData!.nmID}
              photos={initialData!.photos}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Сохраните карточку, чтобы добавить изображения
            </p>
          )}
        </CardContent>
      </Card>

      {/* Dimensions */}
      <Card>
        <CardHeader>
          <CardTitle>Габариты и вес (с упаковкой)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>Длина, см</Label>
              <Input
                type="number"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label>Ширина, см</Label>
              <Input
                type="number"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label>Высота, см</Label>
              <Input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label>Вес, кг</Label>
              <Input
                type="number"
                step="0.001"
                value={weightBrutto}
                onChange={(e) => setWeightBrutto(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Characteristics */}
      <Card>
        <CardHeader>
          <CardTitle>Характеристики</CardTitle>
        </CardHeader>
        <CardContent>
          <CharacteristicsFields
            subjectID={subjectID}
            values={charValues}
            onChange={(id, value) =>
              setCharValues((prev) => ({ ...prev, [id]: value }))
            }
          />
        </CardContent>
      </Card>

      {/* Sizes */}
      <Card>
        <CardHeader>
          <CardTitle>Размеры</CardTitle>
        </CardHeader>
        <CardContent>
          <SizesEditor sizes={sizes} onChange={setSizes} />
        </CardContent>
      </Card>

      <Separator />

      {/* Submit */}
      <div className="flex gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isEdit ? "Сохранить" : "Создать карточку"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/products")}
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}
