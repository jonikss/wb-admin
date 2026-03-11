import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkAuth } from "@/lib/wb-auth";
import type { CardUploadItem, WbCard } from "@/types/wb";

export const dynamic = "force-dynamic";

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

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

  const body: CardUploadItem[] = await request.json();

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
    for (const variant of item.variants) {
      db.data.lastNmID++;
      db.data.lastImtID++;

      const sizes = (variant.sizes ?? [{ techSize: "A", wbSize: "1" }]).map(
        (s) => {
          db.data.lastChrtID++;
          return {
            chrtID: db.data.lastChrtID,
            techSize: s.techSize ?? "A",
            wbSize: s.wbSize ?? "1",
            skus: s.skus ?? [generateBarcode()],
            price: s.price,
          };
        }
      );

      const card: WbCard = {
        nmID: db.data.lastNmID,
        imtID: db.data.lastImtID,
        nmUUID: generateUUID(),
        subjectID: item.subjectID,
        subjectName: "",
        vendorCode: variant.vendorCode,
        brand: variant.brand ?? "",
        title: variant.title ?? "",
        description: variant.description ?? "",
        needKiz: false,
        photos: [],
        video: "",
        wholesale: variant.wholesale ?? { enabled: false, quantum: 0 },
        dimensions: {
          length: variant.dimensions?.length ?? 0,
          width: variant.dimensions?.width ?? 0,
          height: variant.dimensions?.height ?? 0,
          weightBrutto: variant.dimensions?.weightBrutto ?? 0,
          isValid: true,
        },
        characteristics: (variant.characteristics ?? []).map((ch) => ({
          id: ch.id,
          value: ch.value,
        })),
        sizes,
        tags: [],
        createdAt: now,
        updatedAt: now,
      };

      db.data.cards.push(card);

      // Create price entry
      const firstSize = sizes[0];
      db.data.prices.push({
        nmID: card.nmID,
        discount: 0,
        clubDiscount: 0,
        currencyIsoCode4217: "RUB",
        editableSizePrice: false,
      });

      // Set price on sizes if provided
      if (firstSize.price) {
        // prices are stored on sizes in the card itself
      }
    }
  }

  await db.write();

  return NextResponse.json({
    data: null,
    error: false,
    errorText: "",
    additionalErrors: {},
  });
}
