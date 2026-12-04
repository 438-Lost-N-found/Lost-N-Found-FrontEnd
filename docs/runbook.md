# Lost & Found Operations Runbook

## Scope and current status

Lost & Found is maintained in two repositories:

- [Frontend](https://github.com/438-Lost-N-found/Lost-N-Found-FrontEnd): React Native / Expo app.
- [Backend](https://github.com/438-Lost-N-found/Lost-N-Found-backend): Spring Boot API and database integration.

The frontend and backend are currently developed independently. The frontend API client has registration and login calls, but it is not yet a complete integrated product flow. The backend has no admin role model, admin-only resource, or admin-management endpoint, and no admin account has been provisioned. The admin demonstration below is a target procedure for after the implementation issues are completed; it is not a currently working feature.

## Frontend local startup

Prerequisites: Node.js and npm. Expo Go is optional for testing on a mobile device.

From the frontend repository:

```powershell
cd NatApp
npm ci
npx expo start
```

Successful startup opens the Expo development dashboard and provides a QR code and local URL. Open the URL in a browser or scan the code with Expo Go.

To run frontend tests:

```powershell
cd NatApp
npm test -- --runInBand
```

The frontend can be run independently; it does not demonstrate backend/admin functionality.

## Backend local Compose startup

Prerequisites: Docker Desktop with the Linux container engine running. In the backend repository, copy `.env.example` to `.env`, set the required local Postgres password and Supabase Auth project URL/key, then start the services:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Edit .env locally. Never commit real credentials.
docker compose up --build -d
docker compose ps
Invoke-RestMethod http://localhost:8080/actuator/health
```

The healthy API response is HTTP 200 with a JSON `status` of `UP` (other fields may be present). The database container should report `healthy` in `docker compose ps`.

The database runs `001_initial_schema.sql` and `002_add_username_auth.sql` in filename order when its data directory is initialized for the first time. Do not use `docker compose down -v` on a database volume that may contain data. To inspect the service logs, see [Logs](#logs).

## Deploying the backend

Use the team's configured backend hosting service and its production environment. This repository currently documents the Render `PORT` setting but does not contain a `render.yaml`; confirm the correct Render service and deployment branch with the service owner before deploying. Do not deploy the frontend repository as the API.

For a configured Render Web Service:

1. Merge the reviewed backend change to the service's configured deployment branch.
2. In Render, open the backend Web Service and confirm the deployment is for the intended commit.
3. If deploys are not automatic, use **Manual Deploy** for the intended commit.
4. Follow the deploy logs until the deployment completes. Treat a failed build or startup as a failed release.
5. Request `https://<backend-service-host>/actuator/health`. Confirm HTTP 200 and JSON `"status":"UP"`.
6. Review the service logs for startup errors and verify the database-dependent operation relevant to the release.

Keep the backend environment variables configured in the hosting service's environment settings. Required names include `SUPABASE_JDBC_URL`, `SUPABASE_DB_USERNAME`, `SUPABASE_DB_PASSWORD`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY`. Never put their real values in source control, issues, or logs.

## Rolling back a backend release

1. Identify the last known-good deployment and its commit in the hosting service's deploy history.
2. Redeploy that exact prior commit using the service's rollback control if available. Otherwise, deploy the previous commit through the service's manual deploy flow or revert the change in a reviewed commit.
3. Wait for startup to complete; check the health endpoint and service logs as described above.
4. Confirm the affected API behavior and database connectivity before declaring the rollback complete.
5. Notify the team which release was rolled back and why.

Application rollback does not automatically reverse database changes. Do not delete, reset, or roll back a database volume as part of an application rollback. Database migrations must be reviewed for backward compatibility and have a separately approved recovery plan.

## Rotating a database password

Coordinate a maintenance window with the service owner. A database password change can interrupt connections until the API's configured value matches.

1. Create or rotate the database password using the Supabase project's database settings. Do not use a Supabase API key as the database password.
2. Update `SUPABASE_DB_PASSWORD` in the backend hosting service's environment settings (and in the local ignored `.env` only if needed).
3. Save the setting and restart or redeploy the backend service so it uses the new value.
4. Check the deployment logs and health endpoint. Verify the database-dependent operation succeeds.
5. If the connection fails, recheck the username, password, and JDBC URL against the current Supabase connection settings; follow [Database connection unavailable](#database-connection-unavailable).

Rotate `SUPABASE_ANON_KEY` separately through the Supabase project's API key settings when required, then update the backend environment and restart/redeploy. Do not use or expose a service-role/secret key in place of the anon/publishable key.

## Logs

- **Render:** Open the backend Web Service in the Render Dashboard and inspect its deploy logs for build/startup failures and its runtime logs for application/database errors. The service writes application output to its logs.
- **Local Compose:** From the backend repository, use `docker compose logs --tail 100 api` or `docker compose logs -f api`. For Postgres, use `docker compose logs --tail 100 db`.
- **Frontend:** Inspect the terminal running `npx expo start` for Metro and application errors.

Do not paste credentials, access tokens, or full secret-bearing environment output into an issue or support request. Share only relevant redacted log lines.

## Health check and database connection unavailable

The backend health URL is `/actuator/health`; a healthy response has HTTP 200 and `"status":"UP"`. Health details are intentionally not exposed. For local Compose, also check service status:

```powershell
docker compose ps
docker compose logs --tail 100 db
docker compose logs --tail 100 api
```

If the API is unhealthy or the database cannot be reached:

1. Check whether the database service is running and healthy. For Compose, confirm `db` is `healthy`; inspect its logs for initialization, authentication, or storage errors.
2. Check the API logs for connection errors. Confirm `SUPABASE_JDBC_URL`, `SUPABASE_DB_USERNAME`, and `SUPABASE_DB_PASSWORD` are set in the environment where the API runs. Never print secret values while checking them.
3. For Supabase, verify the project is available, the JDBC hostname/database/username/password are current, SSL is configured as required by the connection string, and the hosting environment can reach the database endpoint.
4. For local Compose, confirm the API uses the Compose service hostname `db` (not `localhost`) and the Postgres settings match.
5. After correcting configuration or restoring database availability, restart/redeploy the API and check for HTTP 200 with `"status":"UP"`.
6. If the database remains unavailable, notify the service owner with timestamps, deployment/commit, and redacted errors. Do not delete or recreate a volume, run destructive SQL, or rerun init scripts as a troubleshooting shortcut.

## Planned admin role demonstration

**Status: not currently supported.** There is no admin user or admin authorization implementation yet. The `users` table currently stores user identity fields but no role. Complete the linked backend and frontend admin issues before attempting this procedure. The route names below are proposed targets and must be confirmed by the implementation.

### Intended first-admin setup

1. After account registration is integrated and usable, create the operator's account through that flow.
2. Verify the account identity with the service owner. Do not make an account an administrator based only on a client-supplied username or email.
3. Use the approved, audited bootstrap procedure implemented for the backend to grant the admin role to that existing account. There must be no public self-service admin grant and no hard-coded admin credentials.
4. Sign in as the provisioned admin and verify access to the admin-only resource. Keep the token private and use it only in a local terminal.

### Intended revoke-and-403 walkthrough

Use two test accounts: one provisioned admin and one ordinary user whose admin role can be revoked. Use a non-production environment and a disposable test identity.

1. Sign in as the test admin and obtain its access token.
2. Sign in as the test user and obtain its access token.
3. Request the proposed admin-only resource, for example `GET /api/admin/users`, with the admin token. Confirm HTTP 200.
4. Before revocation, request the same resource using the ordinary user's token. Confirm HTTP 403.
5. As the admin, use the implemented admin management operation to revoke the test user's admin role (the proposed operation is `PATCH /api/admin/users/{authUserId}/role` with role `USER`).
6. Using the same test user's still-valid access token, request the admin-only resource again. Confirm HTTP 403. Authorization must use the current server-side role, so revocation does not depend on waiting for the access token to expire.
7. Request the resource without an access token and confirm HTTP 401. Confirm the admin still has access and record the redacted status codes, environment, and release.
8. Revoke/clean up any temporary test access through the approved procedure.

Do not run this demonstration against real users or production data until role management, auditability, and recovery procedures have been implemented and reviewed. Never include tokens in screenshots, logs, or issue comments.

## Related implementation issues

- [Admin users and roles — Lost-N-Found-FrontEnd#23](https://github.com/438-Lost-N-found/Lost-N-Found-FrontEnd/issues/23)
- [Revoke admin access — Lost-N-Found-FrontEnd#24](https://github.com/438-Lost-N-found/Lost-N-Found-FrontEnd/issues/24)
- [Return `403` after admin access is revoked — Lost-N-Found-FrontEnd#25](https://github.com/438-Lost-N-found/Lost-N-Found-FrontEnd/issues/25)
