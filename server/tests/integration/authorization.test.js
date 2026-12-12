const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../../src/app");

describe("authentication and CSRF authorization", () => {
  test("rejects a missing authentication cookie", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
  });

  test("rejects an invalid or expired authentication cookie", async () => {
    const invalid = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "jobtrackr_token=invalid.token.value");
    expect(invalid.status).toBe(401);

    const expiredToken = jwt.sign(
      { sub: "507f1f77bcf86cd799439011" },
      process.env.JWT_SECRET,
      { expiresIn: -1 },
    );
    const expired = await request(app)
      .get("/api/auth/me")
      .set("Cookie", `jobtrackr_token=${expiredToken}`);
    expect(expired.status).toBe(401);
  });

  test("rejects unsafe requests without a matching CSRF token and allowed origin", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .set("Origin", "http://localhost:5173")
      .send({ email: "user@example.com", password: "A-strong-password-123" });
    expect(response.status).toBe(403);

    const wrongOrigin = await request(app)
      .post("/api/auth/register")
      .set("Origin", "https://attacker.example")
      .send({ email: "user@example.com", password: "A-strong-password-123" });
    expect(wrongOrigin.status).toBe(403);
  });
});
