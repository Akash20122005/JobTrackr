const request = require("supertest");
const app = require("../../src/app");
const User = require("../../src/models/User");

const origin = "http://localhost:5173";

async function getCsrfToken(agent) {
  const response = await agent.get("/api/auth/csrf");
  return response.body.csrfToken;
}

describe("authentication API", () => {
  test("registers with normalized email and sets an HTTP-only auth cookie", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
      .post("/api/auth/register")
      .set("Origin", origin)
      .set("X-CSRF-Token", csrfToken)
      .send({ email: "  User@Example.com ", password: "A-strong-password-123" });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe("user@example.com");
    const authCookie = response.headers["set-cookie"].find((cookie) =>
      cookie.startsWith("jobtrackr_token="),
    );
    expect(authCookie).toMatch(/HttpOnly/i);

    const user = await User.findOne({ email: "user@example.com" }).select("+passwordHash");
    expect(user.passwordHash).not.toBe("A-strong-password-123");
    expect(user.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  test("rejects duplicate registration and invalid credentials", async () => {
    const agent = request.agent(app);
    let csrfToken = await getCsrfToken(agent);
    await agent
      .post("/api/auth/register")
      .set("Origin", origin)
      .set("X-CSRF-Token", csrfToken)
      .send({ email: "user@example.com", password: "A-strong-password-123" });

    csrfToken = await getCsrfToken(agent);
    const duplicate = await agent
      .post("/api/auth/register")
      .set("Origin", origin)
      .set("X-CSRF-Token", csrfToken)
      .send({ email: "user@example.com", password: "A-strong-password-123" });
    expect(duplicate.status).toBe(409);

    csrfToken = await getCsrfToken(agent);
    const invalidLogin = await agent
      .post("/api/auth/login")
      .set("Origin", origin)
      .set("X-CSRF-Token", csrfToken)
      .send({ email: "user@example.com", password: "wrong-password" });
    expect(invalidLogin.status).toBe(401);
  });

  test("logs in, returns the current user, and clears the auth cookie on logout", async () => {
    const agent = request.agent(app);
    let csrfToken = await getCsrfToken(agent);
    await agent
      .post("/api/auth/register")
      .set("Origin", origin)
      .set("X-CSRF-Token", csrfToken)
      .send({ email: "user@example.com", password: "A-strong-password-123" });

    csrfToken = await getCsrfToken(agent);
    const login = await agent
      .post("/api/auth/login")
      .set("Origin", origin)
      .set("X-CSRF-Token", csrfToken)
      .send({ email: "user@example.com", password: "A-strong-password-123" });
    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe("user@example.com");

    const current = await agent.get("/api/auth/me");
    expect(current.status).toBe(200);
    expect(current.body.user.email).toBe("user@example.com");

    csrfToken = await getCsrfToken(agent);
    const logout = await agent
      .post("/api/auth/logout")
      .set("Origin", origin)
      .set("X-CSRF-Token", csrfToken);
    expect(logout.status).toBe(204);
    expect(logout.headers["set-cookie"].some((cookie) => /jobtrackr_token=;/i.test(cookie))).toBe(
      true,
    );
  });

  test("rejects invalid authentication form values", async () => {
    const agent = request.agent(app);
    const csrfToken = await getCsrfToken(agent);
    const response = await agent
      .post("/api/auth/register")
      .set("Origin", origin)
      .set("X-CSRF-Token", csrfToken)
      .send({ email: "not-an-email", password: "short" });

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/valid email/i);
  });
});
