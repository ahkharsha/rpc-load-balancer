<div align="center">
  <img src="https://github.com/user-attachments/assets/a75fcd1f-f988-43c5-b9e1-f7b77ad8331b" alt="Project Logo - A stylized network or blockchain icon" width="120" />

  <h1 align="center">Luganodes Task 2 - Production-Grade Ethereum RPC Load Balancer</h1>
  <p align="center">
    An intelligent, resilient, and observable JSON-RPC gateway for the Ethereum mainnet.
  </p>
  <p align="center">
    This project was completed by A Harsha Kumar (22BCE1728) from VIT Chennai as part of the Luganodes SDE hiring task.
  </p>
  <p align="center">
    <a href="#-key-features"><strong>Key Features</strong></a> ·
    <a href="#-architecture-overview"><strong>Architecture</strong></a> ·
    <a href="#-getting-started"><strong>Getting Started</strong></a> ·
    <a href="#-api-documentation"><strong>API Docs</strong></a> ·
    <a href="#-deployment"><strong>Deployment</strong></a>
  </p>
  <p align="center">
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

<br/>

</p>

</div>

---

## 🚀 Project Overview

This project is a production-grade JSON-RPC load balancer designed to intelligently route requests across multiple Ethereum mainnet RPC providers. It was built to solve the challenges of maintaining high reliability and optimizing costs when dealing with external RPC services.

The system goes beyond simple round-robin routing by incorporating health monitoring, a circuit breaker pattern for auto-failover, an intelligent caching layer with Redis, and a complete observability stack with Prometheus and Grafana. An operator-facing dashboard provides real-time insights and control over the entire system.

