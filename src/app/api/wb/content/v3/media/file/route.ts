import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkAuth } from "@/lib/wb-auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/bmp": "bmp",
};

export async function POST(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const nmIdHeader = request.headers.get("X-Nm-Id");
  const photoNumberHeader = request.headers.get("X-Photo-Number");

  if (!nmIdHeader) {
    return NextResponse.json(
      {
        data: null,
        error: true,
        errorText: "X-Nm-Id header is required",
        additionalErrors: null,
      },
      { status: 400 }
    );
  }

  const nmId = parseInt(nmIdHeader, 10);
  const photoNumber = photoNumberHeader ? parseInt(photoNumberHeader, 10) : 1;

  const formData = await request.formData();
  const file = formData.get("uploadfile") as File | null;

  if (!file) {
    return NextResponse.json(
      {
        data: null,
        error: true,
        errorText: "uploadfile is required",
        additionalErrors: null,
      },
      { status: 400 }
    );
  }

  const db = await getDb();
  const card = db.data.cards.find((c) => c.nmID === nmId && !c.isDeleted);

  if (!card) {
    return NextResponse.json(
      {
        data: null,
        error: true,
        errorText: `Card with nmID ${nmId} not found`,
        additionalErrors: null,
      },
      { status: 404 }
    );
  }

  const ext = MIME_TO_EXT[file.type] ?? "jpg";
  const uploadsDir = path.join(process.cwd(), "public", "uploads", String(nmId));
  await mkdir(uploadsDir, { recursive: true });

  const fileName = `${photoNumber}.${ext}`;
  const filePath = path.join(uploadsDir, fileName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);

  const photoUrl = `/uploads/${nmId}/${fileName}`;
  const photo = {
    big: photoUrl,
    c246x328: photoUrl,
    c516x688: photoUrl,
    square: photoUrl,
    tm: photoUrl,
  };

  // Insert or replace at position
  const index = photoNumber - 1;
  while (card.photos.length < index) {
    card.photos.push({
      big: "",
      c246x328: "",
      c516x688: "",
      square: "",
      tm: "",
    });
  }
  if (index < card.photos.length) {
    card.photos[index] = photo;
  } else {
    card.photos.push(photo);
  }

  card.updatedAt = new Date().toISOString();
  await db.write();

  return NextResponse.json({
    data: null,
    error: false,
    errorText: "",
    additionalErrors: null,
  });
}
