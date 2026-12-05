# Telant Bridge

A hiring application connecting job hunters and companies. Two sides:

- Job seekers: create a profile, upload a resume, apply to jobs.
- Companies: register, post jobs, review applications, shortlist candidates.

## Structure

- `api/` — Node 22.5+ (built-in `node:sqlite`), Express, JWT auth, resume uploads on local disk.
- `web/` — Angular 18 front end (scaffold to follow the worko-ai conventions).

## Run locally

```
cd api && npm install && npm start     # http://localhost:3000
cd web && npm install && npm start     # http://localhost:4200
```

Data (SQLite DB, uploads, generated JWT secret) lives in `api/data/`, git-ignored.

## API environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | 3000 | API port |
| `JWT_SECRET` | generated into `api/data/.jwt-secret` | Token signing key. Set explicitly in production. |
| `CORS_ORIGIN` | `http://localhost:4200` | Comma-separated allowed origins |
| `DATA_DIR`, `DB_FILE` | `api/data` | Storage locations |
