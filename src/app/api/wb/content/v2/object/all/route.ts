import { NextRequest, NextResponse } from "next/server";
import { checkAuth } from "@/lib/wb-auth";

export const dynamic = "force-dynamic";

const subjects = [
  { subjectID: 2032, parentID: 306, subjectName: "Футболки", parentName: "Одежда" },
  { subjectID: 184, parentID: 306, subjectName: "Рубашки", parentName: "Одежда" },
  { subjectID: 191, parentID: 306, subjectName: "Джинсы", parentName: "Одежда" },
  { subjectID: 193, parentID: 306, subjectName: "Куртки", parentName: "Одежда" },
  { subjectID: 5765, parentID: 115, subjectName: "Кроссовки", parentName: "Обувь" },
  { subjectID: 5766, parentID: 115, subjectName: "Ботинки", parentName: "Обувь" },
  { subjectID: 6621, parentID: 463, subjectName: "Рюкзаки", parentName: "Сумки" },
  { subjectID: 6622, parentID: 463, subjectName: "Сумки дорожные", parentName: "Сумки" },
  { subjectID: 4853, parentID: 479, subjectName: "Чехлы для смартфонов", parentName: "Электроника" },
  { subjectID: 4854, parentID: 479, subjectName: "Наушники", parentName: "Электроника" },
  { subjectID: 7001, parentID: 542, subjectName: "Спортивные костюмы", parentName: "Спорт" },
  { subjectID: 7002, parentID: 621, subjectName: "Кремы для лица", parentName: "Красота" },
];

export async function GET(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const { searchParams } = request.nextUrl;
  const name = searchParams.get("name")?.toLowerCase();
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "30"), 1000);
  const offset = parseInt(searchParams.get("offset") ?? "0");
  const parentID = searchParams.get("parentID")
    ? parseInt(searchParams.get("parentID")!)
    : undefined;

  let filtered = subjects;

  if (name) {
    filtered = filtered.filter((s) =>
      s.subjectName.toLowerCase().includes(name)
    );
  }

  if (parentID !== undefined) {
    filtered = filtered.filter((s) => s.parentID === parentID);
  }

  const page = filtered.slice(offset, offset + limit);

  return NextResponse.json({
    data: page,
    error: false,
    errorText: "",
    additionalErrors: null,
  });
}
