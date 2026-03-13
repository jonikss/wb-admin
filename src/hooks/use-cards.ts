"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getCardsList,
  uploadCards,
  updateCards,
  deleteCards,
} from "@/lib/wb-client";
import type {
  CardsListRequest,
  CardUploadItem,
  CardUpdateItem,
} from "@/types/wb";

interface UseCardsParams {
  limit?: number;
  ascending?: boolean;
  withPhoto?: number;
  textSearch?: string;
  tagIDs?: number[];
  objectIDs?: number[];
  brands?: string[];
}

export function useCards(params: UseCardsParams = {}) {
  const { limit = 20, ascending = false, ...filters } = params;

  return useInfiniteQuery({
    queryKey: ["cards", params],
    queryFn: async ({ pageParam }) => {
      const request: CardsListRequest = {
        settings: {
          sort: { ascending },
          cursor: {
            limit,
            ...(pageParam as { updatedAt?: string; nmID?: number }),
          },
          filter: {
            withPhoto: filters.withPhoto ?? -1,
            textSearch: filters.textSearch || undefined,
            tagIDs:
              filters.tagIDs && filters.tagIDs.length > 0
                ? filters.tagIDs
                : undefined,
            objectIDs:
              filters.objectIDs && filters.objectIDs.length > 0
                ? filters.objectIDs
                : undefined,
            brands:
              filters.brands && filters.brands.length > 0
                ? filters.brands
                : undefined,
          },
        },
      };
      return getCardsList(request);
    },
    initialPageParam: {},
    getNextPageParam: (lastPage) => {
      if (lastPage.cursor.total < limit) return undefined;
      return {
        updatedAt: lastPage.cursor.updatedAt,
        nmID: lastPage.cursor.nmID,
      };
    },
  });
}

export function useCreateCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cards: CardUploadItem[]) => uploadCards(cards),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
    },
  });
}

export function useUpdateCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cards: CardUpdateItem[]) => updateCards(cards),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
    },
  });
}

export function useDeleteCards() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (nmIDs: number[]) => deleteCards(nmIDs),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
    },
  });
}
