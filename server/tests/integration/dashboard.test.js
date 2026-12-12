const request = require("supertest");
const app = require("../../src/app");

const origin = "http://localhost:5173";

async function registerAgent(email) {
  const agent = request.agent(app);
  const csrf = await agent.get("/api/auth/csrf");
  await agent
    .post("/api/auth/register")
    .set("Origin", origin)
    .set("X-CSRF-Token", csrf.body.csrfToken)
    .send({ email, password: "A-strong-password-123" })
    .expect(201);
  return agent;
}

async function createApplication(agent, company, status) {
  const csrf = await agent.get("/api/auth/csrf");
  return agent
    .post("/api/applications")
    .set("Origin", origin)
    .set("X-CSRF-Token", csrf.body.csrfToken)
    .send({ company, role: "Engineer", status });
}

describe("dashboard summary", () => {
  test("returns zero counts for an account with no applications", async () => {
    const agent = await registerAgent("empty@example.com");

    const response = await agent.get("/api/dashboard");

    expect(response.status).toBe(200);
    expect(response.body.summary).toEqual({
      total: 0,
      byStatus: {
        Applied: 0,
        Shortlisted: 0,
        Interview: 0,
        Selected: 0,
        Rejected: 0,
      },
    });
  });

  test("counts only the authenticated user's applications", async () => {
    const userA = await registerAgent("user-a@example.com");
    const userB = await registerAgent("user-b@example.com");

    await createApplication(userA, "A Company", "Applied");
    await createApplication(userA, "B Company", "Interview");
    await createApplication(userA, "C Company", "Interview");
    await createApplication(userB, "Private Company", "Rejected");

    const response = await userA.get("/api/dashboard");

    expect(response.body.summary).toEqual({
      total: 3,
      byStatus: {
        Applied: 1,
        Shortlisted: 0,
        Interview: 2,
        Selected: 0,
        Rejected: 0,
      },
    });
  });
});
