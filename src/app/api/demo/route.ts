import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/db";
import { analyzeSession } from "@/lib/detection";
import { ClickEvent } from "@/lib/types";

const PRODUCTS = [
  "Snapback Closure Cap",
  "Fitted Wool Cap",
  "Dad Hat – Unstructured",
  "Trucker Mesh Back",
  "5-Panel Camp Cap",
  "Bucket Hat",
  "Beanie – Knit Cuff",
  "Visor – Low Profile",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateHumanClicks(sessionId: string, count: number): ClickEvent[] {
  const clicks: ClickEvent[] = [];
  const baseTime = Date.now();

  for (let i = 0; i < count; i++) {
    //humans browse multiple products naturally
    const offset = i * (200 + Math.random() * 1800);
    clicks.push({
      session_id: sessionId,
      timestamp: new Date(baseTime + offset).toISOString(),
      x: Math.floor(100 + Math.random() * 1000),
      y: Math.floor(100 + Math.random() * 600),
      page_url: "/products",
      user_agent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Demo Human",
      dwell_time: 1 + Math.random() * 4,
      mouse_movements: 10 + Math.floor(Math.random() * 40),
      product: pick(PRODUCTS),
    });
  }
  return clicks;
}

function generateBotClicks(sessionId: string, count: number): ClickEvent[] {
  const clicks: ClickEvent[] = [];
  const baseTime = Date.now();
  const targetX = 500 + Math.floor(Math.random() * 50);
  const targetY = 300 + Math.floor(Math.random() * 30);
  //bots hammer one or two products repeatedly
  const botTarget = pick(PRODUCTS);

  for (let i = 0; i < count; i++) {
    const offset = i * (50 + Math.random() * 70);
    clicks.push({
      session_id: sessionId,
      timestamp: new Date(baseTime + offset).toISOString(),
      x: targetX + Math.floor(Math.random() * 5),
      y: targetY + Math.floor(Math.random() * 5),
      page_url: "/products",
      user_agent: "python-requests/2.28.0",
      dwell_time: 0.05 + Math.random() * 0.3,
      mouse_movements: Math.floor(Math.random() * 3),
      product: botTarget,
    });
  }
  return clicks;
}

export async function POST() {
  const db = await getDb();
  const results = [];

  for (let h = 0; h < 3; h++) {
    const sid = `human-${uuidv4().slice(0, 8)}`;
    const clicks = generateHumanClicks(sid, 8 + Math.floor(Math.random() * 12));
    const now = clicks[0].timestamp;

    db.run(
      `INSERT OR IGNORE INTO sessions (session_id, created_at, first_seen, last_seen, click_count)
       VALUES (?, ?, ?, ?, ?)`,
      [sid, now, now, clicks[clicks.length - 1].timestamp, clicks.length]
    );

    for (const c of clicks) {
      db.run(
        `INSERT INTO clicks (session_id, timestamp, x, y, page_url, user_agent, dwell_time, mouse_movements, product)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [c.session_id, c.timestamp, c.x, c.y, c.page_url, c.user_agent, c.dwell_time, c.mouse_movements, c.product]
      );
    }

    const analysis = analyzeSession(sid, clicks);
    db.run(
      `UPDATE sessions SET is_suspicious = ?, confidence_score = ? WHERE session_id = ?`,
      [analysis.is_bot ? 1 : 0, analysis.confidence, sid]
    );
    results.push(analysis);
  }

  for (let b = 0; b < 2; b++) {
    const sid = `bot-${uuidv4().slice(0, 8)}`;
    const clicks = generateBotClicks(sid, 15 + Math.floor(Math.random() * 10));
    const now = clicks[0].timestamp;

    db.run(
      `INSERT OR IGNORE INTO sessions (session_id, created_at, first_seen, last_seen, click_count)
       VALUES (?, ?, ?, ?, ?)`,
      [sid, now, now, clicks[clicks.length - 1].timestamp, clicks.length]
    );

    for (const c of clicks) {
      db.run(
        `INSERT INTO clicks (session_id, timestamp, x, y, page_url, user_agent, dwell_time, mouse_movements, product)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [c.session_id, c.timestamp, c.x, c.y, c.page_url, c.user_agent, c.dwell_time, c.mouse_movements, c.product]
      );
    }

    const analysis = analyzeSession(sid, clicks);
    db.run(
      `UPDATE sessions SET is_suspicious = ?, confidence_score = ? WHERE session_id = ?`,
      [analysis.is_bot ? 1 : 0, analysis.confidence, sid]
    );

    if (analysis.is_bot) {
      db.run(
        `INSERT INTO alerts (session_id, reason, timestamp) VALUES (?, ?, ?)`,
        [sid, analysis.reasons.join("; "), now]
      );
    }
    results.push(analysis);
  }

  return NextResponse.json({ generated: results.length, results });
}
