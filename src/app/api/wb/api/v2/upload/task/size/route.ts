import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkAuth } from "@/lib/wb-auth";
import type { SizePriceUploadItem } from "@/types/wb";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const body: { data: SizePriceUploadItem[] } = await request.json();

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

    const size = card.sizes.find((s) => s.chrtID === item.sizeID);
    if (size) {
      size.price = item.price;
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
