const jwt = require("jsonwebtoken");
const { validateEnvironment } = require("../config/environment");

function authenticate(req, res, next) {
  const token = req.cookies && req.cookies.jobtrackr_token;
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const { jwtSecret } = validateEnvironment(process.env);
    const payload = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || !payload.sub) {
      return res.status(401).json({ error: "Invalid authentication token" });
    }

    req.user = { id: payload.sub };
    return next();
  } catch (_error) {
    return res.status(401).json({ error: "Invalid or expired authentication token" });
  }
}

module.exports = { authenticate };
