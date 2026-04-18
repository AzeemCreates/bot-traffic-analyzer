export interface ClickEvent {
  id?: number;
  session_id: string;
  timestamp: string;
  x: number;
  y: number;
  page_url: string;
  user_agent: string;
  dwell_time: number;
  mouse_movements: number;
  product: string;
}

export interface Session {
  id?: number;
  session_id: string;
  created_at: string;
  is_suspicious: number;
  confidence_score: number;
  click_count: number;
  first_seen: string;
  last_seen: string;
}

export interface AnalysisResult {
  session_id: string;
  is_bot: boolean;
  confidence: number;
  reasons: string[];
  scores: {
    velocity: number;
    dwell: number;
    movement: number;
    pattern: number;
    timing: number;
  };
}

export interface Alert {
  id?: number;
  session_id: string;
  reason: string;
  timestamp: string;
}

export interface DashboardStats {
  total_clicks: number;
  total_sessions: number;
  suspicious_sessions: number;
  human_sessions: number;
  avg_confidence: number;
  clicks_per_minute: number;
  recent_alerts: Alert[];
}

export interface ProductStats {
  product: string;
  total_clicks: number;
  human_clicks: number;
  bot_clicks: number;
  bot_percentage: number;
}
