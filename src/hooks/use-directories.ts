"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getParentCategories,
  getSubjects,
  getCharacteristics,
  getColors,
  getKinds,
  getCountries,
  getSeasons,
  getTags,
} from "@/lib/wb-client";

export function useParentCategories() {
  return useQuery({
    queryKey: ["directories", "parentCategories"],
    queryFn: () => getParentCategories(),
    staleTime: Infinity,
  });
}

export function useSubjects(parentID?: number) {
  return useQuery({
    queryKey: ["directories", "subjects", parentID],
    queryFn: () => getSubjects({ parentID, limit: 1000 }),
    enabled: parentID !== undefined,
    staleTime: Infinity,
  });
}

export function useCharacteristics(subjectID?: number) {
  return useQuery({
    queryKey: ["directories", "characteristics", subjectID],
    queryFn: () => getCharacteristics(subjectID!),
    enabled: subjectID !== undefined,
    staleTime: Infinity,
  });
}

export function useColors() {
  return useQuery({
    queryKey: ["directories", "colors"],
    queryFn: () => getColors(),
    staleTime: Infinity,
  });
}

export function useKinds() {
  return useQuery({
    queryKey: ["directories", "kinds"],
    queryFn: () => getKinds(),
    staleTime: Infinity,
  });
}

export function useCountries() {
  return useQuery({
    queryKey: ["directories", "countries"],
    queryFn: () => getCountries(),
    staleTime: Infinity,
  });
}

export function useSeasons() {
  return useQuery({
    queryKey: ["directories", "seasons"],
    queryFn: () => getSeasons(),
    staleTime: Infinity,
  });
}

export function useTags() {
  return useQuery({
    queryKey: ["directories", "tags"],
    queryFn: () => getTags(),
    staleTime: 5 * 60 * 1000,
  });
}
