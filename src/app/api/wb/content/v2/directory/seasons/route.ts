import { NextRequest, NextResponse } from "next/server";
import { checkAuth } from "@/lib/wb-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authError = checkAuth(request);
  if (authError) return authError;

  return NextResponse.json({
    data: ["демисезон", "зима", "лето", "осень", "весна", "всесезон"],
    error: false,
    errorText: "",
    additionalErrors: null,
  });
}
