const request = require("supertest");
const app = require("../../src/app");

const origin = "http://localhost:5173";

async function registerAgent() {
  const agent = request.agent(app);
  const csrf = await agent.get("/api/auth/csrf");
  await agent
    .post("/api/auth/register")
    .set("Origin", origin)
    .set("X-CSRF-Token", csrf.body.csrfToken)
    .send({ email: "validation@example.com", password: "A-strong-password-123" })
    .expect(201);
  return agent;
}

async function createWith(agent, body) {
  const csrf = await agent.get("/api/auth/csrf");
  return agent
    .post("/api/applications")
    .set("Origin", origin)
    .set("X-CSRF-Token", csrf.body.csrfToken)
    .send(body);
}

describe("application validation", () => {
  test.each([
    [{ role: "Developer" }, /company is required/i],
    [{ company: "Example" }, /role is required/i],
    [{ company: "Example", role: "Developer", status: "In Progress" }, /status is invalid/i],
    [{ company: "Example", role: "Developer", interviewDate: "not-a-date" }, /valid date/i],
  ])("rejects invalid application payload %#", async (body, expectedError) => {
    const agent = await registerAgent();
    const response = await createWith(agent, body);

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(expectedError);
  });

  test("rejects invalid status filters", async () => {
    const agent = await registerAgent();
    const response = await agent.get("/api/applications?status=Unknown");

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/status filter/i);
  });
});
