"use client";

import { useParentCategories, useSubjects } from "@/hooks/use-directories";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

interface CategorySelectProps {
  parentID?: number;
  subjectID?: number;
  onParentChange: (parentID: number) => void;
  onSubjectChange: (subjectID: number, subjectName: string) => void;
  disabled?: boolean;
}

export function CategorySelect({
  parentID,
  subjectID,
  onParentChange,
  onSubjectChange,
  disabled,
}: CategorySelectProps) {
  const { data: parents, isLoading: parentsLoading } = useParentCategories();
  const { data: subjects, isLoading: subjectsLoading } =
    useSubjects(parentID);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label>Родительская категория *</Label>
        {parentsLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : (
          <Select
            value={parentID?.toString() ?? ""}
            onValueChange={(v) => v && onParentChange(parseInt(v))}
            disabled={disabled}
          >
            <SelectTrigger>
              <SelectValue placeholder="Выберите категорию" />
            </SelectTrigger>
            <SelectContent>
              {parents?.data.map((cat) => (
                <SelectItem key={cat.id} value={cat.id.toString()}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="space-y-2">
        <Label>Предмет *</Label>
        {subjectsLoading && parentID ? (
          <Skeleton className="h-10 w-full" />
        ) : (
          <Select
            value={subjectID?.toString() ?? ""}
            onValueChange={(v) => {
              if (!v) return;
              const id = parseInt(v);
              const subject = subjects?.data.find((s) => s.subjectID === id);
              onSubjectChange(id, subject?.subjectName ?? "");
            }}
            disabled={disabled || !parentID}
          >
            <SelectTrigger>
              <SelectValue placeholder="Выберите предмет" />
            </SelectTrigger>
            <SelectContent>
              {subjects?.data.map((sub) => (
                <SelectItem
                  key={sub.subjectID}
                  value={sub.subjectID.toString()}
                >
                  {sub.subjectName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}
