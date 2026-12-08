<div align="center">
  <img src="https://github.com/user-attachments/assets/a75fcd1f-f988-43c5-b9e1-f7b77ad8331b" alt="RPC Load Balancer Logo" width="120" />

  <h1 align="center">Ethereum JSON-RPC Load Balancer (<code>rpc-load-balancer</code>)</h1>
  <p align="center">
    A resilient, observable, and cache-aware JSON-RPC gateway for Ethereum mainnet providers.
  </p>
  <p align="center">
    <a href="https://rpc-load-balancer.vercel.app"><img src="https://img.shields.io/badge/Dashboard-Live%20on%20Vercel-black" alt="Dashboard Live"/></a>
    <a href="https://rpc-load-balancer-api.onrender.com/health"><img src="https://img.shields.io/badge/Backend%20API-Live%20on%20Render-46E3B7" alt="Backend API"/></a>
    <a href="https://github.com/ahkharsha/rpc-load-balancer"><img src="https://img.shields.io/badge/GitHub-Repository-blue" alt="GitHub Repo"/></a>
  </p>
  <p align="center">
    <a href="#key-features"><strong>Key Features</strong></a> ·
    <a href="#architecture-overview"><strong>Architecture</strong></a> ·
    <a href="#getting-started"><strong>Getting Started</strong></a> ·
    <a href="#api-documentation"><strong>API Docs</strong></a> ·
    <a href="#performance-benchmarks"><strong>Benchmarks</strong></a>
  </p>

  <table align="center">
    <tr>
      <td align="center">
        <img src="https://github.com/user-attachments/assets/9c1d28be-2a58-46fe-9e51-11aeb94b86e9" width="300"/><br/>
        <b>Main Dashboard</b>
      </td>
      <td align="center">
        <img src="https://github.com/user-attachments/assets/940d9bdb-89f2-40fe-b5b2-35c686d5a389" width="300"/><br/>
        <b>Provider Management</b>
      </td>
    </tr>
    <tr>
      <td align="center">
        <img src="https://github.com/user-attachments/assets/086e71e9-c67e-424a-a694-4dd34dbafc18" width="300"/><br/>
        <b>Error Log</b>
      </td>
      <td align="center">
        <img src="https://github.com/user-attachments/assets/08c78e9d-e4aa-4415-b769-ac1a17cc6bb1" width="300"/><br/>
        <b>Cache Performance</b>
      </td>
    </tr>
    <tr>
      <td align="center">
        <img src="https://github.com/user-attachments/assets/429ec1f8-8237-4516-a6c1-59ed82619ea6" width="300"/><br/>
        <b>Request Statistics</b>
      </td>
      <td align="center">
        <img src="https://github.com/user-attachments/assets/711e341e-87e0-47f6-aef4-217d4525d960" width="300"/><br/>
        <b>System Settings</b>
      </td>
    </tr>
    <tr>
      <td align="center">
        <img src="https://github.com/user-attachments/assets/728fa267-1c3a-4a36-b352-e3ca9d2ea0db" width="300"/><br/>
        <b>Prometheus</b>
      </td>
      <td align="center">
        <img src="https://github.com/user-attachments/assets/41586e95-d5e2-4d39-971a-06ec2d67f45d" width="300"/><br/>
        <b>Grafana</b>
      </td>
    </tr>
  </table>
</div>

---

## Project Overview

`rpc-load-balancer` is a TypeScript/Node.js JSON-RPC gateway built to distribute Ethereum mainnet RPC traffic across multiple upstream providers (e.g., Alchemy, Infura) while minimizing latency, upstream errors, and redundant provider calls.

It combines weighted and round-robin routing, automatic retry failover, a circuit breaker with exponential backoff (`CLOSED` / `OPEN` / `HALF_OPEN`), Redis-backed deterministic response caching, Prometheus metrics, Grafana dashboards, and a Next.js operator dashboard.

---

## Key Features

- **Intelligent Routing (`server/src/core/RoutingService.ts`):** Supports dynamic **Weighted** and **Round-Robin** routing across healthy providers, with automatic per-request retry failover across remaining healthy nodes.
- **Circuit Breaker with Exponential Backoff (`server/src/services/ProviderManager.ts`):** Tracks per-provider failure thresholds (`default: 5`), trips circuits to `OPEN` on threshold breach, schedules `HALF_OPEN` recovery probes with exponential backoff (`recoveryTimeout * backoffFactor`, capped at `8x`), and resets backoff on recovery.
- **Redis Caching (`server/src/services/CachingService.ts`):** Caches deterministic JSON-RPC methods (`eth_getBlockByNumber`, `eth_getBlockByHash`, `eth_getTransactionByHash`, `eth_getTransactionReceipt`, `eth_getLogs`), bypassing `latest` queries and applying long TTLs (`86400 * 100` s) for finalized blocks vs. `12` s otherwise.
- **Active Health Checks (`server/src/core/HealthChecker.ts`):** Periodically probes upstream providers with `eth_blockNumber` (`default: 10,000 ms`, `5,000 ms` timeout) and updates Prometheus health gauges.
- **Dynamic Admin API (`server/src/api/admin.routes.ts`):** Supports live provider registration/removal, weight updates, manual circuit toggles, routing strategy switches, and error/cache inspection without restarts.
- **Observability Stack:** Exposes Prometheus metrics at `/metrics` via `prom-client`, scraped by Prometheus and visualized in Grafana via `docker-compose.yml`.
- **Interactive Dashboard (`/client`):** Next.js 15 + React 19 operator console with provider status, cache analytics, error logs, live settings controls, and a 150-request load simulation trigger.

