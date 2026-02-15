import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_API_URL || "http://localhost:3000";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams.toString();
  const url = `${BACKEND_URL}/transactions/summary${searchParams ? `?${searchParams}` : ""}`;

  const res = await fetch(url);
  const data: unknown = await res.json();
  return NextResponse.json(data, { status: res.status });
}
