import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = await getDb();

  //join clicks with sessions to split human vs bot per product
  const result = db.exec(`
    SELECT
      c.product,
      COUNT(*) as total_clicks,
      SUM(CASE WHEN s.is_suspicious = 0 THEN 1 ELSE 0 END) as human_clicks,
      SUM(CASE WHEN s.is_suspicious = 1 THEN 1 ELSE 0 END) as bot_clicks
    FROM clicks c
    LEFT JOIN sessions s ON c.session_id = s.session_id
    WHERE c.product != ''
    GROUP BY c.product
    ORDER BY total_clicks DESC
  `);

  if (result.length === 0) return NextResponse.json([]);

  const { columns, values } = result[0];
  const products = values.map((row) => {
    const obj: Record<string, unknown> = {};
    columns.forEach((col, i) => (obj[col] = row[i]));
    const total = (obj.total_clicks as number) || 1;
    const bot = (obj.bot_clicks as number) || 0;
    obj.bot_percentage = Math.round((bot / total) * 100);
    return obj;
  });

  return NextResponse.json(products);
}