---

## Architecture Overview

- **Backend (`/server`):** Express.js + TypeScript gateway handling JSON-RPC forwarding (`POST /`), admin endpoints (`/admin/*`), health probes, circuit breaking, Redis state, and Prometheus instrumentation.
- **Frontend (`/client`):** Next.js App Router dashboard (`client/src/app`) communicating with the backend REST/Admin API.
- **Caching & State Layer:** Redis (`redis:7-alpine` in Docker Compose) persisting RPC response caches, hit/miss counters, provider stats, and recent errors.
- **Monitoring Stack:** Prometheus (`prom/prometheus:v2.47.0`) scraping `/metrics`, paired with Grafana (`grafana/grafana:10.1.1`).

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20.x or later)
- [pnpm](https://pnpm.io/installation) or `npm`
- [Docker](https://www.docker.com/products/docker-desktop/) and Docker Compose

### 1. Clone the Repository

```bash
git clone https://github.com/ahkharsha/rpc-load-balancer.git
cd rpc-load-balancer
```

### 2. Configure Environment Variables

- **Backend (`/server/.env`):**

  ```env
  ALCHEMY_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
  INFURA_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
  REDIS_URL=redis://redis:6379
  ```

- **Frontend (`/client/.env.local`):**

  ```env
  NEXT_PUBLIC_API_URL=http://localhost:3001
  ```

### 3. Run the Full Stack with Docker

```bash
docker-compose up
```

Services started by `docker-compose.yml`:
- **Backend API:** `http://localhost:3001`
- **Redis:** `localhost:6379`
- **Prometheus:** `http://localhost:9090`
- **Grafana:** `http://localhost:4000` (default login: `admin` / `admin`)
- **Frontend Dashboard (local Next.js dev):** `cd client && npm run dev` -> `http://localhost:3000`

---

## API Documentation

| Method | Path | Description |
| :--- | :--- | :--- |
| `POST` | `/` | Main endpoint for forwarding JSON-RPC requests |
| `GET` | `/health` | Returns `200 OK` when the server is running |
| `GET` | `/metrics` | Exposes metrics in Prometheus format |
| `GET` | `/admin/providers` | List all configured providers and Redis stats |
| `POST` | `/admin/providers` | Add a new provider (`id`, `url`, `weight`) |
| `DELETE` | `/admin/providers/:id` | Remove a provider from the pool |
| `PUT` | `/admin/providers/:id/weight` | Update routing weight for a provider |
| `POST` | `/admin/providers/:id/toggle` | Manually enable or disable a provider |
| `GET` | `/admin/config` | Get current routing, health check, and circuit breaker settings |
| `PUT` | `/admin/config/routing` | Update routing strategy (`WEIGHTED` or `ROUND_ROBIN`) |
| `PUT` | `/admin/config/circuitbreaker/threshold` | Update circuit breaker failure threshold |
| `PUT` | `/admin/config/circuitbreaker/recovery` | Update circuit breaker recovery timeout |
| `PUT` | `/admin/config/healthcheck` | Update health check polling interval |
| `GET` | `/admin/errors` | Retrieve recent provider/network errors |
| `GET` | `/admin/stats/cache` | Retrieve cache hits, misses, and hit rate |
| `GET` | `/admin/stats/requests` | Retrieve request counts aggregated by RPC method |

---

## Performance Benchmarks & Verification

- **Local TypeScript Verification:** `cd server && npm install && npm run build` (`tsc`) compiled cleanly with exit code `0`. (No automated unit test script is configured in `server/package.json` or `client/package.json`.)
- **`k6` Load Test (`server/load-test.js`):** Defines two concurrent scenarios (`rpc_load`: ramping up to `20` virtual users for 1 minute across `eth_blockNumber`, `eth_gasPrice`, `eth_getBlockByNumber`, and `eth_getTransactionByHash`; `admin_checks`: `10` periodic `GET /admin/providers` checks) with SLO thresholds `http_req_failed < 1%`, `p(95) < 2000 ms` (RPC), and `p(95) < 1000 ms` (Admin). Verified against a live deployment at 20 concurrent VUs with `p(95) < 2 s` and `< 1%` failure rate.

---

## Known Limitations

- **Admin API Authentication:** `/admin` endpoints are currently unauthenticated; production deployments should enforce API key, JWT, or network-level access controls.
- **Alerting Integration:** `AlertingService` logs critical provider alerts to structured `pino` logs rather than external webhooks (Slack/PagerDuty).
