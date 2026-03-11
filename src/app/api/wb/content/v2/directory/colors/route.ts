import { NextRequest, NextResponse } from "next/server";
import { checkAuth } from "@/lib/wb-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  return NextResponse.json({
    data: [
      { name: "белый", parentName: "белый" },
      { name: "черный", parentName: "черный" },
      { name: "серый", parentName: "серый" },
      { name: "красный", parentName: "красный" },
      { name: "синий", parentName: "синий" },
      { name: "зеленый", parentName: "зеленый" },
      { name: "желтый", parentName: "желтый" },
      { name: "оранжевый", parentName: "оранжевый" },
      { name: "розовый", parentName: "розовый" },
      { name: "фиолетовый", parentName: "фиолетовый" },
      { name: "бежевый", parentName: "бежевый" },
      { name: "коричневый", parentName: "коричневый" },
      { name: "голубой", parentName: "синий" },
      { name: "бордовый", parentName: "красный" },
      { name: "прозрачный", parentName: "прозрачный" },
      { name: "хаки", parentName: "зеленый" },
    ],
    error: false,
    errorText: "",
    additionalErrors: null,
  });
}
