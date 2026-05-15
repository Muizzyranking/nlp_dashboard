export interface MetricSnapshot {
  timestamp: number;
  latencyMs: number; // inference latency in ms
  tokensPerSec: number; // token throughput
  requestsPerSec: number; // request rate
  queueDepth: number; // pending requests
  errorRate: number; // 0–1 fraction
  cpuUtilization: number; // 0–100%
  memoryUsageMb: number; // MB
  activeConnections: number;
}

export type IntentLabel =
  | "question_answering"
  | "summarization"
  | "sentiment_analysis"
  | "translation"
  | "code_generation"
  | "classification"
  | "entity_extraction"
  | "conversation";

export interface IntentDistribution {
  label: IntentLabel;
  count: number;
  avgLatencyMs: number;
}

export type SentimentLabel = "positive" | "neutral" | "negative";

export interface SentimentDataPoint {
  timestamp: number;
  score: number; // -1 to 1
  label: SentimentLabel;
  confidence: number; // 0–1
}

export type RequestStatus = "success" | "error" | "timeout" | "cached";
export type SeverityLevel = "info" | "warning" | "critical" | "debug";

export interface InferenceRequest {
  id: string;
  timestamp: number;
  model: string;
  intent: IntentLabel;
  sentiment: SentimentLabel;
  sentimentScore: number;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  status: RequestStatus;
  severity: SeverityLevel;
  entities: string[];
  errorMessage?: string;
}

export type TimeRange = "1m" | "5m" | "15m" | "30m" | "1h";

export interface TimeRangeOption {
  label: string;
  value: TimeRange;
  seconds: number;
}

export type StreamingStatus = "running" | "paused" | "connecting" | "error";

export interface DashboardState {
  streamingStatus: StreamingStatus;
  selectedTimeRange: TimeRange;
  isDarkMode: boolean;
  activeFilters: {
    intents: IntentLabel[];
    statuses: RequestStatus[];
    severities: SeverityLevel[];
  };
}

export interface ChartTheme {
  background: string;
  textColor: string;
  borderColor: string;
  gridColor: string;
  colors: string[];
}
