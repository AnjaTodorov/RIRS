import { execSync } from "node:child_process";
import { defineConfig, devices } from "@playwright/test";
import { API_URL, DATABASE_URL } from "./e2e/env";

const SUPABASE_URL = "http://127.0.0.1:54321";
const WEB_URL = "http://127.0.0.1:5174";

function readPublishableKey(): string {
  try {
    const status = execSync("npm run --silent supabase -- status -o json", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "inherit"],
    });
    return JSON.parse(status).PUBLISHABLE_KEY;
  } catch (cause) {
    throw new Error(
      "Local Supabase is not running. Start Docker, then run: npm run supabase -- start",
      { cause },
    );
  }
}
// Workers load this file too and inherit the value, so the CLI runs only once.
process.env.E2E_PUBLISHABLE_KEY ??= readPublishableKey();

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: WEB_URL,
    locale: "sl-SI",
    video: "retain-on-failure",
  },
  // Own ports and no reuse: a running `npm run dev` uses the real database.
  webServer: [
    {
      command: "npx prisma migrate deploy && npx tsx src/server.ts",
      cwd: "backend",
      url: `${API_URL}/api/health`,
      reuseExistingServer: false,
      timeout: 120_000,
      // These win over the root .env, which dotenv never lets override them.
      env: {
        DATABASE_URL,
        DIRECT_URL: DATABASE_URL,
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY: process.env.E2E_PUBLISHABLE_KEY,
        FRONTEND_URL: WEB_URL,
        SIGNUP_REDIRECT_URL: WEB_URL,
        HOST: "127.0.0.1",
        PORT: new URL(API_URL).port,
      },
    },
    {
      command:
        "npx vite build && npx vite preview --host 127.0.0.1 --port 5174 --strictPort",
      cwd: "frontend",
      url: WEB_URL,
      reuseExistingServer: false,
      timeout: 120_000,
      env: { API_TARGET: API_URL },
    },
  ],
});
