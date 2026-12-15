# Hybrid Cloud Deployment Platform — frontend

React/Vite frontend for managing user-owned server inventory and deployment records in Supabase, with FastAPI retained for infrastructure operations that require a backend.

## Run locally

```powershell
cd frontend
npm install
npm run dev
```

Set these variables in the ignored `frontend/.env.local` file:

```dotenv
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
VITE_API_BASE_URL=http://localhost:8000
```

Restart Vite after changing environment variables. Only a Supabase publishable key may be used in the browser; never put a `sb_secret_` or service-role key in a `VITE_*` variable. The client calls `auth.getUser()` and explicitly filters rows by the authenticated `user_id`. Supabase RLS remains authoritative for every database operation.

The `servers` table is expected to contain `id`, `user_id`, `name`, `server_type`, `ip_address`, `operating_system`, `cpu_cores`, `ram_gb`, `storage_gb`, `status`, and `created_at`. The `deployments` table is expected to contain `id`, `user_id`, `server_id`, `app_name`, `docker_image`, `status`, and `created_at`. Inserts always set `user_id` from the verified Supabase session. Ensure the `authenticated` role has the required table privileges and that RLS policies restrict rows with `auth.uid() = user_id`.

Configure Supabase Auth's site URL and redirect allowlist to include the local Vite origin and its `/reset-password` path. Supabase persists authentication sessions; the frontend does not keep a separate demo session.

## Data sources and operations

### Supabase-connected

- Login, registration, logout, session restoration, profile metadata, password changes, and password recovery use Supabase Auth.
- Servers page and server details read only the signed-in user's `servers` rows. Add, edit, and delete operate on that user's records.
- Deployments and deployment history read the signed-in user's `deployments` rows. Creating a row records a pending deployment; deleting removes only its history record.
- Dashboard server and deployment totals are derived from those Supabase records.

### FastAPI-required

FastAPI receives the Supabase access token as a Bearer token and must validate it before allowing an operation. It remains responsible for server connection tests, live monitoring, recommendation scoring, Docker build/deploy/stop/redeploy operations, and deployment logs. A deployment is initially stored as `pending`; the frontend only displays a backend-reported status, or `failed` if the launch request fails. It never simulates a successful deployment or live metrics.

Expected operations routes:

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/servers/test-connection` | Test infrastructure access |
| GET | `/api/monitoring/{server_id}` | Read CPU, memory, storage, network and optional uptime histories |
| POST | `/api/deployments` | Start a Docker deployment |
| PATCH | `/api/deployments/{id}` | Stop or update an operational deployment |
| POST | `/api/deployments/{id}/redeploy` | Start a new operational deployment |
| GET | `/api/deployments/{id}/logs` | Read sanitized deployment logs |
| POST | `/api/recommendations` | Return backend-scored server recommendations |

The backend should honor the `deploymentId` supplied with deployment requests so operational logs/status can be correlated with the Supabase row. CORS must allow the frontend origin and the `Authorization` header. Live telemetry and Docker actions are unavailable when this service is not running.

## Validation

```powershell
npm test
npm run build
```
# HybridCloudHub
