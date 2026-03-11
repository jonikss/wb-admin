import { NextRequest, NextResponse } from "next/server";
import { checkAuth } from "@/lib/wb-auth";

export const dynamic = "force-dynamic";

const characteristicsMap: Record<
  number,
  { charcID: number; name: string; required: boolean; unitName: string; maxCount: number; popular: boolean; charcType: number }[]
> = {
  // Футболки
  2032: [
    { charcID: 14177449, name: "Цвет", required: true, unitName: "", maxCount: 0, popular: true, charcType: 1 },
    { charcID: 14177450, name: "Состав", required: true, unitName: "", maxCount: 0, popular: true, charcType: 1 },
    { charcID: 50, name: "Пол", required: true, unitName: "", maxCount: 1, popular: true, charcType: 1 },
    { charcID: 51, name: "Страна производства", required: false, unitName: "", maxCount: 1, popular: false, charcType: 1 },
    { charcID: 52, name: "Сезон", required: false, unitName: "", maxCount: 0, popular: false, charcType: 1 },
  ],
  // Кроссовки
  5765: [
    { charcID: 14177449, name: "Цвет", required: true, unitName: "", maxCount: 0, popular: true, charcType: 1 },
    { charcID: 14177450, name: "Состав", required: true, unitName: "", maxCount: 0, popular: true, charcType: 1 },
    { charcID: 50, name: "Пол", required: true, unitName: "", maxCount: 1, popular: true, charcType: 1 },
    { charcID: 25471, name: "Вес товара без упаковки (г)", required: false, unitName: "г", maxCount: 1, popular: false, charcType: 4 },
  ],
  // Рюкзаки
  6621: [
    { charcID: 14177449, name: "Цвет", required: true, unitName: "", maxCount: 0, popular: true, charcType: 1 },
    { charcID: 14177450, name: "Состав", required: true, unitName: "", maxCount: 0, popular: true, charcType: 1 },
    { charcID: 53, name: "Объём, л", required: false, unitName: "л", maxCount: 1, popular: false, charcType: 4 },
  ],
  // Чехлы для смартфонов
  4853: [
    { charcID: 14177449, name: "Цвет", required: true, unitName: "", maxCount: 0, popular: true, charcType: 1 },
    { charcID: 14177450, name: "Состав", required: false, unitName: "", maxCount: 0, popular: false, charcType: 1 },
    { charcID: 54, name: "Совместимость", required: false, unitName: "", maxCount: 0, popular: true, charcType: 1 },
  ],
};

// Default characteristics for unknown subjects
const defaultCharcs = [
  { charcID: 14177449, name: "Цвет", required: true, unitName: "", maxCount: 0, popular: true, charcType: 1 },
  { charcID: 14177450, name: "Состав", required: false, unitName: "", maxCount: 0, popular: false, charcType: 1 },
];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ subjectId: string }> }
) {
  const authError = checkAuth(request);
  if (authError) return authError;

  const { subjectId } = await params;
  const id = parseInt(subjectId);
  const charcs = characteristicsMap[id] ?? defaultCharcs;

  return NextResponse.json({
    data: charcs.map((c) => ({
      ...c,
      subjectName: "",
      subjectID: id,
    })),
    error: false,
    errorText: "",
    additionalErrors: null,
  });
}
