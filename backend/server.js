const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const credentialRoutes = require("./routes/credentials");
const profileRoutes = require("./routes/profile");
const uploadRoutes = require("./routes/upload");

const app = express();

// ─── Connect to MongoDB, then start the server ───────────────────────────────
// IMPORTANT: this used to be a fire-and-forget `connectDB();` call, which let
// app.listen() start accepting requests immediately — before Mongo even
// finished connecting (or failed). Any request landing in that window would
// just hang on Mongoose's internal buffering until it timed out, instead of
// failing fast or working correctly. Awaiting first removes that race.

// ─── Security middleware ─────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

// ─── Rate limiting ───────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api", limiter);

// Stricter limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: "Too many auth attempts, please try again later." },
});

// ─── Static file serving ──────────────────────────────────────────────────────
// Locally-uploaded certificates (fallback when Cloudinary isn't configured).
// helmet() defaults Cross-Origin-Resource-Policy to "same-origin", which would
// block the frontend (different port in dev, different domain in prod) from
// rendering these as <img src>. Relax it for this path only.
app.use(
  "/uploads",
  (req, res, next) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
  },
  express.static(path.join(__dirname, "uploads"))
);

// ─── Body parsing ────────────────────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ─── Logging ─────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/credentials", credentialRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/upload", uploadRoutes);

// ─── Health check ────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || "development",
  });
});

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ─── Global error handler ────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// ─── Start ───────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET) throw new Error("Set JWT_SECRET in backend/.env");
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n🚀 VerifID API running on port ${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/health`);
    console.log(`   Env:    ${process.env.NODE_ENV || "development"}\n`);
  });
}

if (require.main === module) start();

module.exports = app; // for testing
