/**
 * Booking Routes
 * Base path: /api/bookings
 *
 * Endpoints:
 *   GET    /api/bookings                 - List all bookings (all roles)
 *   GET    /api/bookings/grouped         - List bookings grouped by user (owner, admin)
 *   GET    /api/bookings/summary         - Usage summary per user (owner, admin)
 *   POST   /api/bookings                 - Create a booking (all roles)
 *   DELETE /api/bookings/:id             - Delete a booking (with permission rules)
 *
 * Permission rules for DELETE:
 *   - user: can only delete their own bookings
 *   - owner: can delete any booking
 *   - admin: can delete any booking
 *
 * Time assumptions:
 *   - All times are ISO 8601 UTC strings
 *   - startTime must be strictly before endTime
 *   - Back-to-back bookings are allowed (end == next start is OK)
 */

import express from "express";
import { v4 as uuidv4 } from "uuid";
import { users, bookings } from "../data/store.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { findConflict } from "../utils/bookingUtils.js";

const router = express.Router();

// All booking-routes require authentication
router.use(authenticate);

/**
 * GET /api/bookings
 * Returns all bookings, populated with user name.
 * Accessible by all roles.
 */
router.get("/", (req, res) => {
  const enriched = bookings
    .map((b) => {
      const user = users.find((u) => u.id === b.userId);
      return {
        ...b,
        userName: user ? user.name : "Deleted User",
        userRole: user ? user.role : null,
      };
    })
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  return res.json(enriched);
});

/**
 * GET /api/bookings/grouped
 * Returns bookings grouped by userId.
 * Accessible by owner and admin only.
 */
router.get("/grouped", requireRole(["owner", "admin"]), (req, res) => {
  const grouped = {};

  users.forEach((u) => {
    grouped[u.id] = {
      userId: u.id,
      userName: u.name,
      userRole: u.role,
      bookings: [],
    };
  });

  bookings.forEach((b) => {
    if (grouped[b.userId]) {
      grouped[b.userId].bookings.push(b);
    } else {
      // Bookings from deleted users
      if (!grouped["__deleted__"]) {
        grouped["__deleted__"] = {
          userId: null,
          userName: "Deleted Users",
          userRole: null,
          bookings: [],
        };
      }
      grouped["__deleted__"].bookings.push(b);
    }
  });

  // Sort each group's bookings chronologically
  const result = Object.values(grouped)
    .filter((g) => g.bookings.length > 0 || g.userId !== null)
    .map((g) => ({
      ...g,
      bookings: g.bookings.sort(
        (a, b) => new Date(a.startTime) - new Date(b.startTime),
      ),
    }));

  return res.json(result);
});

/**
 * GET /api/bookings/summary
 * Returns usage summary: total bookings + total hours booked per user.
 * Accessible by owner and admin only.
 */
router.get("/summary", requireRole(["owner", "admin"]), (req, res) => {
  const summaryMap = {};

  users.forEach((u) => {
    summaryMap[u.id] = {
      userId: u.id,
      userName: u.name,
      userRole: u.role,
      totalBookings: 0,
      totalMinutes: 0,
    };
  });

  bookings.forEach((b) => {
    const key = b.userId;
    if (!summaryMap[key]) {
      summaryMap[key] = {
        userId: key,
        userName: "Deleted User",
        userRole: null,
        totalBookings: 0,
        totalMinutes: 0,
      };
    }
    summaryMap[key].totalBookings += 1;
    const durationMs = new Date(b.endTime) - new Date(b.startTime);
    summaryMap[key].totalMinutes += Math.round(durationMs / 60000);
  });

  const result = Object.values(summaryMap).map((s) => ({
    ...s,
    totalHours: +(s.totalMinutes / 60).toFixed(2),
  }));

  return res.json(result);
});

/**
 * POST /api/bookings
 * Creates a new booking.
 * Body: { startTime: ISO string, endTime: ISO string }
 * Accessible by all roles.
 */
router.post("/", (req, res) => {
  const { startTime, endTime } = req.body;

  // Validate presence
  if (!startTime || !endTime) {
    return res
      .status(400)
      .json({ error: "startTime and endTime are required." });
  }

  // Validate ISO format / parseable
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (isNaN(start.getTime())) {
    return res
      .status(400)
      .json({ error: "startTime is not a valid ISO 8601 date string." });
  }
  if (isNaN(end.getTime())) {
    return res
      .status(400)
      .json({ error: "endTime is not a valid ISO 8601 date string." });
  }

  // Rule 1: startTime must be before endTime
  if (start.getTime() >= end.getTime()) {
    return res
      .status(400)
      .json({ error: "startTime must be strictly before endTime." });
  }

  // Rule 2 & 3: No overlapping bookings
  const conflict = findConflict(bookings, startTime, endTime);
  if (conflict) {
    return res.status(409).json({
      error: "The requested time slot overlaps with an existing booking.",
      conflict: {
        id: conflict.id,
        startTime: conflict.startTime,
        endTime: conflict.endTime,
      },
    });
  }

  const newBooking = {
    id: uuidv4(),
    userId: req.user.id,
    startTime: start.toISOString(),
    endTime: end.toISOString(),
    createdAt: new Date().toISOString(),
  };

  bookings.push(newBooking);
  return res.status(201).json(newBooking);
});

/**
 * DELETE /api/bookings/:id
 * Deletes a booking.
 * - user: can only delete their own bookings
 * - owner/admin: can delete any booking
 */
router.delete("/:id", (req, res) => {
  const { id } = req.params;

  const bookingIndex = bookings.findIndex((b) => b.id === id);
  if (bookingIndex === -1) {
    return res
      .status(404)
      .json({ error: `Booking with id "${id}" not found.` });
  }

  const booking = bookings[bookingIndex];

  // Permission check for regular users
  if (req.user.role === "user" && booking.userId !== req.user.id) {
    return res
      .status(403)
      .json({ error: "Forbidden: you can only delete your own bookings." });
  }

  const [deleted] = bookings.splice(bookingIndex, 1);
  return res.json({
    message: "Booking deleted successfully.",
    booking: deleted,
  });
});

export default router;
