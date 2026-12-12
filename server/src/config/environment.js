function validateEnvironment(environment) {
  const required = ["MONGODB_URI", "JWT_SECRET", "CLIENT_ORIGIN"];
  const missing = required.filter((key) => !environment[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missing.join(", ")}`);
  }

  if (environment.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters long");
  }

  const port = Number(environment.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  return {
    mongodbUri: environment.MONGODB_URI,
    jwtSecret: environment.JWT_SECRET,
    jwtExpiresIn: environment.JWT_EXPIRES_IN || "1d",
    clientOrigin: environment.CLIENT_ORIGIN,
    port,
  };
}

module.exports = { validateEnvironment };