>  *Caption: The operator dashboard provides a real-time system overview.*

  - **Frontend Dashboard:** [https://22bce1728-luganodes-lb.vercel.app/](https://www.google.com/search?q=https://22bce1728-luganodes-lb.vercel.app/)
  - **Backend API Endpoint:** [https://two2bce1728-luganodes-endpoint.onrender.com/](https://two2bce1728-luganodes-endpoint.onrender.com/)
  - 🎥 <b>Demo Video:</b> <a href="https://drive.google.com/file/d/1kVwObL-WMYRo58N_lv8fQQJY0EkEinW4/view" target="_blank">Watch Here</a>

---

## ✨ Key Features

-   **🧠 Intelligent Routing:** Supports both **Weighted** and **Round-Robin** strategies across healthy providers.
-   **🛡️ High Availability:** Implements a **Circuit Breaker** pattern to automatically detect and isolate failing providers, with exponential backoff for recovery.
-   **⚡ Smart Caching:** Uses **Redis** to cache responses for deterministic RPC calls (e.g., finalized blocks), drastically reducing redundant requests and costs.
-   **🎛️ Dynamic Configuration:** A full **Admin API** allows operators to add/remove providers, update weights, and manually toggle provider status without downtime.
-   **📊 Full Observability:** Exposes detailed metrics for **Prometheus**. The local setup includes a **Grafana** dashboard for visualizing request rates, latency, errors, and cache performance.
-   **🧪 Load Test Simulation:** The dashboard includes a one-click button to simulate a load test against the live API, allowing for real-time performance demonstration.
-   **🐳 Containerized:** The entire local development and monitoring stack is orchestrated with a single `docker-compose up` command.

<p align="center">
  <img src="https://github.com/user-attachments/assets/9c1d28be-2a58-46fe-9e51-11aeb94b86e9" width="800" />
  <br><br>
  <img src="https://github.com/user-attachments/assets/940d9bdb-89f2-40fe-b5b2-35c686d5a389" width="800" />
  <br><br>
  <img src="https://github.com/user-attachments/assets/086e71e9-c67e-424a-a694-4dd34dbafc18" width="800" />
  <br><br>
  <img src="https://github.com/user-attachments/assets/08c78e9d-e4aa-4415-b769-ac1a17cc6bb1" width="800" />
  <br><br>
  <img src="https://github.com/user-attachments/assets/429ec1f8-8237-4516-a6c1-59ed82619ea6" width="800" />
  <br><br>
  <img src="https://github.com/user-attachments/assets/711e341e-87e0-47f6-aef4-217d4525d960" width="800" />

</p>

---

## 🏗️ Architecture Overview

The system is architected as a decoupled frontend/backend application, supported by a robust caching and monitoring stack. This separation of concerns allows for independent scaling and deployment.

> ** & Redis. A separate Docker stack with Prometheus -> Grafana scrapes metrics from the backend.]** > *Caption: High-level system architecture diagram.*

-   **Backend (`/server`):** An **Express.js** application serving as the core load balancing engine. It handles all incoming RPC traffic, manages provider state, caches responses, and exposes metrics.
-   **Frontend (`/client`):** A **Next.js** application that provides the operator dashboard. It communicates with the backend's `/admin` API to display data and allow for system management.
-   **Caching & State Layer:** **Redis** is used as a central, persistent store for both caching RPC responses and storing application state (like provider stats and error logs). This is crucial for consistency in a serverless environment.
-   **Monitoring Stack:**
    -   **Prometheus** is configured to periodically scrape the `/metrics` endpoint on the backend.
    -   **Grafana** connects to Prometheus as a data source to visualize the metrics in meaningful dashboards.
-   **Deployment:**
    -   The frontend is deployed to **Vercel** for a globally distributed, fast user experience.
    -   The backend is deployed as a web service on **Render**, which provides a persistent environment for the Node.js server.
    -   Redis is hosted on **Render Redis** (or a similar service like Upstash).

---

## 🛠️ Getting Started

Follow these instructions to get the entire project, including the monitoring stack, running on your local machine.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v20.x or later)
-   [pnpm](https://pnpm.io/installation)
-   [Docker](https://www.docker.com/products/docker-desktop/) and Docker Compose

### 1. Clone the Repository

```bash
git clone https://github.com/ahkharsha/luganodes-lb-assignment
cd luganodes-lb-assignment
````

### 2\. Configure Environment Variables

You will need to create two `.env` files.

  - **Backend (`/server/.env`):**

    ```env
    # Your RPC Provider URLs
    ALCHEMY_URL=[https://eth-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY]
    INFURA_URL=[https://mainnet.infura.io/v3/YOUR_INFURA_KEY]

    # URL for your Redis instance (can be a local Docker container or a cloud instance)
    REDIS_URL=redis://redis:6379
    ```

  - **Frontend (`/client/.env.local`):**

    ```env
    # This points the local Next.js app to the local backend server
    NEXT_PUBLIC_API_URL=http://localhost:3001
    ```

### 3\. Install Dependencies

Run the installation command from the root directory.

```bash
pnpm install
```

### 4\. Run the Full Stack with Docker

The easiest way to run everything is with Docker Compose. This command will start the backend, Redis, Prometheus, and Grafana in their own containers.

```bash
docker-compose up
```

### 5\. Access the Services

Once the containers are running, you can access the different parts of the system:

  - **Frontend Dashboard:** [http://localhost:3000](https://localhost:3000)
  - **Backend API:** [http://localhost:3001](http://localhost:3001)
  - **Prometheus:** [http://localhost:9090](httpw://localhost:9090)
  - **Grafana:** [http://localhost:4000](https://localhost:4000) (Login with `admin` / `admin`)

-----

## ⚙️ Configuration

The system can be configured via environment variables and a configuration file in the `server` directory.

  - **Initial Providers & Weights:** `server/src/config/index.ts`
  - **Health Check Interval:** `server/src/config/index.ts`
  - **Circuit Breaker Thresholds:** `server/src/config/index.ts`

All of these can also be updated in real-time via the **Settings** page on the dashboard.

> *Caption: System configuration can be updated in real-time from the dashboard.*

-----

## 📖 API Documentation

The backend exposes an admin API for managing and monitoring the load balancer.

| Method | Path                                 | Description                                        |
| :----- | :----------------------------------- | :------------------------------------------------- |
| `POST` | `/`                                  | Main endpoint for forwarding JSON-RPC requests.    |
| `GET`  | `/health`                            | Returns `200 OK` if the server is running.         |
| `GET`  | `/metrics`                           | Exposes metrics in Prometheus format.              |
| `GET`  | `/admin/providers`                   | Get a list of all providers and their stats.       |
| `POST` | `/admin/providers`                   | Add a new provider to the pool.                    |
| `DELETE` | `/admin/providers/:id`             | Remove a provider from the pool.                   |
| `PUT`  | `/admin/providers/:id/weight`        | Update the routing weight for a specific provider. |
| `POST` | `/admin/providers/:id/toggle`        | Manually enable or disable a provider.             |
| `GET`  | `/admin/config`                      | Get the current system configuration.              |
| `PUT`  | `/admin/config/routing`              | Update the routing strategy (`WEIGHTED` or `ROUND_ROBIN`). |
| `GET`  | `/admin/errors`                      | Get a list of the 50 most recent errors.           |
| `GET`  | `/admin/stats/cache`                 | Get cache statistics (hits, misses, hit rate).     |

-----

## 🧠 Design Decisions & Trade-offs

  - **Redis for Caching & State:** Instead of an in-memory solution, Redis was chosen to provide a distributed, persistent state. This is essential for a serverless deployment model where instances are stateless and ephemeral. An in-memory cache would lose all data on every cold start, making metrics and caching ineffective.
  - **Decoupled Frontend/Backend:** Separating the dashboard from the API allows them to be deployed and scaled independently. Vercel is optimized for Next.js frontends, while Render is ideal for long-running backend services.
  - **Full Observability Stack:** While simple logging would suffice, integrating Prometheus and Grafana provides a production-grade monitoring solution. It allows for powerful queries, historical analysis, and a clear visual representation of system health, which is invaluable for a system where reliability is key.
  - **Serverless-First Backend:** The backend was designed to be stateless, with all persistent data (cache, stats, errors) offloaded to Redis. This makes it perfectly suited for deployment on serverless platforms like Vercel Functions or Render, which can automatically scale based on traffic.

-----

## 📊 Performance Benchmarks

A `k6` load testing script (`/server/load-test.js`) was created to simulate realistic traffic. The test includes two scenarios: heavy RPC load from application users and periodic checks from an operator.

The system was tested against the live production deployment.

> *Caption: k6 load test results, showing high throughput with a low error rate.*

The results show that the system can comfortably handle 20 concurrent virtual users, with 95% of requests completing in under 2 seconds and a failure rate below 1%, meeting the defined service-level objectives.

-----

## ⚠️ Known Limitations

  - **Admin API Security:** The `/admin` API endpoints are currently open. In a true production environment, these would be secured using an API key, JWT authentication, or an IP whitelist.
  - **Basic Alerting:** The current system logs critical alerts to the console. A complete solution would integrate Grafana's alerting engine with a service like PagerDuty or Slack for real-time notifications.

-----

## 🌐 Deployment Links

  - **Frontend Dashboard:** [https://22bce1728-luganodes-lb.vercel.app/](https://22bce1728-luganodes-lb.vercel.app/)
  - **Backend API Endpoint:** [https://two2bce1728-luganodes-endpoint.onrender.com/](https://two2bce1728-luganodes-endpoint.onrender.com/)
