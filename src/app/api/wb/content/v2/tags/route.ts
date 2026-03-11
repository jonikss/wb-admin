import { NextRequest, NextResponse } from "next/server";
import { checkAuth } from "@/lib/wb-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  return NextResponse.json({
    data: [
      { id: 1, color: "DEF1DD", name: "Новинка" },
      { id: 2, color: "FEE0E0", name: "Хит продаж" },
      { id: 3, color: "D1CFD7", name: "Распродажа" },
      { id: 4, color: "ECDAFF", name: "Сезонный" },
      { id: 5, color: "E4EAFF", name: "Эксклюзив" },
      { id: 6, color: "FFECC7", name: "Лимитированный" },
    ],
    error: false,
    errorText: "",
    additionalErrors: null,
  });
}
