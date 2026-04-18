import { ClickEvent, AnalysisResult } from "./types";

//thresholds from CLAUDE.md — these are the source of truth
const VELOCITY_BOT_THRESHOLD = 8;
const DWELL_BOT_THRESHOLD = 0.5;
const MOVEMENT_BOT_MAX = 5;
const PATTERN_SIMILARITY_THRESHOLD = 0.7;
const TIMING_STD_DEV_THRESHOLD = 50;

function scoreVelocity(clicks: ClickEvent[]): number {
  if (clicks.length < 2) return 0;

  const timestamps = clicks.map((c) => new Date(c.timestamp).getTime()).sort();
  const intervals: number[] = [];
  for (let i = 1; i < timestamps.length; i++) {
    const gap = (timestamps[i] - timestamps[i - 1]) / 1000;
    if (gap > 0) intervals.push(1 / gap);
  }

  if (intervals.length === 0) return 0;

  const avgVelocity = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  return Math.min(avgVelocity / VELOCITY_BOT_THRESHOLD, 1);
}

function scoreDwell(clicks: ClickEvent[]): number {
  if (clicks.length === 0) return 0;

  const avgDwell =
    clicks.reduce((sum, c) => sum + c.dwell_time, 0) / clicks.length;

  //low dwell time = bot-like
  if (avgDwell < DWELL_BOT_THRESHOLD) return 1;
  if (avgDwell > 5) return 0;
  return 1 - (avgDwell - DWELL_BOT_THRESHOLD) / (5 - DWELL_BOT_THRESHOLD);
}

function scoreMovement(clicks: ClickEvent[]): number {
  if (clicks.length === 0) return 0;

  const avgMovements =
    clicks.reduce((sum, c) => sum + c.mouse_movements, 0) / clicks.length;

  //few mouse movements = bot-like
  if (avgMovements <= MOVEMENT_BOT_MAX) return 1;
  if (avgMovements >= 50) return 0;
  return 1 - (avgMovements - MOVEMENT_BOT_MAX) / (50 - MOVEMENT_BOT_MAX);
}

function scorePattern(clicks: ClickEvent[]): number {
  if (clicks.length < 3) return 0;

  //check coordinate repetition — bots click the same spots
  const coords = clicks.map((c) => `${c.x},${c.y}`);
  const unique = new Set(coords);
  const repetitionRate = 1 - unique.size / coords.length;

  return repetitionRate > PATTERN_SIMILARITY_THRESHOLD ? 1 : repetitionRate / PATTERN_SIMILARITY_THRESHOLD;
}

function scoreTiming(clicks: ClickEvent[]): number {
  if (clicks.length < 3) return 0;

  const timestamps = clicks.map((c) => new Date(c.timestamp).getTime()).sort();
  const intervals: number[] = [];
  for (let i = 1; i < timestamps.length; i++) {
    intervals.push(timestamps[i] - timestamps[i - 1]);
  }

  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance =
    intervals.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) /
    intervals.length;
  const stdDev = Math.sqrt(variance);

  //low standard deviation in timing = robotic precision
  if (stdDev < TIMING_STD_DEV_THRESHOLD) return 1;
  if (stdDev > 500) return 0;
  return 1 - (stdDev - TIMING_STD_DEV_THRESHOLD) / (500 - TIMING_STD_DEV_THRESHOLD);
}

export function analyzeSession(
  sessionId: string,
  clicks: ClickEvent[]
): AnalysisResult {
  const scores = {
    velocity: scoreVelocity(clicks),
    dwell: scoreDwell(clicks),
    movement: scoreMovement(clicks),
    pattern: scorePattern(clicks),
    timing: scoreTiming(clicks),
  };

  //weighted average — velocity and timing matter most
  const weights = { velocity: 0.25, dwell: 0.2, movement: 0.2, pattern: 0.15, timing: 0.2 };
  const confidence =
    scores.velocity * weights.velocity +
    scores.dwell * weights.dwell +
    scores.movement * weights.movement +
    scores.pattern * weights.pattern +
    scores.timing * weights.timing;

  const reasons: string[] = [];
  if (scores.velocity > 0.7) reasons.push("Abnormally high click velocity");
  if (scores.dwell > 0.7) reasons.push("Suspiciously low dwell time");
  if (scores.movement > 0.7) reasons.push("Minimal mouse movement detected");
  if (scores.pattern > 0.7) reasons.push("Repetitive click coordinates");
  if (scores.timing > 0.7) reasons.push("Machine-like timing precision");

  return {
    session_id: sessionId,
    is_bot: confidence > 0.6,
    confidence: Math.round(confidence * 100) / 100,
    reasons,
    scores,
  };
}
