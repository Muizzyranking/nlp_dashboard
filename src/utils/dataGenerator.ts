import type {
  MetricSnapshot,
  InferenceRequest,
  IntentLabel,
  SentimentLabel,
  SentimentDataPoint,
  RequestStatus,
  SeverityLevel,
  IntentDistribution,
} from "@/types";

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randInt(min: number, max: number): number {
  return Math.floor(rand(min, max + 1));
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

let _idCounter = 0;
export function generateId(): string {
  return `req_${Date.now()}_${(++_idCounter).toString(36)}`;
}

export class SmoothMetric {
  private value: number;
  private velocity: number = 0;
  private target: number;
  private readonly min: number;
  private readonly max: number;
  private readonly volatility: number;
  private readonly meanReversion: number;

  constructor(
    initial: number,
    min: number,
    max: number,
    volatility = 0.05,
    meanReversion = 0.1,
  ) {
    this.value = initial;
    this.target = initial;
    this.min = min;
    this.max = max;
    this.volatility = volatility;
    this.meanReversion = meanReversion;
  }

  next(): number {
    // Occasionally spike
    if (Math.random() < 0.02) {
      this.target = rand(this.min, this.max);
    }

    // const mid = (this.min + this.max) / 2;
    this.velocity =
      this.velocity * 0.7 +
      (this.target - this.value) * this.meanReversion +
      (Math.random() - 0.5) * (this.max - this.min) * this.volatility;

    this.value = clamp(this.value + this.velocity, this.min, this.max);
    return this.value;
  }

  get current(): number {
    return this.value;
  }
}

const metrics = {
  latency: new SmoothMetric(42, 8, 280, 0.06, 0.08),
  tokens: new SmoothMetric(1200, 400, 3800, 0.05, 0.06),
  rps: new SmoothMetric(48, 5, 120, 0.06, 0.07),
  queue: new SmoothMetric(3, 0, 25, 0.08, 0.12),
  errorRate: new SmoothMetric(0.02, 0, 0.15, 0.04, 0.15),
  cpu: new SmoothMetric(38, 5, 95, 0.04, 0.06),
  memory: new SmoothMetric(2400, 800, 6400, 0.02, 0.04),
  connections: new SmoothMetric(24, 2, 80, 0.05, 0.08),
};

export function generateMetricSnapshot(): MetricSnapshot {
  return {
    timestamp: Date.now(),
    latencyMs: Math.round(metrics.latency.next()),
    tokensPerSec: Math.round(metrics.tokens.next()),
    requestsPerSec: Math.round(metrics.rps.next() * 10) / 10,
    queueDepth: Math.round(metrics.queue.next()),
    errorRate: Math.round(metrics.errorRate.next() * 1000) / 1000,
    cpuUtilization: Math.round(metrics.cpu.next()),
    memoryUsageMb: Math.round(metrics.memory.next()),
    activeConnections: Math.round(metrics.connections.next()),
  };
}

const INTENTS: IntentLabel[] = [
  "question_answering",
  "summarization",
  "sentiment_analysis",
  "translation",
  "code_generation",
  "classification",
  "entity_extraction",
  "conversation",
];

const intentCounts: Record<IntentLabel, number> = {
  question_answering: 320,
  summarization: 180,
  sentiment_analysis: 245,
  translation: 95,
  code_generation: 140,
  classification: 210,
  entity_extraction: 175,
  conversation: 88,
};

const intentLatencies: Record<IntentLabel, SmoothMetric> = {
  question_answering: new SmoothMetric(55, 15, 200, 0.05, 0.1),
  summarization: new SmoothMetric(120, 40, 350, 0.05, 0.1),
  sentiment_analysis: new SmoothMetric(18, 5, 60, 0.04, 0.1),
  translation: new SmoothMetric(80, 25, 220, 0.05, 0.1),
  code_generation: new SmoothMetric(180, 60, 480, 0.06, 0.1),
  classification: new SmoothMetric(12, 4, 45, 0.04, 0.1),
  entity_extraction: new SmoothMetric(22, 6, 70, 0.04, 0.1),
  conversation: new SmoothMetric(35, 10, 120, 0.05, 0.1),
};

export function generateIntentDistribution(): IntentDistribution[] {
  return INTENTS.map((label) => {
    intentCounts[label] = Math.max(10, intentCounts[label] + randInt(-3, 4));
    return {
      label,
      count: intentCounts[label],
      avgLatencyMs: Math.round(intentLatencies[label].next()),
    };
  });
}

const sentimentScore = new SmoothMetric(0.2, -0.95, 0.95, 0.06, 0.05);

export function generateSentimentPoint(): SentimentDataPoint {
  const score = Math.round(sentimentScore.next() * 100) / 100;
  const label: SentimentLabel =
    score > 0.15 ? "positive" : score < -0.15 ? "negative" : "neutral";
  return {
    timestamp: Date.now(),
    score,
    label,
    confidence: Math.round(rand(0.65, 0.99) * 100) / 100,
  };
}

const MODELS = [
  "nlp-base-v3",
  "nlp-large-v2",
  "nlp-fast-v1",
  "nlp-multilingual",
];

const ENTITY_POOL = [
  "OpenAI",
  "Google",
  "BERT",
  "GPT-4",
  "Python",
  "React",
  "TypeScript",
  "London",
  "Paris",
  "Apple",
  "Tesla",
  "Azure",
  "AWS",
  "Kubernetes",
  "Docker",
  "James Lee",
  "Sarah Chen",
  "Q3 Report",
  "Product Launch",
];

const ERROR_MESSAGES = [
  "Context length exceeded",
  "Model timeout after 5000ms",
  "Invalid token sequence",
  "Rate limit hit — queue overflow",
  "OOM: tensor allocation failed",
  "Decoding error: unexpected EOS",
];

export function generateInferenceRequest(): InferenceRequest {
  const intent = pick(INTENTS);
  const latencyMs = Math.round(intentLatencies[intent].current + rand(-10, 15));
  const isError = Math.random() < metrics.errorRate.current;
  const isTimeout = !isError && Math.random() < 0.01;
  const isCached = !isError && !isTimeout && Math.random() < 0.08;

  const status: RequestStatus = isError
    ? "error"
    : isTimeout
      ? "timeout"
      : isCached
        ? "cached"
        : "success";

  const severity: SeverityLevel = isError
    ? Math.random() < 0.3
      ? "critical"
      : "warning"
    : isTimeout
      ? "warning"
      : latencyMs > 200
        ? "warning"
        : Math.random() < 0.05
          ? "debug"
          : "info";

  const sentScore = Math.round(sentimentScore.current * 100) / 100;
  const sentLabel: SentimentLabel =
    sentScore > 0.15 ? "positive" : sentScore < -0.15 ? "negative" : "neutral";

  const entityCount = randInt(0, 4);
  const entities: string[] = [];
  for (let i = 0; i < entityCount; i++) {
    const e = pick(ENTITY_POOL);
    if (!entities.includes(e)) entities.push(e);
  }

  return {
    id: generateId(),
    timestamp: Date.now(),
    model: pick(MODELS),
    intent,
    sentiment: sentLabel,
    sentimentScore: sentScore,
    inputTokens: randInt(12, 512),
    outputTokens: randInt(8, 256),
    latencyMs: Math.max(4, latencyMs),
    status,
    severity,
    entities,
    ...(isError && { errorMessage: pick(ERROR_MESSAGES) }),
  };
}
