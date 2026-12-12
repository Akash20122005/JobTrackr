const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/User");
const { validateEnvironment } = require("../../config/environment");

const bcryptRounds = 12;

async function register(credentials) {
  const existingUser = await User.findOne({ email: credentials.email });
  if (existingUser) {
    const error = new Error("Email is already registered");
    error.status = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(credentials.password, bcryptRounds);
  const user = await User.create({ email: credentials.email, passwordHash });
  const config = validateEnvironment(process.env);
  return {
    user: { id: user.id, email: user.email },
    token: createToken(user.id, config.jwtSecret, config.jwtExpiresIn),
  };
}

async function login(credentials) {
  const user = await User.findOne({ email: credentials.email }).select("+passwordHash");
  const passwordMatches =
    user && (await bcrypt.compare(credentials.password, user.passwordHash));

  if (!user || !passwordMatches) {
    const error = new Error("Invalid email or password");
    error.status = 401;
    throw error;
  }

  const config = validateEnvironment(process.env);
  return {
    user: { id: user.id, email: user.email },
    token: createToken(user.id, config.jwtSecret, config.jwtExpiresIn),
  };
}

function createToken(userId, secret, expiresIn) {
  return jwt.sign({}, secret, {
    algorithm: "HS256",
    subject: userId,
    expiresIn,
  });
}

module.exports = { login, register };
