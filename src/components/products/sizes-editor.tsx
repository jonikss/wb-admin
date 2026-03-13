"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";

export interface SizeRow {
  chrtID?: number;
  techSize: string;
  wbSize: string;
  price: number | "";
  skus: string;
}

interface SizesEditorProps {
  sizes: SizeRow[];
  onChange: (sizes: SizeRow[]) => void;
}

export function SizesEditor({ sizes, onChange }: SizesEditorProps) {
  function addSize() {
    onChange([...sizes, { techSize: "", wbSize: "", price: "", skus: "" }]);
  }

  function removeSize(index: number) {
    onChange(sizes.filter((_, i) => i !== index));
  }

  function updateSize(index: number, field: keyof SizeRow, value: string) {
    const updated = [...sizes];
    if (field === "price") {
      updated[index] = { ...updated[index], [field]: value ? parseInt(value) : "" };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    onChange(updated);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_1fr_1fr_1fr_40px] gap-2 text-sm font-medium text-muted-foreground">
        <Label>Размер</Label>
        <Label>Рос. размер</Label>
        <Label>Цена, ₽</Label>
        <Label>Баркод</Label>
        <div />
      </div>
      {sizes.map((size, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_1fr_1fr_40px] gap-2">
          <Input
            value={size.techSize}
            onChange={(e) => updateSize(i, "techSize", e.target.value)}
            placeholder="XL, 42..."
          />
          <Input
            value={size.wbSize}
            onChange={(e) => updateSize(i, "wbSize", e.target.value)}
            placeholder="48, 50..."
          />
          <Input
            type="number"
            value={size.price}
            onChange={(e) => updateSize(i, "price", e.target.value)}
            placeholder="0"
          />
          <Input
            value={size.skus}
            onChange={(e) => updateSize(i, "skus", e.target.value)}
            placeholder="Авто"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => removeSize(i)}
            disabled={sizes.length <= 1}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addSize}>
        <Plus className="mr-2 h-4 w-4" />
        Добавить размер
      </Button>
    </div>
  );
}
