import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

// Create a custom metric to track response times for each method
const blockNumberTrend = new Trend('eth_blockNumber_duration');
const getBlockByNumberTrend = new Trend('eth_getBlockByNumber_duration');
const getTransactionByHashTrend = new Trend('eth_getTransactionByHash_duration');

export const options = {
  stages: [
    { duration: '30s', target: 20 }, // Ramp up to 20 virtual users over 30s
    { duration: '1m', target: 20 },  // Stay at 20 users for 1 minute
    { duration: '10s', target: 0 },   // Ramp down to 0 users
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'], // http errors should be less than 1%
    http_req_duration: ['p(95)<2000'], // 95% of requests should be below 2000ms
  },
};

// Use the Docker service name 'app' instead of 'localhost'
const RPC_ENDPOINT = 'http://app:3001';

// A mix of cacheable and non-cacheable requests
const payloads = [
  // Non-cacheable (will always hit a provider)
  {
    jsonrpc: '2.0',
    method: 'eth_blockNumber',
    params: [],
    id: 1,
  },
  // Cacheable (will hit cache on subsequent requests)
  {
    jsonrpc: '2.0',
    method: 'eth_getBlockByNumber',
    params: ['0x5BAD55', true], // A specific, old block
    id: 2,
  },
  // Cacheable (will hit cache on subsequent requests)
  {
    jsonrpc: '2.0',
    method: 'eth_getTransactionByHash',
    params: ['0x2c5e241c5955734241516e87a2a7a9a169b82a201c74b5c770c6a583232049e0'],
    id: 3,
  },
  // Non-cacheable (latest tag)
  {
    jsonrpc: '2.0',
    method: 'eth_getBlockByNumber',
    params: ['latest', false],
    id: 4,
  },
];

export default function () {
  const payload = payloads[Math.floor(Math.random() * payloads.length)];
  
  const headers = {
    'Content-Type': 'application/json',
  };

  const res = http.post(RPC_ENDPOINT, JSON.stringify(payload), { headers });

  // Add the response time to our custom trend metric based on the method
  switch (payload.method) {
    case 'eth_blockNumber':
      blockNumberTrend.add(res.timings.duration);
      break;
    case 'eth_getBlockByNumber':
      getBlockByNumberTrend.add(res.timings.duration);
      break;
    case 'eth_getTransactionByHash':
      getTransactionByHashTrend.add(res.timings.duration);
      break;
  }

  // Log details for each request to the terminal
  const logOutput = `
    -----------------------------------------------------
    VU=${__VU} ITER=${__ITER}
    Requesting Method: ${payload.method}
    Response Status: ${res.status}
    Response Body: ${res.body.substring(0, 100)}...
    Response Time: ${res.timings.duration.toFixed(2)}ms
    -----------------------------------------------------
  `;
  console.log(logOutput);


  check(res, {
    'status is 200': (r) => r.status === 200,
    'result is not null for blockNumber': (r) => {
        // Only check this for the eth_blockNumber call
        if (JSON.parse(r.body).id === 1) {
            return r.json('result') !== null;
        }
        return true;
    },
  });

  sleep(1); // Wait for 1 second between requests
}