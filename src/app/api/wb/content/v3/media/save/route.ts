import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkAuth } from "@/lib/wb-auth";

export const dynamic = "force-dynamic";

interface MediaSaveBody {
  nmId: number;
  data: string[];
}

export async function POST(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const body: MediaSaveBody = await request.json();

  if (!body.nmId || !Array.isArray(body.data)) {
    return NextResponse.json(
      {
        data: null,
        error: true,
        errorText: "nmId and data[] are required",
        additionalErrors: null,
      },
      { status: 400 }
    );
  }

  const db = await getDb();
  const card = db.data.cards.find(
    (c) => c.nmID === body.nmId && !c.isDeleted
  );

  if (!card) {
    return NextResponse.json(
      {
        data: null,
        error: true,
        errorText: `Card with nmID ${body.nmId} not found`,
        additionalErrors: null,
      },
      { status: 404 }
    );
  }

  // Replace all photos with the new list (matches real WB API behavior)
  card.photos = body.data.map((url) => ({
    big: url,
    c246x328: url,
    c516x688: url,
    square: url,
    tm: url,
  }));

  card.updatedAt = new Date().toISOString();
  await db.write();

  return NextResponse.json({
    data: null,
    error: false,
    errorText: "",
    additionalErrors: null,
  });
}
