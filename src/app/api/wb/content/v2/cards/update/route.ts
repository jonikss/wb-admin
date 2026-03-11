import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkAuth } from "@/lib/wb-auth";
import type { CardUpdateItem } from "@/types/wb";

export const dynamic = "force-dynamic";

function generateBarcode(): string {
  let barcode = "";
  for (let i = 0; i < 13; i++) {
    barcode += Math.floor(Math.random() * 10).toString();
  }
  return barcode;
}

export async function POST(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const body: CardUpdateItem[] = await request.json();

  if (!Array.isArray(body) || body.length === 0) {
    return NextResponse.json(
      {
        data: null,
        error: true,
        errorText: "Request body must be a non-empty array",
        additionalErrors: null,
      },
      { status: 400 }
    );
  }

  const db = await getDb();
  const now = new Date().toISOString();

  for (const item of body) {
    const card = db.data.cards.find((c) => c.nmID === item.nmID);
    if (!card) continue;

    // Card is fully overwritten (per WB API behavior)
    card.vendorCode = item.vendorCode;
    if (item.brand !== undefined) card.brand = item.brand;
    if (item.title !== undefined) card.title = item.title;
    if (item.description !== undefined) card.description = item.description;

    if (item.dimensions) {
      card.dimensions = {
        length: item.dimensions.length ?? card.dimensions.length,
        width: item.dimensions.width ?? card.dimensions.width,
        height: item.dimensions.height ?? card.dimensions.height,
        weightBrutto:
          item.dimensions.weightBrutto ?? card.dimensions.weightBrutto,
        isValid: true,
      };
    }

    if (item.characteristics) {
      card.characteristics = item.characteristics.map((ch) => ({
        id: ch.id,
        value: ch.value,
      }));
    }

    // Update sizes: existing sizes matched by chrtID, new sizes get new chrtID
    card.sizes = item.sizes.map((s) => {
      if (s.chrtID) {
        // Existing size
        const existing = card.sizes.find((es) => es.chrtID === s.chrtID);
        return {
          chrtID: s.chrtID,
          techSize: s.techSize ?? existing?.techSize ?? "",
          wbSize: s.wbSize ?? existing?.wbSize ?? "",
          skus: s.skus ?? existing?.skus ?? [generateBarcode()],
          price: s.price,
        };
      }
      // New size
      db.data.lastChrtID++;
      return {
        chrtID: db.data.lastChrtID,
        techSize: s.techSize ?? "",
        wbSize: s.wbSize ?? "",
        skus: s.skus ?? [generateBarcode()],
        price: s.price,
      };
    });

    card.updatedAt = now;
  }

  await db.write();

  return NextResponse.json({
    data: null,
    error: false,
    errorText: "",
    additionalErrors: {},
  });
}
