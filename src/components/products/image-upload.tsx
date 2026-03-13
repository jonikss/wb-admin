"use client";

import { useState, useRef, useCallback } from "react";
import { useUploadMedia, useSaveMediaByUrls } from "@/hooks/use-media";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, X, GripVertical, Loader2, ImagePlus } from "lucide-react";
import { toast } from "sonner";
import type { WbPhoto } from "@/types/wb";

interface ImageUploadProps {
  nmId: number;
  photos: WbPhoto[];
}

export function ImageUpload({ nmId, photos: initialPhotos }: ImageUploadProps) {
  const [photos, setPhotos] = useState<WbPhoto[]>(initialPhotos);
  const [uploading, setUploading] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [uploadedCount, setUploadedCount] = useState(0);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMedia = useUploadMedia();
  const saveMedia = useSaveMediaByUrls();

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files).filter((f) =>
        f.type.startsWith("image/")
      );
      if (fileArray.length === 0) {
        toast.error("Выберите файлы изображений");
        return;
      }
      if (photos.length + fileArray.length > 30) {
        toast.error("Максимум 30 изображений на товар");
        return;
      }

      setUploading(true);
      setUploadingCount(fileArray.length);
      setUploadedCount(0);

      const newPhotos = [...photos];

      for (let i = 0; i < fileArray.length; i++) {
        const photoNumber = newPhotos.length + 1;
        try {
          await uploadMedia.mutateAsync({
            nmId,
            photoNumber,
            file: fileArray[i],
          });

          // Create local preview URL
          const url = URL.createObjectURL(fileArray[i]);
          newPhotos.push({
            big: url,
            c246x328: url,
            c516x688: url,
            square: url,
            tm: url,
          });
          setUploadedCount(i + 1);
        } catch {
          toast.error(`Ошибка загрузки файла ${fileArray[i].name}`);
        }
      }

      setPhotos(newPhotos);
      setUploading(false);
      setUploadingCount(0);
      setUploadedCount(0);

      if (fileArray.length > 0) {
        toast.success(
          `Загружено ${fileArray.length} ${fileArray.length === 1 ? "изображение" : "изображений"}`
        );
      }
    },
    [nmId, photos, uploadMedia]
  );

  const handleDelete = useCallback(
    async (index: number) => {
      const newPhotos = photos.filter((_, i) => i !== index);
      const urls = newPhotos.map((p) => p.big);

      try {
        await saveMedia.mutateAsync({ nmId, urls });
        setPhotos(newPhotos);
        toast.success("Изображение удалено");
      } catch {
        toast.error("Ошибка удаления");
      }
    },
    [nmId, photos, saveMedia]
  );

  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = useCallback(
    async (e: React.DragEvent, dropIndex: number) => {
      e.preventDefault();
      setDragOverIndex(null);

      if (dragIndex === null || dragIndex === dropIndex) {
        setDragIndex(null);
        return;
      }

      const newPhotos = [...photos];
      const [moved] = newPhotos.splice(dragIndex, 1);
      newPhotos.splice(dropIndex, 0, moved);

      setPhotos(newPhotos);
      setDragIndex(null);

      // Save new order via URLs
      const urls = newPhotos.map((p) => p.big);
      try {
        await saveMedia.mutateAsync({ nmId, urls });
        toast.success("Порядок изображений обновлён");
      } catch {
        // Revert on error
        setPhotos(photos);
        toast.error("Ошибка сохранения порядка");
      }
    },
    [dragIndex, nmId, photos, saveMedia]
  );

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDropZone = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleDropZoneDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="space-y-4">
      {/* Photo grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
          {photos.map((photo, index) => (
            <div
              key={index}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              className={`group relative aspect-[3/4] rounded-lg border-2 overflow-hidden cursor-grab active:cursor-grabbing transition-all ${
                dragIndex === index
                  ? "opacity-40 scale-95"
                  : dragOverIndex === index
                    ? "border-primary border-dashed"
                    : "border-border hover:border-muted-foreground/40"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.tm || photo.big}
                alt={`Фото ${index + 1}`}
                className="w-full h-full object-cover"
                draggable={false}
              />

              {/* Number badge */}
              <Badge
                variant="secondary"
                className="absolute top-1 left-1 text-xs px-1.5 py-0"
              >
                {index + 1}
              </Badge>

              {/* Drag handle */}
              <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVertical className="h-4 w-4 text-white drop-shadow-md" />
              </div>

              {/* Delete button */}
              <button
                type="button"
                onClick={() => handleDelete(index)}
                disabled={saveMedia.isPending}
                className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-destructive text-destructive-foreground rounded-full p-1 hover:bg-destructive/90"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload zone */}
      <div
        onDrop={handleDropZone}
        onDragOver={handleDropZoneDragOver}
        onClick={() => fileInputRef.current?.click()}
        className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer p-6"
      >
        {uploading ? (
          <>
            <Loader2 className="h-8 w-8 text-muted-foreground animate-spin" />
            <p className="text-sm text-muted-foreground">
              Загружено {uploadedCount} из {uploadingCount}...
            </p>
          </>
        ) : (
          <>
            {photos.length === 0 ? (
              <ImagePlus className="h-8 w-8 text-muted-foreground" />
            ) : (
              <Upload className="h-8 w-8 text-muted-foreground" />
            )}
            <p className="text-sm text-muted-foreground text-center">
              Перетащите изображения или нажмите для загрузки
            </p>
            <p className="text-xs text-muted-foreground/60">
              JPG, PNG, WebP. Мин. 700x900, макс. 32 МБ. До 30 фото.
            </p>
          </>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFiles(e.target.files);
            e.target.value = "";
          }
        }}
      />

      {photos.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {photos.length}/30 изображений. Перетаскивайте для изменения порядка.
        </p>
      )}
    </div>
  );
}
