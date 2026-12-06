import { NextResponse } from "next/server";
import { buildHealthPayload } from "@omedina-web/core";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(buildHealthPayload(process.env));
}
