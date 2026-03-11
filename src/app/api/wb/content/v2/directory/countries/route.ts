import { NextRequest, NextResponse } from "next/server";
import { checkAuth } from "@/lib/wb-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  return NextResponse.json({
    data: [
      { id: 15000170, name: "Китай", fullName: "Китайская Народная Республика" },
      { id: 15000001, name: "Россия", fullName: "Российская Федерация" },
      { id: 15000044, name: "Турция", fullName: "Турецкая Республика" },
      { id: 15000064, name: "Бангладеш", fullName: "Народная Республика Бангладеш" },
      { id: 15000032, name: "Индия", fullName: "Республика Индия" },
      { id: 15000055, name: "Вьетнам", fullName: "Социалистическая Республика Вьетнам" },
      { id: 15000078, name: "Узбекистан", fullName: "Республика Узбекистан" },
      { id: 15000091, name: "Беларусь", fullName: "Республика Беларусь" },
      { id: 15000102, name: "Италия", fullName: "Итальянская Республика" },
      { id: 15000113, name: "Германия", fullName: "Федеративная Республика Германия" },
    ],
    error: false,
    errorText: "",
    additionalErrors: null,
  });
}
