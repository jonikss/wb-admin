"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getGoodsWithPrices,
  uploadPrices,
  uploadSizePrices,
} from "@/lib/wb-client";
import type { PriceUploadItem, SizePriceUploadItem } from "@/types/wb";

interface UseGoodsPricesParams {
  limit?: number;
  offset?: number;
  filterNmID?: number;
}

export function useGoodsPrices(params: UseGoodsPricesParams = {}) {
  return useQuery({
    queryKey: ["prices", params],
    queryFn: () => getGoodsWithPrices(params),
  });
}

export function useUpdatePrices() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: PriceUploadItem[]) => uploadPrices(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prices"] });
    },
  });
}

export function useUpdateSizePrices() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SizePriceUploadItem[]) => uploadSizePrices(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prices"] });
    },
  });
}
