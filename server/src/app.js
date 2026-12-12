const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const { validateEnvironment } = require("./config/environment");
const { csrfProtection } = require("./middleware/csrf");
const authRoutes = require("./modules/auth/routes");
const applicationRoutes = require("./modules/applications/routes");
const dashboardRoutes = require("./modules/dashboard/routes");

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use((req, res, next) => {
  const allowedOrigin = process.env.CLIENT_ORIGIN;
  if (req.get("Origin") && allowedOrigin && req.get("Origin") !== allowedOrigin) {
    return res.status(403).json({ error: "Origin not allowed" });
  }
  return next();
});
app.use(
  cors({
    origin: (origin, callback) => {
      try {
        const { clientOrigin } = validateEnvironment(process.env);
        if (!origin || origin === clientOrigin) {
          return callback(null, true);
        }
        return callback(new Error("Origin not allowed"));
      } catch (error) {
        return callback(error);
      }
    },
    credentials: true,
  }),
);
app.use(csrfProtection);

app.get("/api/health", (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  const statusCode = databaseConnected ? 200 : 503;

  res.status(statusCode).json({
    status: databaseConnected ? "ok" : "unavailable",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

module.exports = app;
