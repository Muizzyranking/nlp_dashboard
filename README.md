# NLP Performance Monitor

A production-grade real-time NLP inference monitoring dashboard built with Vue 3, TypeScript, ECharts, Pinia, and Tailwind CSS.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open http://localhost:5173
```

**Requirements:** Node.js 18+

---

## Features

- **Real-time streaming** — mocked generator fires 1–3 inference requests/sec with smooth metric curves
- **5 live charts** — Latency (line+area), Throughput (dual-axis), Intent Distribution (bar), Sentiment Stream (colorized area), Error Rate (bar)
- **8 KPI metric cards** — Avg Latency, Tokens/sec, Req/sec, Error Rate, Queue Depth, CPU, Memory, Connections
- **Stats ribbon** — scrollable quick-glance metrics bar
- **Activity feed** — live inference log with search, status filters, entity tags, severity badges
- **Model health panel** — per-model latency/load bars + system resource gauges
- **Pause/Resume streaming** — freeze the stream without losing data
- **Time range selector** — 1m / 5m / 15m / 30m / 1h windowed views
- **Dark / Light mode** — system preference respected on load, toggle in header
- **Fully responsive** — desktop, tablet, mobile

---

## Architecture

```
src/
├── assets/          # Global CSS (Tailwind + custom tokens)
├── components/
│   ├── cards/       # MetricCard + MetricCardRow
│   ├── charts/      # LatencyChart, ThroughputChart, IntentChart,
│   │                #   SentimentChart, ErrorRateChart
│   ├── feed/        # ActivityFeed (live request log)
│   ├── layout/      # AppHeader
│   └── ui/          # ModelHealthPanel, StatsRibbon
├── composables/
│   └── useChart.ts  # All ECharts option builders (reactive, dark-aware)
├── stores/
│   └── dashboard.ts # Pinia store — single source of truth
├── types/
│   └── index.ts     # All TypeScript interfaces
└── utils/
    ├── chartTheme.ts    # ECharts palette + gradient helpers
    ├── dataGenerator.ts # Streaming engine (SmoothMetric random walks)
    └── formatters.ts    # Time/number formatters
```

---

## State Management

**Pinia** (`src/stores/dashboard.ts`) owns all state:

- Raw ring-buffers: `metricHistory[]`, `feedItems[]`, `sentimentHistory[]`
- Computed windowed slices via `selectedTimeRange`
- Filtered feed via `filterIntents`, `filterStatuses`, `searchQuery`
- Streaming lifecycle: `initialize()` → seeds 5min of history, then starts live timers

---

## Data Streaming Approach

`SmoothMetric` class implements a **mean-reverting random walk** with occasional spikes — produces realistic, smooth curves instead of jittery noise. Four independent intervals drive updates:

| Stream | Interval | Data |
|--------|----------|------|
| Metrics | 1 000ms | Latency, tokens/sec, CPU, memory… |
| Requests | 300–800ms random | Individual inference log entries |
| Intent dist | 3 000ms | Intent count drift |
| Sentiment | 1 500ms | Sentiment score walk |

---

## Rendering Optimization

- **`animation: false`** on high-frequency line/area charts — eliminates frame-skipping under continuous updates
- **`lazyUpdate: true`** on ECharts `update-options` — batches DOM writes to the next animation frame
- **`notMerge: false`** on series-only updates — avoids full option re-parse
- **Pinia `readonly()`** on all exposed state — prevents accidental mutation outside the store
- **Computed windowing** — only the visible time-slice is passed to charts, not the full history buffer
- **Feed virtualization** — renders only the first 80 items; buffer capped at 500
- **`clearInterval` / `clearTimeout` in `stopStreaming()`** — no memory leaks on unmount

---

## Color System

Built on a curated 8-tone data palette (defined in `tailwind.config.js` and `chartTheme.ts`):

| Token | Hex | Use |
|-------|-----|-----|
| `brand` / violet | `#7c5bf6` | Primary brand, request count |
| `teal` | `#14b8a6` | Throughput, tokens |
| `sky` | `#0ea5e9` | Info, connections |
| `amber` | `#f59e0b` | Latency, warnings |
| `emerald` | `#10b981` | Success, healthy, positive |
| `rose` | `#f43f5e` | Errors, critical, negative |
| `violet` | `#8b5cf6` | CPU, secondary brand |
| `orange` | `#f97316` | Memory, P95 |

---

## Trade-offs

- **No WebSocket server** — streaming is mocked client-side; swap `dataGenerator.ts` functions for real WebSocket handlers without touching the store API
- **No virtualized scroll** — feed is capped at 80 visible rows instead of a virtual list; acceptable up to ~500 items
- **ECharts over D3** — higher-level API means faster chart setup and built-in canvas rendering, at the cost of lower-level customization
- **Single Pinia store** — fine for this scale; split into domain stores (`metricsStore`, `feedStore`) for larger apps
