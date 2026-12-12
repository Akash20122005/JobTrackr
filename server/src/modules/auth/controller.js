const { login, register } = require("./service");
const { validateCredentials } = require("./validation");
const User = require("../../models/User");

function sendError(error, res) {
  if (error.status) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: "Email is already registered" });
  }
  return res.status(500).json({ error: "Internal server error" });
}

function authCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
}

async function registerUser(req, res) {
  const credentials = validateCredentials(req.body || {});
  if (credentials.error) {
    return res.status(400).json({ error: credentials.error });
  }
  try {
    const result = await register(credentials);
    res.cookie("jobtrackr_token", result.token, {
      ...authCookieOptions(),
      maxAge: 24 * 60 * 60 * 1000,
    });
    return res.status(201).json({ user: result.user });
  } catch (error) {
    return sendError(error, res);
  }
}

async function loginUser(req, res) {
  const credentials = validateCredentials(req.body || {});
  if (credentials.error) {
    return res.status(400).json({ error: credentials.error });
  }
  try {
    const result = await login(credentials);
    res.cookie("jobtrackr_token", result.token, {
      ...authCookieOptions(),
      maxAge: 24 * 60 * 60 * 1000,
    });
    return res.json({ user: result.user });
  } catch (error) {
    return sendError(error, res);
  }
}

function logoutUser(_req, res) {
  res.clearCookie("jobtrackr_token", authCookieOptions());
  return res.status(204).end();
}

async function currentUser(req, res) {
  const user = await User.findById(req.user.id).select("email");
  if (!user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  return res.json({ user: { id: user.id, email: user.email } });
}

module.exports = { currentUser, loginUser, logoutUser, registerUser };
