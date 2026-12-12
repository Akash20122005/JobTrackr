
const crypto = require("node:crypto");

const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function issueCsrfToken(_req, res) {
  const token = crypto.randomBytes(32).toString("hex");

  res.cookie("jobtrackr_csrf", token, {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return res.json({ csrfToken: token });
}

function csrfProtection(req, res, next) {
  if (!unsafeMethods.has(req.method)) {
    return next();
  }

  const configuredOrigin = process.env.CLIENT_ORIGIN;
  const csrfCookie = req.cookies && req.cookies.jobtrackr_csrf;
  const csrfHeader = req.get("X-CSRF-Token");

  if (
    !configuredOrigin ||
    req.get("Origin") !== configuredOrigin ||
    !csrfCookie ||
    csrfCookie !== csrfHeader ||
    !/^[a-f0-9]{64}$/.test(csrfCookie)
  ) {
    return res.status(403).json({ error: "CSRF validation failed" });
  }

  return next();
}

module.exports = { csrfProtection, issueCsrfToken };
