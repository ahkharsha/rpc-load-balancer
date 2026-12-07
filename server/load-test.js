import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

// --- Custom Metrics for detailed performance tracking ---
const trends = {
  eth_blockNumber: new Trend('eth_blockNumber_duration', true),
  eth_getBlockByNumber: new Trend('eth_getBlockByNumber_duration', true),
  eth_getTransactionByHash: new Trend('eth_getTransactionByHash_duration', true),
  eth_gasPrice: new Trend('eth_gasPrice_duration', true),
  admin_getProviders: new Trend('admin_getProviders_duration', true),
};

// --- Test Configuration ---
export const options = {
  scenarios: {
    // Scenario 1: Simulate heavy RPC traffic from users/applications
    rpc_load: {
      executor: 'ramping-vus', // Ramp up and down Virtual Users (VUs)
      startVUs: 0,
      stages: [
        { duration: '30s', target: 20 }, // Ramp up to 20 users over 30s
        { duration: '1m', target: 20 },  // Maintain 20 users for 1 minute
        { duration: '10s', target: 0 },   // Ramp down
      ],
      exec: 'rpc', // This scenario will run the 'rpc' function
    },
    // Scenario 2: Simulate an operator checking the admin dashboard periodically
    admin_checks: {
      executor: 'per-vu-iterations', // Each VU runs a set number of iterations
      vus: 1, // Only 1 "operator"
      iterations: 10, // The operator checks 10 times
      maxDuration: '2m',
      exec: 'admin', // This scenario will run the 'admin' function
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'], // http errors should be less than 1%
    'http_req_duration{scenario:rpc_load}': ['p(95)<2000'], // 95% of RPC requests should be below 2s
    'http_req_duration{scenario:admin_checks}': ['p(95)<1000'], // 95% of Admin checks should be below 1s
  },
};

// --- Endpoint Configuration ---
// Configure target endpoint via API_ENDPOINT env var or default to local server
const API_ENDPOINT = __ENV.API_ENDPOINT || 'http://localhost:3001/';

// --- Request Payloads ---
const rpcPayloads = [
  { method: 'eth_blockNumber', params: [], id: 1 },
  { method: 'eth_gasPrice', params: [], id: 2 },
  { method: 'eth_getBlockByNumber', params: ['0x5BAD55', true], id: 3 },
  { method: 'eth_getTransactionByHash', params: ['0x2c5e241c5955734241516e87a2a7a9a169b82a201c74b5c770c6a583232049e0'], id: 4 },
  { method: 'eth_getBlockByNumber', params: ['latest', false], id: 5 },
];

// --- Scenario Execution Functions ---

// This function simulates a regular user making RPC calls
export function rpc() {
  const payload = rpcPayloads[Math.floor(Math.random() * rpcPayloads.length)];
  const headers = { 'Content-Type': 'application/json' };
  const res = http.post(API_ENDPOINT, JSON.stringify({ jsonrpc: '2.0', ...payload }), { headers, tags: { name: payload.method } });

  // Add timing to the correct custom metric
  if (trends[payload.method]) {
    trends[payload.method].add(res.timings.duration);
  }

  const logOutput = `[RPC] VU=${__VU} Method=${payload.method} Status=${res.status} Time=${res.timings.duration.toFixed(2)}ms`;
  console.log(logOutput);

  check(res, {
    '[RPC] status is 200': (r) => r.status === 200,
  });

  sleep(1);
}

// This function simulates an admin checking the provider status
export function admin() {
  const res = http.get(`${API_ENDPOINT}/admin/providers`, { tags: { name: 'admin_getProviders' } });
  
  trends.admin_getProviders.add(res.timings.duration);

  const logOutput = `[ADMIN] VU=${__VU} CheckProviders Status=${res.status} Time=${res.timings.duration.toFixed(2)}ms`;
  console.log(logOutput);

  check(res, {
    '[ADMIN] status is 200': (r) => r.status === 200,
  });

  // An "operator" would likely not check again immediately
  sleep(10);
}

