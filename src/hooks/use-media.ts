"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadMediaFile, saveMediaByUrls } from "@/lib/wb-client";

export function useUploadMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      nmId,
      photoNumber,
      file,
    }: {
      nmId: number;
      photoNumber: number;
      file: File;
    }) => uploadMediaFile(nmId, photoNumber, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
    },
  });
}

export function useSaveMediaByUrls() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ nmId, urls }: { nmId: number; urls: string[] }) =>
      saveMediaByUrls(nmId, urls),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
    },
  });
}
