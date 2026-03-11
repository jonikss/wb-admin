import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkAuth } from "@/lib/wb-auth";
import type { CardsListRequest, WbCard } from "@/types/wb";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const body: CardsListRequest = await request.json();
  const { settings } = body;
  const ascending = settings.sort?.ascending ?? false;
  const limit = Math.min(settings.cursor?.limit ?? 10, 100);
  const cursorUpdatedAt = settings.cursor?.updatedAt;
  const cursorNmID = settings.cursor?.nmID;
  const filter = settings.filter;

  const db = await getDb();
  let cards = db.data.cards.filter((c) => !c.isDeleted);

  // Filters
  if (filter) {
    if (filter.withPhoto === 1) {
      cards = cards.filter((c) => c.photos.length > 0);
    } else if (filter.withPhoto === 0) {
      cards = cards.filter((c) => c.photos.length === 0);
    }

    if (filter.textSearch) {
      const search = filter.textSearch.toLowerCase();
      cards = cards.filter(
        (c) =>
          c.vendorCode.toLowerCase().includes(search) ||
          c.title.toLowerCase().includes(search) ||
          c.brand.toLowerCase().includes(search) ||
          String(c.nmID).includes(search) ||
          c.sizes.some((s) => s.skus.some((sku) => sku.includes(search)))
      );
    }

    if (filter.tagIDs && filter.tagIDs.length > 0) {
      cards = cards.filter((c) =>
        c.tags.some((t) => filter.tagIDs!.includes(t.id))
      );
    }

    if (filter.objectIDs && filter.objectIDs.length > 0) {
      cards = cards.filter((c) => filter.objectIDs!.includes(c.subjectID));
    }

    if (filter.brands && filter.brands.length > 0) {
      const brandsLower = filter.brands.map((b) => b.toLowerCase());
      cards = cards.filter((c) =>
        brandsLower.includes(c.brand.toLowerCase())
      );
    }

    if (filter.imtID) {
      cards = cards.filter((c) => c.imtID === filter.imtID);
    }
  }

  // Sort
  cards.sort((a, b) => {
    const dateCompare =
      new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    if (dateCompare !== 0) return ascending ? dateCompare : -dateCompare;
    return ascending ? a.nmID - b.nmID : b.nmID - a.nmID;
  });

  // Cursor-based pagination
  let startIndex = 0;
  if (cursorUpdatedAt && cursorNmID) {
    startIndex = cards.findIndex((c) => {
      if (ascending) {
        return (
          c.updatedAt > cursorUpdatedAt ||
          (c.updatedAt === cursorUpdatedAt && c.nmID > cursorNmID)
        );
      }
      return (
        c.updatedAt < cursorUpdatedAt ||
        (c.updatedAt === cursorUpdatedAt && c.nmID < cursorNmID)
      );
    });
    if (startIndex === -1) startIndex = cards.length;
  }

  const page: WbCard[] = cards.slice(startIndex, startIndex + limit);

  const lastCard = page[page.length - 1];

  return NextResponse.json({
    cards: page,
    cursor: {
      updatedAt: lastCard?.updatedAt ?? "",
      nmID: lastCard?.nmID ?? 0,
      total: page.length,
    },
  });
}
