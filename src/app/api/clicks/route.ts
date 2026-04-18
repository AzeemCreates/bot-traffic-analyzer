import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { analyzeSession } from "@/lib/detection";
import { rowsToObjects } from "@/lib/helpers";
import { ClickEvent } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await getDb();

  const {
    session_id,
    x,
    y,
    page_url,
    user_agent,
    dwell_time = 0,
    mouse_movements = 0,
    product = "",
  } = body;

  if (!session_id || x == null || y == null) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const now = new Date().toISOString();

  db.run(
    `INSERT INTO clicks (session_id, timestamp, x, y, page_url, user_agent, dwell_time, mouse_movements, product)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [session_id, now, x, y, page_url || "", user_agent || "", dwell_time, mouse_movements, product]
  );

  //upsert session
  db.run(
    `INSERT INTO sessions (session_id, created_at, first_seen, last_seen, click_count)
     VALUES (?, ?, ?, ?, 1)
     ON CONFLICT(session_id) DO UPDATE SET
       click_count = click_count + 1,
       last_seen = ?`,
    [session_id, now, now, now, now]
  );

  //run detection after every click
  const rows = db.exec(
    `SELECT * FROM clicks WHERE session_id = ?`,
    [session_id]
  );

  let analysis = null;
  if (rows.length > 0 && rows[0].values.length >= 3) {
    const clicks = rowsToObjects(rows) as unknown as ClickEvent[];

    analysis = analyzeSession(session_id, clicks);

    db.run(
      `UPDATE sessions SET is_suspicious = ?, confidence_score = ? WHERE session_id = ?`,
      [analysis.is_bot ? 1 : 0, analysis.confidence, session_id]
    );

    //create alert if newly flagged as bot
    if (analysis.is_bot && analysis.reasons.length > 0) {
      db.run(
        `INSERT INTO alerts (session_id, reason, timestamp) VALUES (?, ?, ?)`,
        [session_id, analysis.reasons.join("; "), now]
      );
    }
  }

  return NextResponse.json({ success: true, analysis });
}

export async function GET() {
  const db = await getDb();
  const result = db.exec("SELECT * FROM clicks ORDER BY timestamp DESC LIMIT 100");

  return NextResponse.json(rowsToObjects(result));
}
