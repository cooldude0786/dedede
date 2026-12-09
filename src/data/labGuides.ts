export type LabGuideId = "url" | "voting";
export type LabVersionId = "v0" | "v1" | "v2" | "v3";

export interface LabCommand {
  label: string;
  command: string;
  shell?: "cmd / powershell" | "bash" | "curl";
  note?: string;
}

export interface LabStep {
  stepNumber: string;
  title: string;
  purpose: string;
  commands: LabCommand[];
}

export interface LabVersionGuide {
  id: LabVersionId;
  code: string;
  title: string;
  architecture: string;
  composeProject: string;
  entryUrl: string;
  bottleneckFocus: string;
  steps: LabStep[];
}

export interface LabMatrixRow {
  action: string;
  v0: string;
  v1: string;
  v2: string;
  v3: string;
}

export interface LabGuide {
  id: LabGuideId;
  badge: string;
  title: string;
  subtitle: string;
  repoFolder: string;
  composePrefix: string;
  prerequisites: string[];
  serviceUrls: { label: string; url: string; note: string }[];
  envTemplate: string;
  versionMatrix: LabMatrixRow[];
  versions: LabVersionGuide[];
}

export const LAB_GUIDES: Record<LabGuideId, LabGuide> = {
  url: {
    id: "url",
    badge: "LAB GUIDE 01 · WORKSHOPLOAD",
    title: "URL Shortener — Step-by-Step Command Guide",
    subtitle:
      "Every command across V0, V1, V2, and V3 to start, verify short-link creation/redirects, inspect Redis & RabbitMQ, run k6 load tests, and stop cleanly.",
    repoFolder: "c:\\KhizarShaikh\\temp\\WORKSHOP",
    composePrefix: "workshop-v0 .. workshop-v3",
    prerequisites: [
      "Docker Desktop is installed and running.",
      "Open a terminal in the URL Shortener folder (WORKSHOP) containing workshop.bat.",
      "Ensure .env exists at the root with DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME.",
      "Stop any previously running version (or voting-system stack) before starting a new one so port 80 / 3000 / 5173 stay free.",
    ],
    serviceUrls: [
      { label: "V0 API Direct", url: "http://localhost:3000", note: "Single Express container" },
      { label: "V1–V3 Nginx Entry", url: "http://localhost", note: "Port 80 load balancer" },
      { label: "Frontend UI (Vite)", url: "http://localhost:5173", note: "Launched by workshop.bat up" },
      { label: "Grafana Dashboard", url: "http://localhost:3001", note: "admin / admin" },
      { label: "Prometheus", url: "http://localhost:9090", note: "Metrics & k6 remote write" },
    ],
    envTemplate: `DB_HOST=postgres
DB_PORT=5432
DB_USER=workshop
DB_PASSWORD=workshop
DB_NAME=workshop`,
    versionMatrix: [
      {
        action: "Start stack + monitoring + UI",
        v0: "workshop.bat v0 up",
        v1: "workshop.bat v1 up",
        v2: "workshop.bat v2 up",
        v3: "workshop.bat v3 up",
      },
      {
        action: "Raw Compose start",
        v0: "docker compose -p workshop-v0 --env-file .env -f v0/docker-compose.yml up -d",
        v1: "docker compose -p workshop-v1 --env-file .env -f v1/docker-compose.yml up -d --scale app=3",
        v2: "docker compose -p workshop-v2 --env-file .env -f v2/docker-compose.yml up -d --scale app=3",
        v3: "docker compose -p workshop-v3 --env-file .env -f v3/docker-compose.yml up -d --scale app=3",
      },
      {
        action: "Check running services",
        v0: "workshop.bat v0 status",
        v1: "workshop.bat v1 status",
        v2: "workshop.bat v2 status",
        v3: "workshop.bat v3 status",
      },
      {
        action: "Health check URL",
        v0: "curl -s http://localhost:3000/health",
        v1: "curl -s http://localhost/health",
        v2: "curl -s http://localhost/health",
        v3: "curl -s http://localhost/health",
      },
      {
        action: "Create short link",
        v0: "POST http://localhost:3000/write",
        v1: "POST http://localhost/write",
        v2: "POST http://localhost/write",
        v3: "POST http://localhost/write",
      },
      {
        action: "Live 500-RPS demo",
        v0: "workshop.bat v0 live-demo",
        v1: "workshop.bat v1 live-demo",
        v2: "workshop.bat v2 live-demo",
        v3: "workshop.bat v3 live-demo",
      },
      {
        action: "1,000-VU load test",
        v0: "workshop.bat v0 load-1k",
        v1: "workshop.bat v1 load-1k",
        v2: "workshop.bat v2 load-1k",
        v3: "workshop.bat v3 load-1k",
      },
      {
        action: "10,000-VU stress test",
        v0: "workshop.bat v0 load-10k",
        v1: "workshop.bat v1 load-10k",
        v2: "workshop.bat v2 load-10k",
        v3: "workshop.bat v3 load-10k",
      },
      {
        action: "Stop stack + monitoring",
        v0: "workshop.bat v0 stop",
        v1: "workshop.bat v1 stop",
        v2: "workshop.bat v2 stop",
        v3: "workshop.bat v3 stop",
      },
    ],
    versions: [
      {
        id: "v0",
        code: "V0",
        title: "Single App (0.5 CPU) + PostgreSQL",
        architecture: "1x Node.js/Express container (0.5 vCPU, 256MB RAM, port 3000) + PostgreSQL 17",
        composeProject: "workshop-v0",
        entryUrl: "http://localhost:3000",
        bottleneckFocus: "Single-app CPU saturation under concurrent traffic while Postgres stays nearly idle.",
        steps: [
          {
            stepNumber: "01",
            title: "Start V0, Monitoring & Frontend",
            purpose: "Brings up Prometheus/Grafana/cAdvisor, V0 app + Postgres, and the Vite UI at port 5173.",
            commands: [
              {
                label: "Single-command launcher (recommended)",
                command: "workshop.bat v0 up",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Docker Compose equivalent (API + DB only)",
                command: "docker compose -p workshop-v0 --env-file .env -f v0/docker-compose.yml up -d",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "02",
            title: "Verify Service Health & Baseline Endpoints",
            purpose: "Confirm app and Postgres are running and test /health, /write, /read, and /r/:code on port 3000.",
            commands: [
              {
                label: "Check V0 container status",
                command: "workshop.bat v0 status",
                shell: "cmd / powershell",
              },
              {
                label: "Health check",
                command: "curl -s http://localhost:3000/health",
                shell: "curl",
              },
              {
                label: "Create a short link (POST /write)",
                command:
                  'curl -s -X POST http://localhost:3000/write -H "Content-Type: application/json" -d "{\\"url\\":\\"https://example.com/v0-demo\\"}"',
                shell: "curl",
                note: "Returns short_code and short_url (for example http://localhost:3000/r/abc123).",
              },
              {
                label: "Test newest-row read path (GET /read)",
                command: "curl -s http://localhost:3000/read",
                shell: "curl",
              },
            ],
          },
          {
            stepNumber: "03",
            title: "Generate Load & Watch V0 Saturate",
            purpose: "Run 500-RPS live demo or 1k/10k VUs while watching Grafana (:3001) and Docker stats.",
            commands: [
              {
                label: "Run 500-RPS live demo (3 minutes)",
                command: "workshop.bat v0 live-demo",
                shell: "cmd / powershell",
              },
              {
                label: "Run 1,000-VU burst (60 seconds)",
                command: "workshop.bat v0 load-1k",
                shell: "cmd / powershell",
              },
              {
                label: "Full cross-version 10k-VU k6 script (Git Bash / Linux)",
                command: "cd loadtest && BASE_URL=http://app:3000 ./run_loadtest.sh v0 baseline-v0-latency",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "04",
            title: "Stop V0 Before Moving to V1",
            purpose: "Tear down workshop-v0 cleanly while preserving its Postgres volume.",
            commands: [
              {
                label: "Stop V0 + monitoring",
                command: "workshop.bat v0 stop",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Compose down",
                command: "docker compose -p workshop-v0 --env-file .env -f v0/docker-compose.yml down",
                shell: "bash",
              },
            ],
          },
        ],
      },
      {
        id: "v1",
        code: "V1",
        title: "Nginx Load Balancer + 3 App Replicas",
        architecture: "Nginx (port 80) -> 3x Express app containers (0.5 vCPU each) -> PostgreSQL 17",
        composeProject: "workshop-v1",
        entryUrl: "http://localhost",
        bottleneckFocus: "Spreads CPU across 3 replicas, exposing PostgreSQL connection & query contention.",
        steps: [
          {
            stepNumber: "01",
            title: "Start V1 Scaled to 3 Replicas",
            purpose: "Automatically stops other versions and scales app=3 behind Nginx on port 80.",
            commands: [
              {
                label: "Single-command launcher (recommended)",
                command: "workshop.bat v1 up",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Docker Compose equivalent",
                command: "docker compose -p workshop-v1 --env-file .env -f v1/docker-compose.yml up -d --scale app=3",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "02",
            title: "Verify Load Balancing Across Replicas",
            purpose: "Confirm port 80 responds and Nginx distributes /health requests across different container hostnames.",
            commands: [
              {
                label: "Check V1 containers",
                command: "workshop.bat v1 status",
                shell: "cmd / powershell",
              },
              {
                label: "Verify round-robin hostnames (Bash)",
                command: "for i in $(seq 1 10); do curl -s http://localhost/health; echo; done",
                shell: "bash",
              },
              {
                label: "Watch Nginx upstream routing logs",
                command: "docker compose -p workshop-v1 --env-file .env -f v1/docker-compose.yml logs -f nginx",
                shell: "bash",
              },
              {
                label: "Create a short link via Nginx (POST /write)",
                command:
                  'curl -s -X POST http://localhost/write -H "Content-Type: application/json" -d "{\\"url\\":\\"https://example.com/v1-demo\\"}"',
                shell: "curl",
              },
            ],
          },
          {
            stepNumber: "03",
            title: "Run V1 Load Tests & Compare Against V0",
            purpose: "Observe higher throughput and CPU spread across the 3 app containers.",
            commands: [
              {
                label: "Run 500-RPS live demo",
                command: "workshop.bat v1 live-demo",
                shell: "cmd / powershell",
              },
              {
                label: "Run 1,000-VU burst",
                command: "workshop.bat v1 load-1k",
                shell: "cmd / powershell",
              },
              {
                label: "Full 10k-VU k6 runner (Git Bash / Linux)",
                command: "cd loadtest && BASE_URL=http://nginx:80 APP_REPLICAS=3 ./run_loadtest.sh v1 baseline-v1-latency",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "04",
            title: "Stop V1 Before Moving to V2",
            purpose: "Free port 80 before bringing up V2.",
            commands: [
              {
                label: "Stop V1 + monitoring",
                command: "workshop.bat v1 stop",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Compose down",
                command: "docker compose -p workshop-v1 --env-file .env -f v1/docker-compose.yml down",
                shell: "bash",
              },
            ],
          },
        ],
      },
      {
        id: "v2",
        code: "V2",
        title: "Redis Cache-Aside + PgBouncer + Sync Analytics",
        architecture: "Nginx -> 3x App -> Redis 7 (cache) + Analytics HTTP (:3000) + PgBouncer -> PostgreSQL 17",
        composeProject: "workshop-v2",
        entryUrl: "http://localhost",
        bottleneckFocus: "Cache hits speed up redirects, while synchronous HTTP calls to Analytics still couple write/click latency.",
        steps: [
          {
            stepNumber: "01",
            title: "Start V2 Stack (Redis + PgBouncer + Analytics)",
            purpose: "Starts Nginx, 3 app replicas, Redis, PgBouncer, Analytics worker, and Postgres.",
            commands: [
              {
                label: "Single-command launcher (recommended)",
                command: "workshop.bat v2 up",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Docker Compose equivalent",
                command: "docker compose -p workshop-v2 --env-file .env -f v2/docker-compose.yml up -d --scale app=3",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "02",
            title: "Verify Cache Miss → Cache Hit & Sync Analytics",
            purpose: "Request the same short code twice to see cache_miss then cache_hit, and confirm redirect_events in Postgres.",
            commands: [
              {
                label: "Create a short link",
                command:
                  'curl -s -X POST http://localhost/write -H "Content-Type: application/json" -d "{\\"url\\":\\"https://example.com/v2-cache-demo\\"}"',
                shell: "curl",
              },
              {
                label: "Request redirect twice (replace SHORT_CODE)",
                command: "curl -I http://localhost/r/SHORT_CODE && curl -I http://localhost/r/SHORT_CODE",
                shell: "curl",
              },
              {
                label: "Inspect Redis cache logs",
                command: "docker compose -p workshop-v2 --env-file .env -f v2/docker-compose.yml logs app | grep -E \"cache_(miss|hit)\"",
                shell: "bash",
              },
              {
                label: "Inspect Analytics service logs",
                command: "docker compose -p workshop-v2 --env-file .env -f v2/docker-compose.yml logs analytics | grep redirect_recorded",
                shell: "bash",
              },
              {
                label: "Verify click rows in PostgreSQL",
                command:
                  "docker compose -p workshop-v2 --env-file .env -f v2/docker-compose.yml exec postgres psql -U $DB_USER -d $DB_NAME -c \"SELECT short_code, clicked_at FROM redirect_events ORDER BY id DESC LIMIT 10;\"",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "03",
            title: "Run V2 Load Tests",
            purpose: "Compare read caching gains vs synchronous Analytics HTTP overhead.",
            commands: [
              {
                label: "Run 500-RPS live demo",
                command: "workshop.bat v2 live-demo",
                shell: "cmd / powershell",
              },
              {
                label: "Run 1,000-VU burst",
                command: "workshop.bat v2 load-1k",
                shell: "cmd / powershell",
              },
              {
                label: "Run 10,000-VU stress test",
                command: "workshop.bat v2 load-10k",
                shell: "cmd / powershell",
              },
            ],
          },
          {
            stepNumber: "04",
            title: "Stop V2 Before Moving to V3",
            purpose: "Cleanly stop V2 services before starting V3.",
            commands: [
              {
                label: "Stop V2 + monitoring",
                command: "workshop.bat v2 stop",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Compose down",
                command: "docker compose -p workshop-v2 --env-file .env -f v2/docker-compose.yml down",
                shell: "bash",
              },
            ],
          },
        ],
      },
      {
        id: "v3",
        code: "V3",
        title: "RabbitMQ Async Queue + Analytics Consumer",
        architecture: "Nginx -> 3x App -> Redis 7 + RabbitMQ (redirect-events) -> analytics-consumer -> PgBouncer -> Postgres",
        composeProject: "workshop-v3",
        entryUrl: "http://localhost",
        bottleneckFocus: "Decouples click analytics from user redirects via durable RabbitMQ buffering.",
        steps: [
          {
            stepNumber: "01",
            title: "Start V3 Stack (RabbitMQ + Consumer)",
            purpose: "Launches Nginx, 3 app replicas, Redis, RabbitMQ, analytics-consumer, PgBouncer, Postgres, and the V3 UI.",
            commands: [
              {
                label: "Single-command launcher (recommended)",
                command: "workshop.bat v3 up",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Docker Compose equivalent",
                command: "docker compose -p workshop-v3 --env-file .env -f v3/docker-compose.yml up -d --scale app=3",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "02",
            title: "Verify Async Queue Publish, Consume & Analytics API",
            purpose: "Trigger a redirect and confirm the app publishes without blocking while analytics-consumer writes to Postgres.",
            commands: [
              {
                label: "Create short link",
                command:
                  'curl -s -X POST http://localhost/write -H "Content-Type: application/json" -d "{\\"url\\":\\"https://example.com/v3-queue-demo\\"}"',
                shell: "curl",
              },
              {
                label: "Trigger redirect (replace SHORT_CODE)",
                command: "curl -s -o /dev/null -w \"HTTP %{http_code}\\n\" http://localhost/r/SHORT_CODE",
                shell: "curl",
              },
              {
                label: "Confirm app published event",
                command: "docker compose -p workshop-v3 --env-file .env -f v3/docker-compose.yml logs --no-color app | grep queue_event_published",
                shell: "bash",
              },
              {
                label: "Confirm analytics-consumer processed event",
                command: "docker compose -p workshop-v3 --env-file .env -f v3/docker-compose.yml logs --no-color analytics-consumer | grep queue_event_consumed",
                shell: "bash",
              },
              {
                label: "Inspect RabbitMQ queue depth & consumers",
                command: "docker compose -p workshop-v3 --env-file .env -f v3/docker-compose.yml exec message-queue rabbitmqctl list_queues name messages_ready messages_unacknowledged consumers",
                shell: "bash",
              },
              {
                label: "Fetch V3 analytics summary endpoint",
                command: "curl -s http://localhost/analytics",
                shell: "curl",
              },
            ],
          },
          {
            stepNumber: "03",
            title: "Run V3 Load Tests & Monitor",
            purpose: "Test how async decoupling holds redirect latency low under 500 RPS, 1k VUs, or 10k VUs.",
            commands: [
              {
                label: "Run 500-RPS live demo",
                command: "workshop.bat v3 live-demo",
                shell: "cmd / powershell",
              },
              {
                label: "Run 1,000-VU burst",
                command: "workshop.bat v3 load-1k",
                shell: "cmd / powershell",
              },
              {
                label: "Run 10,000-VU stress test",
                command: "workshop.bat v3 load-10k",
                shell: "cmd / powershell",
              },
            ],
          },
          {
            stepNumber: "04",
            title: "Stop V3 Stack",
            purpose: "Shut down V3 containers and monitoring.",
            commands: [
              {
                label: "Stop V3 + monitoring",
                command: "workshop.bat v3 stop",
                shell: "cmd / powershell",
              },
            ],
          },
        ],
      },
    ],
  },

  voting: {
    id: "voting",
    badge: "LAB GUIDE 02 · VOTING SYSTEM",
    title: "Voting System — Step-by-Step Command Guide",
    subtitle:
      "Every command across V0, V1, V2, and V3 to run the Voting System locally, cast votes, inspect cached live tallies & RabbitMQ vote-events, and run load tests.",
    repoFolder: "c:\\KhizarShaikh\\temp\\voting-system",
    composePrefix: "voting-v0 .. voting-v3",
    prerequisites: [
      "Docker Desktop is installed and running.",
      "Open a terminal in c:\\KhizarShaikh\\temp\\voting-system (contains workshop.bat and .env).",
      "Stop any running WorkshopLoad (workshop-*) stack first so ports 80, 3000, 5173, 9090, and 3001 do not collide.",
      "Default seeded poll is best-architecture (poll_id: 1, option_id: 1..4).",
    ],
    serviceUrls: [
      { label: "V0 API Direct", url: "http://localhost:3000", note: "Single Express container" },
      { label: "V1–V3 Nginx Entry", url: "http://localhost", note: "Port 80 load balancer" },
      { label: "Voting UI (Vite)", url: "http://localhost:5173", note: "Cast votes + live bars" },
      { label: "V3 Analytics View", url: "http://localhost:5173/analytics", note: "Persisted vote stream" },
      { label: "Grafana Dashboard", url: "http://localhost:3001", note: "admin / admin" },
    ],
    envTemplate: `DB_HOST=postgres
DB_PORT=5432
DB_USER=voting
DB_PASSWORD=voting
DB_NAME=voting`,
    versionMatrix: [
      {
        action: "Start stack + monitoring + UI",
        v0: "workshop.bat v0 up",
        v1: "workshop.bat v1 up",
        v2: "workshop.bat v2 up",
        v3: "workshop.bat v3 up",
      },
      {
        action: "Raw Compose start",
        v0: "docker compose -p voting-v0 --env-file .env -f v0/docker-compose.yml up -d",
        v1: "docker compose -p voting-v1 --env-file .env -f v1/docker-compose.yml up -d --scale app=3",
        v2: "docker compose -p voting-v2 --env-file .env -f v2/docker-compose.yml up -d --scale app=3",
        v3: "docker compose -p voting-v3 --env-file .env -f v3/docker-compose.yml up -d --scale app=3",
      },
      {
        action: "Check running services",
        v0: "workshop.bat v0 status",
        v1: "workshop.bat v1 status",
        v2: "workshop.bat v2 status",
        v3: "workshop.bat v3 status",
      },
      {
        action: "Cast a vote (POST /vote)",
        v0: "POST http://localhost:3000/vote -> 201",
        v1: "POST http://localhost/vote -> 201",
        v2: "POST http://localhost/vote -> 201 (+ sync analytics)",
        v3: "POST http://localhost/vote -> 202 (queued)",
      },
      {
        action: "Read live tally (GET /results)",
        v0: "curl -s http://localhost:3000/results",
        v1: "curl -s http://localhost/results",
        v2: "curl -s http://localhost/results (Redis 5s TTL)",
        v3: "curl -s http://localhost/results (Redis 5s TTL)",
      },
      {
        action: "Live 500-RPS demo",
        v0: "workshop.bat v0 live-demo",
        v1: "workshop.bat v1 live-demo",
        v2: "workshop.bat v2 live-demo",
        v3: "workshop.bat v3 live-demo",
      },
      {
        action: "1,000-VU load test",
        v0: "workshop.bat v0 load-1k",
        v1: "workshop.bat v1 load-1k",
        v2: "workshop.bat v2 load-1k",
        v3: "workshop.bat v3 load-1k",
      },
      {
        action: "10,000-VU stress test",
        v0: "workshop.bat v0 load-10k",
        v1: "workshop.bat v1 load-10k",
        v2: "workshop.bat v2 load-10k",
        v3: "workshop.bat v3 load-10k",
      },
      {
        action: "Stop stack + monitoring",
        v0: "workshop.bat v0 stop",
        v1: "workshop.bat v1 stop",
        v2: "workshop.bat v2 stop",
        v3: "workshop.bat v3 stop",
      },
    ],
    versions: [
      {
        id: "v0",
        code: "V0",
        title: "Single App (0.5 CPU) + PostgreSQL",
        architecture: "1x Express Voting API (0.5 vCPU, 256MB RAM, port 3000) + PostgreSQL 17",
        composeProject: "voting-v0",
        entryUrl: "http://localhost:3000",
        bottleneckFocus: "Every GET /results runs COUNT(*) aggregation and every POST /vote inserts directly on one 0.5-CPU container.",
        steps: [
          {
            stepNumber: "01",
            title: "Start V0 Voting Stack + UI",
            purpose: "Starts monitoring, V0 API + Postgres, and opens the Voting UI on port 5173.",
            commands: [
              {
                label: "Single-command launcher (recommended)",
                command: "workshop.bat v0 up",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Docker Compose equivalent",
                command: "docker compose -p voting-v0 --env-file .env -f v0/docker-compose.yml up -d",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "02",
            title: "Inspect Seeded Poll, Cast a Vote & Read Results",
            purpose: "Verify /health, /polls, /vote (201 recorded), and /results against localhost:3000.",
            commands: [
              {
                label: "Check service status",
                command: "workshop.bat v0 status",
                shell: "cmd / powershell",
              },
              {
                label: "Fetch active poll & option IDs",
                command: "curl -s http://localhost:3000/polls",
                shell: "curl",
              },
              {
                label: "Cast a vote (POST /vote)",
                command:
                  'curl -s -X POST http://localhost:3000/vote -H "Content-Type: application/json" -d "{\\"poll_id\\":1,\\"option_id\\":1,\\"voter_id\\":\\"demo-v0\\"}"',
                shell: "curl",
              },
              {
                label: "Read live poll tally (GET /results)",
                command: "curl -s http://localhost:3000/results",
                shell: "curl",
                note: "Returns cache: 'bypass' in V0 because Redis is not enabled yet.",
              },
            ],
          },
          {
            stepNumber: "03",
            title: "Load Test V0 (80% Results / 20% Votes)",
            purpose: "Watch the 0.5-CPU app saturate while Postgres stays lightly loaded.",
            commands: [
              {
                label: "Run 500-RPS live demo",
                command: "workshop.bat v0 live-demo",
                shell: "cmd / powershell",
              },
              {
                label: "Run 1,000-VU burst",
                command: "workshop.bat v0 load-1k",
                shell: "cmd / powershell",
              },
              {
                label: "Full k6 runner (Git Bash / Linux)",
                command: "cd loadtest && BASE_URL=http://app:3000 ./run_loadtest.sh v0 voting-v0",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "04",
            title: "Stop V0 Before Moving to V1",
            purpose: "Tear down voting-v0 cleanly.",
            commands: [
              {
                label: "Stop V0 + monitoring",
                command: "workshop.bat v0 stop",
                shell: "cmd / powershell",
              },
            ],
          },
        ],
      },
      {
        id: "v1",
        code: "V1",
        title: "Nginx Load Balancer + 3 Voting Replicas",
        architecture: "Nginx (port 80) -> 3x Voting API replicas (0.5 vCPU each) -> PostgreSQL 17",
        composeProject: "voting-v1",
        entryUrl: "http://localhost",
        bottleneckFocus: "Scales API CPU horizontally, shifting read/write pressure straight onto PostgreSQL.",
        steps: [
          {
            stepNumber: "01",
            title: "Start V1 Scaled to 3 Replicas",
            purpose: "Brings up Nginx on port 80 load-balancing 3 app containers.",
            commands: [
              {
                label: "Single-command launcher (recommended)",
                command: "workshop.bat v1 up",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Docker Compose equivalent",
                command: "docker compose -p voting-v1 --env-file .env -f v1/docker-compose.yml up -d --scale app=3",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "02",
            title: "Verify Replica Distribution & Voting API",
            purpose: "Confirm Nginx routes across all 3 replicas and vote writes succeed via port 80.",
            commands: [
              {
                label: "Check V1 containers",
                command: "workshop.bat v1 status",
                shell: "cmd / powershell",
              },
              {
                label: "Verify round-robin hostnames (Bash)",
                command: "for i in $(seq 1 10); do curl -s http://localhost/health; echo; done",
                shell: "bash",
              },
              {
                label: "Cast a vote via Nginx",
                command:
                  'curl -s -X POST http://localhost/vote -H "Content-Type: application/json" -d "{\\"poll_id\\":1,\\"option_id\\":2,\\"voter_id\\":\\"demo-v1\\"}"',
                shell: "curl",
              },
              {
                label: "Read live poll tally",
                command: "curl -s http://localhost/results",
                shell: "curl",
              },
            ],
          },
          {
            stepNumber: "03",
            title: "Run V1 Load Tests",
            purpose: "Observe how COUNT(*) queries on Postgres limit scaling when all reads hit the database.",
            commands: [
              {
                label: "Run 500-RPS live demo",
                command: "workshop.bat v1 live-demo",
                shell: "cmd / powershell",
              },
              {
                label: "Run 1,000-VU burst",
                command: "workshop.bat v1 load-1k",
                shell: "cmd / powershell",
              },
            ],
          },
          {
            stepNumber: "04",
            title: "Stop V1 Before Moving to V2",
            purpose: "Free port 80 before starting V2.",
            commands: [
              {
                label: "Stop V1 + monitoring",
                command: "workshop.bat v1 stop",
                shell: "cmd / powershell",
              },
            ],
          },
        ],
      },
      {
        id: "v2",
        code: "V2",
        title: "Redis Results Cache + PgBouncer + Sync Analytics",
        architecture: "Nginx -> 3x App -> Redis 7 (5s TTL) + Analytics HTTP (:3000) + PgBouncer -> PostgreSQL 17",
        composeProject: "voting-v2",
        entryUrl: "http://localhost",
        bottleneckFocus: "Redis shields Postgres from 80% read floods, while POST /vote still waits on Postgres + synchronous Analytics HTTP.",
        steps: [
          {
            stepNumber: "01",
            title: "Start V2 Stack (Redis + PgBouncer + Analytics)",
            purpose: "Starts Redis cache, PgBouncer transaction pool, synchronous Analytics worker, and 3 app replicas.",
            commands: [
              {
                label: "Single-command launcher (recommended)",
                command: "workshop.bat v2 up",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Docker Compose equivalent",
                command: "docker compose -p voting-v2 --env-file .env -f v2/docker-compose.yml up -d --scale app=3",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "02",
            title: "Verify Cache Miss → Hit & Synchronous Vote Events",
            purpose: "Call GET /results twice to watch cache: 'miss' flip to cache: 'hit', then test POST /vote.",
            commands: [
              {
                label: "Read results twice within 5 seconds",
                command: "curl -s http://localhost/results && echo && curl -s http://localhost/results",
                shell: "curl",
              },
              {
                label: "Inspect Redis cache logs",
                command: "docker compose -p voting-v2 --env-file .env -f v2/docker-compose.yml logs app | grep -E \"cache_(miss|hit)\"",
                shell: "bash",
              },
              {
                label: "Cast a vote (sync DB + Analytics HTTP)",
                command:
                  'curl -s -X POST http://localhost/vote -H "Content-Type: application/json" -d "{\\"poll_id\\":1,\\"option_id\\":3,\\"voter_id\\":\\"demo-v2\\"}"',
                shell: "curl",
              },
              {
                label: "Inspect Analytics service logs",
                command: "docker compose -p voting-v2 --env-file .env -f v2/docker-compose.yml logs analytics | grep vote_event_recorded",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "03",
            title: "Run V2 Load Tests",
            purpose: "Verify read latency collapses via Redis while write latency remains tied to Postgres + sync HTTP.",
            commands: [
              {
                label: "Run 500-RPS live demo",
                command: "workshop.bat v2 live-demo",
                shell: "cmd / powershell",
              },
              {
                label: "Run 1,000-VU burst",
                command: "workshop.bat v2 load-1k",
                shell: "cmd / powershell",
              },
            ],
          },
          {
            stepNumber: "04",
            title: "Stop V2 Before Moving to V3",
            purpose: "Cleanly stop V2 before launching V3.",
            commands: [
              {
                label: "Stop V2 + monitoring",
                command: "workshop.bat v2 stop",
                shell: "cmd / powershell",
              },
            ],
          },
        ],
      },
      {
        id: "v3",
        code: "V3",
        title: "RabbitMQ Async Vote Pipeline + Vote Consumer",
        architecture: "Nginx -> 3x App -> Redis 7 + RabbitMQ (vote-events) -> vote-consumer -> PgBouncer -> Postgres",
        composeProject: "voting-v3",
        entryUrl: "http://localhost",
        bottleneckFocus: "POST /vote returns 202 Accepted immediately while vote-consumer persists votes asynchronously.",
        steps: [
          {
            stepNumber: "01",
            title: "Start V3 Async Voting Stack",
            purpose: "Starts Nginx, 3 app replicas, Redis, RabbitMQ, vote-consumer, PgBouncer, Postgres, and V3 Voting UI.",
            commands: [
              {
                label: "Single-command launcher (recommended)",
                command: "workshop.bat v3 up",
                shell: "cmd / powershell",
              },
              {
                label: "Raw Docker Compose equivalent",
                command: "docker compose -p voting-v3 --env-file .env -f v3/docker-compose.yml up -d --scale app=3",
                shell: "bash",
              },
            ],
          },
          {
            stepNumber: "02",
            title: "Verify 202 Queued Votes & Async Consumer Persistence",
            purpose: "Submit a vote, verify HTTP 202 queued response, then inspect RabbitMQ and vote-consumer logs.",
            commands: [
              {
                label: "Cast an async vote (returns 202 queued)",
                command:
                  'curl -i -s -X POST http://localhost/vote -H "Content-Type: application/json" -d "{\\"poll_id\\":1,\\"option_id\\":4,\\"voter_id\\":\\"demo-v3\\"}"',
                shell: "curl",
              },
              {
                label: "Confirm app published to vote-events queue",
                command: "docker compose -p voting-v3 --env-file .env -f v3/docker-compose.yml logs --no-color app | grep queue_event_published",
                shell: "bash",
              },
              {
                label: "Confirm vote-consumer persisted vote",
                command: "docker compose -p voting-v3 --env-file .env -f v3/docker-compose.yml logs --no-color vote-consumer | grep queue_event_consumed",
                shell: "bash",
              },
              {
                label: "Inspect RabbitMQ queue backlog & consumers",
                command: "docker compose -p voting-v3 --env-file .env -f v3/docker-compose.yml exec message-queue rabbitmqctl list_queues name messages_ready messages_unacknowledged consumers",
                shell: "bash",
              },
              {
                label: "Check persisted votes via /analytics",
                command: "curl -s http://localhost/analytics",
                shell: "curl",
              },
            ],
          },
          {
            stepNumber: "03",
            title: "Run V3 Load Tests (1k & 10k Burst)",
            purpose: "Observe fast 202 vote ingestion + cached reads while RabbitMQ absorbs traffic spikes.",
            commands: [
              {
                label: "Run 500-RPS live demo",
                command: "workshop.bat v3 live-demo",
                shell: "cmd / powershell",
              },
              {
                label: "Run 1,000-VU burst",
                command: "workshop.bat v3 load-1k",
                shell: "cmd / powershell",
              },
              {
                label: "Run 10,000-VU stress test",
                command: "workshop.bat v3 load-10k",
                shell: "cmd / powershell",
              },
            ],
          },
          {
            stepNumber: "04",
            title: "Stop V3 Stack",
            purpose: "Shut down V3 containers and monitoring.",
            commands: [
              {
                label: "Stop V3 + monitoring",
                command: "workshop.bat v3 stop",
                shell: "cmd / powershell",
              },
            ],
          },
        ],
      },
    ],
  },
};
