import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkAuth } from "@/lib/wb-auth";
import type { PriceUploadItem } from "@/types/wb";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const body: { data: PriceUploadItem[] } = await request.json();

  if (!body.data || !Array.isArray(body.data) || body.data.length === 0) {
    return NextResponse.json(
      {
        data: null,
        error: true,
        errorText: "data must be a non-empty array",
        additionalErrors: null,
      },
      { status: 400 }
    );
  }

  const db = await getDb();
  const now = new Date().toISOString();

  for (const item of body.data) {
    const card = db.data.cards.find((c) => c.nmID === item.nmID);
    if (!card) continue;

    let priceEntry = db.data.prices.find((p) => p.nmID === item.nmID);
    if (!priceEntry) {
      priceEntry = {
        nmID: item.nmID,
        discount: 0,
        clubDiscount: 0,
        currencyIsoCode4217: "RUB",
        editableSizePrice: false,
      };
      db.data.prices.push(priceEntry);
    }

    if (item.price !== undefined) {
      // Update price on all sizes
      for (const size of card.sizes) {
        size.price = item.price;
      }
    }

    if (item.discount !== undefined) {
      priceEntry.discount = item.discount;
    }

    card.updatedAt = now;
  }

  await db.write();

  return NextResponse.json({
    data: null,
    error: false,
    errorText: "",
    additionalErrors: null,
  });
}
