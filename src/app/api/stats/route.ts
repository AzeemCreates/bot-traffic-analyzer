import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { rowsToObjects } from "@/lib/helpers";

export async function GET() {
  const db = await getDb();

  const clickCount = db.exec("SELECT COUNT(*) as c FROM clicks");
  const sessionCount = db.exec("SELECT COUNT(*) as c FROM sessions");
  const suspiciousCount = db.exec(
    "SELECT COUNT(*) as c FROM sessions WHERE is_suspicious = 1"
  );
  const humanCount = db.exec(
    "SELECT COUNT(*) as c FROM sessions WHERE is_suspicious = 0 AND click_count > 0"
  );
  const avgConf = db.exec(
    "SELECT AVG(confidence_score) as a FROM sessions WHERE click_count > 0"
  );
  const alerts = db.exec(
    "SELECT * FROM alerts ORDER BY timestamp DESC LIMIT 10"
  );

  const val = (r: ReturnType<typeof db.exec>) =>
    r.length > 0 && r[0].values.length > 0 ? (r[0].values[0][0] as number) : 0;

  return NextResponse.json({
    total_clicks: val(clickCount),
    total_sessions: val(sessionCount),
    suspicious_sessions: val(suspiciousCount),
    human_sessions: val(humanCount),
    avg_confidence: Math.round((val(avgConf) || 0) * 100) / 100,
    clicks_per_minute: 0,
    recent_alerts: rowsToObjects(alerts),
  });
}
