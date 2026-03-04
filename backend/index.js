/**
 * Authentication: validate via X-User-Id header.
 *
 * Roles:
 *   - admin : manage users, manage bookings
 *   - owner : view grouped/summary reports, manage bookings
 *   - user  : create and delete own bookings, view all bookings
 *
 * Time handling:
 *   - All times are ISO 8601 UTC strings
 *   - Back-to-back bookings (end == next start) are allowed
 */

import express from "express";
import cors from "cors";
import usersRouter from "./src/routes/users.js";
import bookingsRouter from "./src/routes/bookings.js";
import { users } from "./src/data/store.js";

const app = express();
const PORT = process.env.PORT || 3001;

// CORS for Vercel serverless
app.use(
  cors({
    origin: "*", // Allow all origins
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-User-Id"],
    credentials: false,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  }),
);

app.use(express.json());

app.use("/api/users", usersRouter);
app.use("/api/bookings", bookingsRouter);

/**
 * GET /api/directory
 * Public endpoint (no auth required) — returns the list of all users
 */
app.get("/api/directory", (req, res) => {
  res.json(users.map(({ id, name, role }) => ({ id, name, role })));
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("[ERROR]", err);
  res.status(500).json({ error: "Internal server error." });
});

// For local
if (process.env.NODE_ENV !== "production" || process.env.VERCEL !== "1") {
  app.listen(PORT, () => {
    console.log(`Meeting Room Booking API running on http://localhost:${PORT}`);
  });
}

export default app;
