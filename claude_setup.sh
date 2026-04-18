#!/bin/bash
# Smart Click Analyzer — Claude Code config setup
# Run from project root: bash claude_setup.sh

set -e

mkdir -p .claude/docs

if [ ! -f CLAUDE.md ]; then
cat > CLAUDE.md << 'EOF'
# Smart Click Analyzer — Claude conventions

## Project
Next.js 14+ (App Router) web app that tracks, analyzes, and visualizes click patterns using AI-powered anomaly detection to distinguish human vs bot traffic.

## Stack
- Framework: Next.js 14, TypeScript, App Router
- UI: shadcn/ui + Tailwind CSS
- Charts: Recharts or Chart.js
- State: React hooks only (useState, useEffect)
- Backend: Next.js API Routes (app/api/)
- DB: SQLite via Better-SQLite3
- Detection: Custom TypeScript ML logic

## What Claude must NOT do
- Rewrite full files unprompted — targeted edits only
- Add unrequested features or extra logic
- Switch away from Better-SQLite3 to another DB
- Use any state management library — hooks only
- Change the schema without being asked

## Conventions
- Comments explain WHY not WHAT, narrative style
- No # --- dividers, no space between # and comment text
- Full file output when a file is touched
- Prefer early returns, no nested conditionals
- API routes live in app/api/ only

## Schema (do not alter without instruction)
- clicks: id, session_id, timestamp, x, y, page_url, user_agent, dwell_time, mouse_movements
- sessions: id, session_id, created_at, is_suspicious, confidence_score
- alerts: id, session_id, reason, timestamp

## Detection thresholds (source of truth)
- Click velocity bot threshold: >8 clicks/sec
- Dwell time human avg: 1-5 sec, bot: <0.5 sec
- Mouse movements human: 10-50, bot: 0-5
- Pattern repetition bot: >70% coordinate similarity
- Timing regularity: low std deviation = bot

## References
- Schema detail: .claude/docs/schema.md
- Detection algorithm: .claude/docs/detection.md
- API contracts: .claude/docs/api.md
EOF
echo "Created CLAUDE.md"
else
echo "CLAUDE.md exists — skipping"
fi

cat > .claude/settings.json << 'EOF'
{
  "model": "claude-sonnet-4-20250514",
  "maxOutputTokens": 4096,
  "disableAutoMemory": true,
  "backgroundTasks": false,
  "mcpServers": []
}
EOF
echo "Created .claude/settings.json"

touch .claude/docs/schema.md .claude/docs/detection.md .claude/docs/api.md
echo "Created .claude/docs/ placeholders"

echo ""
echo "Done. Fill in .claude/docs/ files with heavy detail to keep CLAUDE.md lean."
