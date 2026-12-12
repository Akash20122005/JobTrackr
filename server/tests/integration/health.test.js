const request = require("supertest");
const app = require("../../src/app");
const { validateEnvironment } = require("../../src/config/environment");

describe("health endpoint", () => {
  test("reports the API and database as ready when connected", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok", database: "connected" });
  });

  test("does not expose environment values in its response", async () => {
    const response = await request(app).get("/api/health");

    expect(JSON.stringify(response.body)).not.toContain(process.env.JWT_SECRET);
    expect(JSON.stringify(response.body)).not.toContain(process.env.MONGODB_URI);
  });
});

describe("environment validation", () => {
  test("reports missing required configuration", () => {
    expect(() => validateEnvironment({})).toThrow(
      "Missing required environment variable(s): MONGODB_URI, JWT_SECRET, CLIENT_ORIGIN",
    );
  });

  test("rejects a weak JWT secret", () => {
    expect(() =>
      validateEnvironment({
        MONGODB_URI: "mongodb://localhost/jobtrackr",
        JWT_SECRET: "short",
        CLIENT_ORIGIN: "http://localhost:5173",
      }),
    ).toThrow("JWT_SECRET must be at least 32 characters long");
  });

  test("rejects an invalid port", () => {
    expect(() =>
      validateEnvironment({
        MONGODB_URI: "mongodb://localhost/jobtrackr",
        JWT_SECRET: "test-only-secret-that-is-at-least-32-characters",
        CLIENT_ORIGIN: "http://localhost:5173",
        PORT: "70000",
      }),
    ).toThrow("PORT must be an integer between 1 and 65535");
  });
});

test("unknown routes return a consistent not-found response", async () => {
  const response = await request(app).get("/missing");

  expect(response.status).toBe(404);
  expect(response.body).toEqual({ error: "Not found" });
});
