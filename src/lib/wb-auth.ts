import { NextRequest, NextResponse } from "next/server";

export function checkAuth(request: NextRequest): NextResponse | null {
  const auth = request.headers.get("Authorization");
  if (!auth || !auth.startsWith("Bearer ")) {
    return NextResponse.json(
      {
        title: "unauthorized",
        detail: "token is missing or invalid",
        requestId: crypto.randomUUID(),
        origin: "wb-mock",
        status: 401,
        statusText: "Unauthorized",
        timestamp: new Date().toISOString(),
      },
      { status: 401 }
    );
  }
  return null;
}
