import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { rowsToObjects } from "@/lib/helpers";

export async function GET() {
  const db = await getDb();
  const result = db.exec(
    "SELECT * FROM alerts ORDER BY timestamp DESC LIMIT 25"
  );

  return NextResponse.json(rowsToObjects(result));
}
