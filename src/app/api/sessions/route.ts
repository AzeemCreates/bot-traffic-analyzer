import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { rowsToObjects } from "@/lib/helpers";

export async function GET() {
  const db = await getDb();
  const result = db.exec(
    "SELECT * FROM sessions ORDER BY last_seen DESC LIMIT 50"
  );

  return NextResponse.json(rowsToObjects(result));
}
