import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkAuth } from "@/lib/wb-auth";
import type { GoodsListItem } from "@/types/wb";

export const dynamic = "force-dynamic";

function buildGoodsList(
  db: Awaited<ReturnType<typeof getDb>>,
  nmIDs?: number[]
): GoodsListItem[] {
  const cards = db.data.cards.filter((c) => !c.isDeleted);

  const filtered = nmIDs
    ? cards.filter((c) => nmIDs.includes(c.nmID))
    : cards;

  return filtered.map((card) => {
    const priceEntry = db.data.prices.find((p) => p.nmID === card.nmID);
    const discount = priceEntry?.discount ?? 0;
    const clubDiscount = priceEntry?.clubDiscount ?? 0;

    return {
      nmID: card.nmID,
      vendorCode: card.vendorCode,
      sizes: card.sizes.map((s) => {
        const price = s.price ?? 0;
        const discountedPrice = Math.round(price * (1 - discount / 100));
        const clubDiscountedPrice = Math.round(
          discountedPrice * (1 - clubDiscount / 100)
        );
        return {
          sizeID: s.chrtID,
          price,
          discountedPrice,
          clubDiscountedPrice,
          techSizeName: s.techSize,
        };
      }),
      currencyIsoCode4217: priceEntry?.currencyIsoCode4217 ?? "RUB",
      discount,
      clubDiscount,
      editableSizePrice: priceEntry?.editableSizePrice ?? false,
    };
  });
}

// GET /api/v2/list/goods/filter?limit=10&offset=0&filterNmID=123
export async function GET(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const { searchParams } = request.nextUrl;
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "10"), 1000);
  const offset = parseInt(searchParams.get("offset") ?? "0");
  const filterNmID = searchParams.get("filterNmID");

  const db = await getDb();

  const nmIDs = filterNmID ? [parseInt(filterNmID)] : undefined;
  const allGoods = buildGoodsList(db, nmIDs);
  const page = allGoods.slice(offset, offset + limit);

  return NextResponse.json({
    data: { listGoods: page },
    error: false,
    errorText: "",
  });
}

// POST /api/v2/list/goods/filter  { nmList: [123, 456] }
export async function POST(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const body: { nmList: number[] } = await request.json();

  if (!body.nmList || !Array.isArray(body.nmList)) {
    return NextResponse.json(
      { data: null, error: true, errorText: "nmList is required" },
      { status: 400 }
    );
  }

  const db = await getDb();
  const goods = buildGoodsList(db, body.nmList);

  return NextResponse.json({
    data: { listGoods: goods },
    error: false,
    errorText: "",
  });
}
