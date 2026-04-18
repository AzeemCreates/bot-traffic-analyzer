/* eslint-disable @typescript-eslint/no-require-imports */
import type { Database } from "sql.js";

let db: Database | null = null;
let initPromise: Promise<Database> | null = null;

async function createDb(): Promise<Database> {
  //use the asm.js build — no WASM file loading needed, works in all environments
  const initSqlJs = require("sql.js/dist/sql-asm.js");
  const SQL = await initSqlJs();
  const database: Database = new SQL.Database();

  database.run(`
    CREATE TABLE IF NOT EXISTS clicks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      x INTEGER,
      y INTEGER,
      page_url TEXT,
      user_agent TEXT,
      dwell_time REAL DEFAULT 0,
      mouse_movements INTEGER DEFAULT 0,
      product TEXT DEFAULT ''
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT UNIQUE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_suspicious INTEGER DEFAULT 0,
      confidence_score REAL DEFAULT 0,
      click_count INTEGER DEFAULT 0,
      first_seen DATETIME,
      last_seen DATETIME
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      reason TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  database.run("CREATE INDEX IF NOT EXISTS idx_session ON clicks(session_id)");
  database.run("CREATE INDEX IF NOT EXISTS idx_timestamp ON clicks(timestamp)");

  return database;
}

export async function getDb(): Promise<Database> {
  if (db) return db;
  //prevent double-init from concurrent requests
  if (!initPromise) {
    initPromise = createDb().then((d) => {
      db = d;
      return d;
    });
  }
  return initPromise;
}
