import { defineConfig } from "@playwright/test";

// Own ports, so the tests never touch a server you already have open.
const WEB = "http://localhost:3100";
const API = "http://localhost:4100";

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 45_000,
  reporter: "list",
  use: { baseURL: WEB, channel: "chrome", screenshot: "only-on-failure" },
  webServer: [
    { command: "npm run api", url: `${API}/api/v1/resources`, env: { PORT: "4100" } },
    {
      command: "npm run build && npm start -- -p 3100",
      url: `${WEB}/api/health`,
      timeout: 180_000,
      env: { API_BASE_URL: API, NEXTAUTH_URL: WEB, NEXTAUTH_SECRET: "only-for-e2e-tests" },
    },
  ],
});
