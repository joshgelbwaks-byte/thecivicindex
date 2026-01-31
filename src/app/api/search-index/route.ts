import { getSearchIndex } from "@/lib/data";
import { NextResponse } from "next/server";

export async function GET() {
  const index = await getSearchIndex();
  return NextResponse.json(index);
}
