/**
 * User Routes
 * Base path: /api/users
 *
 * Endpoints:
 *   GET    /api/users          - List all users (admin only)
 *   POST   /api/users          - Create a user (admin only)
 *   PATCH  /api/users/:id/role - Change a user's role (admin only)
 *   DELETE /api/users/:id      - Delete a user (admin only)
 *
 * When a user is deleted:
 *   - Their bookings are also deleted (cascade delete)
 */

import express from "express";
import { v4 as uuidv4 } from "uuid";
import { users, bookings } from "../data/store.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

// All user management routes require admin role
router.use(authenticate);

/**
 * GET /api/users
 * Returns all users. Admin only.
 */
router.get("/", requireRole("admin"), (req, res) => {
  return res.json(
    users.map(({ id, name, role, createdAt }) => ({
      id,
      name,
      role,
      createdAt,
    })),
  );
});

/**
 * POST /api/users
 * Creates a new user. Admin only.
 * Body: { name: string, role: 'admin' | 'owner' | 'user' }
 */
router.post("/", requireRole("admin"), (req, res) => {
  const { name, role } = req.body;

  if (!name || typeof name !== "string" || name.trim() === "") {
    return res
      .status(400)
      .json({ error: "name is required and must be a non-empty string." });
  }

  const validRoles = ["admin", "owner", "user"];
  if (!role || !validRoles.includes(role)) {
    return res.status(400).json({
      error: `role is required and must be one of: ${validRoles.join(", ")}.`,
    });
  }

  const newUser = {
    id: uuidv4(),
    name: name.trim(),
    role,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  return res.status(201).json(newUser);
});

/**
 * PATCH /api/users/:id/role
 * Changes a user's role. Admin only.
 * Body: { role: 'admin' | 'owner' | 'user' }
 */
router.patch("/:id/role", requireRole("admin"), (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  const validRoles = ["admin", "owner", "user"];
  if (!role || !validRoles.includes(role)) {
    return res
      .status(400)
      .json({ error: `role must be one of: ${validRoles.join(", ")}.` });
  }

  const user = users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: `User with id "${id}" not found.` });
  }

  user.role = role;
  return res.json({ message: "Role updated successfully.", user });
});

/**
 * DELETE /api/users/:id
 * Deletes a user and all their bookings (cascade). Admin only.
 */
router.delete("/:id", requireRole("admin"), (req, res) => {
  const { id } = req.params;

  const userIndex = users.findIndex((u) => u.id === id);
  if (userIndex === -1) {
    return res.status(404).json({ error: `User with id "${id}" not found.` });
  }

  // Prevent admin from deleting themselves
  if (id === req.user.id) {
    return res
      .status(400)
      .json({ error: "You cannot delete your own account." });
  }

  // Cascade delete: remove all bookings belonging to this user
  const deletedBookings = [];
  let i = bookings.length - 1;
  while (i >= 0) {
    if (bookings[i].userId === id) {
      deletedBookings.push(bookings.splice(i, 1)[0]);
    }
    i--;
  }

  // Remove the user
  const [deletedUser] = users.splice(userIndex, 1);

  return res.json({
    message: `User "${deletedUser.name}" deleted. ${deletedBookings.length} booking(s) also removed.`,
    deletedUser,
    deletedBookingsCount: deletedBookings.length,
  });
});

export default router;
