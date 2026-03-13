"use client";

import { useCharacteristics } from "@/hooks/use-directories";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

interface CharacteristicsFieldsProps {
  subjectID?: number;
  values: Record<number, string[] | number | string>;
  onChange: (id: number, value: string[] | number | string) => void;
}

export function CharacteristicsFields({
  subjectID,
  values,
  onChange,
}: CharacteristicsFieldsProps) {
  const { data, isLoading } = useCharacteristics(subjectID);

  if (!subjectID) {
    return (
      <p className="text-sm text-muted-foreground">
        Сначала выберите предмет
      </p>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  const charcs = data?.data ?? [];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {charcs.map((ch) => {
        const currentValue = values[ch.charcID];

        if (ch.charcType === 4) {
          // Number type
          return (
            <div key={ch.charcID} className="space-y-2">
              <Label>
                {ch.name}
                {ch.required && " *"}
                {ch.unitName && ` (${ch.unitName})`}
              </Label>
              <Input
                type="number"
                value={typeof currentValue === "number" ? currentValue : ""}
                onChange={(e) =>
                  onChange(
                    ch.charcID,
                    e.target.value ? parseFloat(e.target.value) : ""
                  )
                }
                placeholder={ch.name}
              />
            </div>
          );
        }

        // String array type (charcType === 1 or default)
        const strValue = Array.isArray(currentValue)
          ? currentValue.join(", ")
          : typeof currentValue === "string"
            ? currentValue
            : "";

        return (
          <div key={ch.charcID} className="space-y-2">
            <Label>
              {ch.name}
              {ch.required && " *"}
            </Label>
            <Input
              value={strValue}
              onChange={(e) => {
                const val = e.target.value;
                onChange(
                  ch.charcID,
                  val.includes(",")
                    ? val.split(",").map((s) => s.trim())
                    : [val]
                );
              }}
              placeholder={
                ch.maxCount === 0
                  ? `${ch.name} (через запятую)`
                  : ch.name
              }
            />
          </div>
        );
      })}
    </div>
  );
}
