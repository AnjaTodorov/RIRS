// Constants on purpose: E2E tests must never reach the real database from .env.
export const DATABASE_URL =
  "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
export const API_URL = "http://127.0.0.1:3100";
