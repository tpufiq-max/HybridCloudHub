# Hybrid Cloud Deployment Platform — frontend

React/Vite frontend for managing local and cloud servers, deployments, recommendations, and telemetry.

## Run locally

```powershell
cd frontend
npm install
npm run dev
```

Copy `.env.example` to `.env` to configure the API. The default `VITE_DATA_MODE=mock` uses isolated, explicitly labeled preview data. Preview sign-in accepts any valid email and non-empty password; it is not production authentication.

To use the FastAPI service, set `VITE_DATA_MODE=api` and `VITE_API_BASE_URL` to the backend origin (the local `.env` is configured for `http://localhost:8000`). Restart Vite after changing environment variables. The frontend sends requests with cookies enabled and expects the backend to use secure, `HttpOnly` session cookies. It does not persist bearer tokens or SSH private keys.

For Supabase, keep the database connection in FastAPI: configure the backend's PostgreSQL connection using its server-side environment configuration, then expose the API routes below. Do not put a Supabase database password, service-role key, or direct database URL in a `VITE_*` variable; Vite exposes those values to browser code. The frontend API mode expects the routes and response shapes below. The FastAPI service must be running and reachable at `VITE_API_BASE_URL`.

## API contract expected by the frontend

The backend is not part of this workspace yet. These are the current frontend expectations and must be aligned with the actual FastAPI implementation:

| Method | Path | Expected response |
| --- | --- | --- |
| POST | `/api/auth/login` | `{ "user": { "name": "...", "email": "..." } }`; establish an `HttpOnly` session cookie |
| POST | `/api/auth/register` | Same user shape and session behavior |
| POST | `/api/auth/logout` | 2xx and clear the session cookie |
| POST | `/api/auth/forgot-password` | `{ "message": "..." }` |
| PATCH | `/api/auth/profile` | `{ "user": { "name": "...", "email": "..." } }` |
| POST | `/api/auth/password` | 2xx after password change |
| GET | `/api/servers` | Array of server objects |
| POST | `/api/servers` | Created server object |
| GET | `/api/servers/{id}` | Server object |
| DELETE | `/api/servers/{id}` | 2xx |
| POST | `/api/servers/test-connection` | `{ "success": true, "message": "..." }` |
| GET | `/api/monitoring/{server_id}` | Numeric `cpu`, `memory`, `storage`, and `network` values or histories; optional `upload`, `download`, `uptime`, `running_applications`, and `status` |
| GET | `/api/deployments` | Array of deployment objects |
| POST | `/api/deployments` | Created deployment object; JSON for Git/image sources or multipart form data for an uploaded archive |
| PATCH | `/api/deployments/{id}` | Updated deployment object |
| POST | `/api/deployments/{id}/redeploy` | New deployment object |
| GET | `/api/deployments/{id}/logs` | Array of `{ "time", "level", "message" }` log entries or `{ "logs": [...] }` |
| POST | `/api/recommendations` | Array of scored server recommendations |

Server objects use `id`, `name`, `serverType` (`Local` or `Cloud`), `provider`, `region`, `status`, `ip`, `os`, `cpuCores`, `ramGB`, `storageGB`, `cpu`, `memory`, `disk`, and `networkMbps`. Deployment objects use `id`, `application`, `serverId`, `serverName`, `environment`, `status`, `createdAt`, and `duration`.

The test-connection request contains only server metadata and an SSH key reference. The backend must resolve credentials from its secret store; never accept a password or private key in the browser. The deployment UI sends environment variables only to the API-mode create endpoint. Backend logs should redact secrets; the frontend additionally redacts common secret assignments and private-key blocks before showing logs.

The API must allow credentialed CORS requests from the frontend origin and set session cookies with appropriate `Secure`, `HttpOnly`, and `SameSite` attributes. A FastAPI server, PostgreSQL database, Docker runtime, cloud accounts, and actual telemetry integrations still need to be provisioned and configured separately.

## Validation

```powershell
npm test
npm run build
```
