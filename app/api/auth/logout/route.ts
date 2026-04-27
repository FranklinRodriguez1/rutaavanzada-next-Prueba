import { NextResponse } from "next/server";
import {
  buildClearedAccessCookie,
  buildClearedRefreshCookie,
} from "@/backend/utils/session";

export async function POST() {
  const response = NextResponse.json({ success: true }, { status: 200 });
  response.cookies.set(buildClearedAccessCookie());
  response.cookies.set(buildClearedRefreshCookie());

  return response;
}
