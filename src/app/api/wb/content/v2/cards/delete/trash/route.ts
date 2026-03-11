import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkAuth } from "@/lib/wb-auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const body: { nmIDs: number[] } = await request.json();

  if (!body.nmIDs || !Array.isArray(body.nmIDs) || body.nmIDs.length === 0) {
    return NextResponse.json(
      {
        data: null,
        error: true,
        errorText: "nmIDs must be a non-empty array",
        additionalErrors: null,
      },
      { status: 400 }
    );
  }

  const db = await getDb();
  const now = new Date().toISOString();

  for (const nmID of body.nmIDs) {
    const card = db.data.cards.find((c) => c.nmID === nmID);
    if (card) {
      card.isDeleted = true;
      card.updatedAt = now;
      // Per WB API: new imtID is assigned when moved to trash
      db.data.lastImtID++;
      card.imtID = db.data.lastImtID;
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
