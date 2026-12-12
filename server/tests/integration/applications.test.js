const request = require("supertest");
const app = require("../../src/app");

const origin = "http://localhost:5173";

async function registerAgent(email) {
  const agent = request.agent(app);
  let csrf = await agent.get("/api/auth/csrf");
  await agent
    .post("/api/auth/register")
    .set("Origin", origin)
    .set("X-CSRF-Token", csrf.body.csrfToken)
    .send({ email, password: "A-strong-password-123" })
    .expect(201);
  return agent;
}

async function sendUnsafe(agent, method, path, body) {
  const csrf = await agent.get("/api/auth/csrf");
  let call = agent[method](path).set("Origin", origin).set("X-CSRF-Token", csrf.body.csrfToken);
  if (body !== undefined) {
    call = call.send(body);
  }
  return call;
}

describe("application API", () => {
  test("creates, lists, reads, updates, filters, and deletes owned applications", async () => {
    const agent = await registerAgent("owner@example.com");
    const created = await sendUnsafe(agent, "post", "/api/applications", {
      company: "Frigga Cloud Labs",
      role: "Software Developer Intern",
      status: "Applied",
      notes: "Follow up next week",
      interviewDate: "2026-12-20",
    });

    expect(created.status).toBe(201);
    const id = created.body.application.id;
    expect(created.body.application.company).toBe("Frigga Cloud Labs");
    expect(created.body.application).not.toHaveProperty("user");

    const list = await agent.get("/api/applications");
    expect(list.status).toBe(200);
    expect(list.body.applications).toHaveLength(1);

    const read = await agent.get(`/api/applications/${id}`);
    expect(read.status).toBe(200);

    const updated = await sendUnsafe(agent, "patch", `/api/applications/${id}`, {
      status: "Interview",
      notes: "Interview scheduled",
    });
    expect(updated.status).toBe(200);
    expect(updated.body.application.status).toBe("Interview");

    const byStatus = await agent.get("/api/applications?status=Interview");
    expect(byStatus.body.applications).toHaveLength(1);
    const bySearch = await agent.get("/api/applications?search=frigga");
    expect(bySearch.body.applications).toHaveLength(1);
    const noMatches = await agent.get("/api/applications?search=not-found");
    expect(noMatches.body.applications).toHaveLength(0);

    const deleted = await sendUnsafe(agent, "delete", `/api/applications/${id}`);
    expect(deleted.status).toBe(204);
    expect((await agent.get("/api/applications")).body.applications).toHaveLength(0);
  });

  test("does not allow a second user to list or mutate another user's application", async () => {
    const owner = await registerAgent("owner@example.com");
    const stranger = await registerAgent("stranger@example.com");
    const created = await sendUnsafe(owner, "post", "/api/applications", {
      company: "Private Company",
      role: "Engineer",
    });
    const id = created.body.application.id;

    expect((await stranger.get("/api/applications")).body.applications).toHaveLength(0);
    expect((await stranger.get(`/api/applications/${id}`)).status).toBe(404);
    expect(
      (await sendUnsafe(stranger, "patch", `/api/applications/${id}`, { role: "Changed" })).status,
    ).toBe(404);
    expect((await sendUnsafe(stranger, "delete", `/api/applications/${id}`)).status).toBe(404);
    expect((await owner.get(`/api/applications/${id}`)).body.application.role).toBe("Engineer");
  });

  test("rejects malformed IDs and unsupported owner fields", async () => {
    const agent = await registerAgent("owner@example.com");
    expect((await agent.get("/api/applications/not-an-id")).status).toBe(400);

    const response = await sendUnsafe(agent, "post", "/api/applications", {
      company: "Example",
      role: "Developer",
      user: "507f1f77bcf86cd799439011",
    });
    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/unsupported field/i);
  });
});
