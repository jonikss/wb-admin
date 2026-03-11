import { NextRequest, NextResponse } from "next/server";
import { checkAuth } from "@/lib/wb-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  return NextResponse.json({
    data: [
      { id: 306, name: "Одежда", isVisible: true },
      { id: 479, name: "Электроника", isVisible: true },
      { id: 115, name: "Обувь", isVisible: true },
      { id: 232, name: "Аксессуары", isVisible: true },
      { id: 463, name: "Сумки", isVisible: true },
      { id: 542, name: "Спорт", isVisible: true },
      { id: 621, name: "Красота", isVisible: true },
      { id: 718, name: "Дом", isVisible: true },
    ],
    error: false,
    errorText: "",
    additionalErrors: null,
  });
}
