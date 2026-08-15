# SitePulse

[![CI](https://github.com/shditz/sitepulse/actions/workflows/ci.yml/badge.svg)](https://github.com/shditz/sitepulse/actions/workflows/ci.yml)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Docker](https://img.shields.io/badge/docker-ready-blue.svg)](Dockerfile)

SitePulse is a lightweight, privacy-focused self-hosted analytics dashboard built with SvelteKit, SQLite, TypeScript, and Chart.js. It computes accurate website sessions, bounce rates, and traffic trends on-the-fly via database window functions with zero third-party tracking scripts.

---

## Features

- **Privacy-Friendly & Lightweight**: Direct SQLite storage with zero cookies or external tracking servers.
- **Inactivity Sessionization**: Computes accurate website sessions, bounce rates, and durations directly in SQLite via window functions without storing redundant session rows.
- **Real-Time Server Aggregation**: Pre-aggregates metrics server-side so clients receive only compact data models.
- **Interactive Visualizations**: Time-series charts for unique visitors and page views with granular period toggling.
- **Traffic Insights**: Automatic referrer domain normalization and top viewed page breakdowns with share percentages.
- **Flexible Date Filtering**: Built-in presets (Today, Yesterday, Last 7 Days, Last 30 Days, This Month) and custom date range picker.
- **Theme Support**: Seamless light and dark mode powered by modern CSS custom properties.

---

## Tech Stack

- **Framework**: [SvelteKit 2](https://svelte.dev/) with Svelte 5 runes
- **Language**: TypeScript
- **Database**: SQLite via [`better-sqlite3`](https://github.com/WiseLibs/better-sqlite3)
- **Visualizations**: [Chart.js](https://www.chartjs.org/)
- **Adapter**: `@sveltejs/adapter-node`
- **Testing**: [Vitest](https://vitest.dev/)
- **Styling**: Pure CSS Design Tokens

---

## Database Architecture

Data is stored in a single indexed SQLite table:

```sql
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    path TEXT NOT NULL,
    visitor_id TEXT NOT NULL,
    referrer TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at);
CREATE INDEX IF NOT EXISTS idx_events_visitor_created ON events(visitor_id, created_at);
CREATE INDEX IF NOT EXISTS idx_events_type_created ON events(type, created_at);
CREATE INDEX IF NOT EXISTS idx_events_path ON events(path);
```

### Session Calculation Strategy

SitePulse uses a **30-minute inactivity window** evaluated via SQLite window functions:
1. Events for each `visitor_id` are chronologically ordered.
2. If `(created_at - previous_event_created_at) > 1800` seconds (or if it is the visitor's first event), a new session ID flag is marked.
3. A running sum groups consecutive page views into distinct sessions.
4. **Bounce Rate**: `(sessions with exactly 1 page view) / (total sessions) * 100`.
5. **Average Duration**: `AVG(MAX(timestamp) - MIN(timestamp))` across all sessions in the selected timeframe.

---

## Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/shditz/sitepulse.git
cd sitepulse
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the application
```bash
# Development mode
npm run dev

# (Optional) Seed demo traffic across 45 days
npm run db:seed
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Automated Testing

Run the automated unit and integration test suite:

```bash
npm test
```

---

## Client Tracking Script

To track any website automatically, include the built-in tracking script inside your website's `<head>`:

```html
<script 
  src="https://your-sitepulse-domain.com/tracker.js" 
  data-api="https://your-sitepulse-domain.com/api/events" 
  defer>
</script>
```

This script:
- Generates and persists an anonymous visitor ID in `localStorage`
- Records `page_view` events with pathname and referrer
- Supports Single Page Application (SPA) navigation automatically (`popstate` and `pushState`)
- Transmits data asynchronously via `navigator.sendBeacon` or `fetch` (`keepalive: true`)

---

## Ingesting Events (API)

Record page views by sending a `POST` request to `/api/events`:

```bash
curl -X POST http://localhost:5173/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "page_view",
    "path": "/docs/getting-started",
    "visitor_id": "usr_abc123",
    "referrer": "https://google.com/search?q=sitepulse"
  }'
```

### Request Payload

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `type` | string | No | Event type (`page_view` by default, max 50 chars) |
| `path` | string | Yes | Path of the visited page (max 500 chars) |
| `visitor_id` | string | Yes | Anonymized unique visitor identifier (max 100 chars) |
| `referrer` | string | No | Referrer URL or source (max 500 chars, nullable) |

### Responses

- `201 Created`: `{"success": true, "id": 123}`
- `400 Bad Request`: `{"error": "Field \"path\" is required and cannot be empty"}`

---

## Production Deployment

### Option A: Node.js

```bash
npm run build
node build/index.js
```

### Option B: Docker Compose

```bash
docker compose up -d
```

---

## Configuration

| Variable | Default | Description |
| :--- | :--- | :--- |
| `DATABASE_PATH` | `./data/sitepulse.db` | Path to SQLite database file |
| `PORT` | `3000` (prod) / `5173` (dev) | Port to bind application server |

---

## License

This project is licensed under the [MIT License](LICENSE).
