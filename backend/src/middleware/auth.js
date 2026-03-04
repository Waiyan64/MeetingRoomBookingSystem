import { users } from "../data/store.js";

/**
 * To validate a valid X-User-Id header.
 * Attaches the resolved user to req.user.
 */
const authenticate = (req, res, next) => {
  const userId = req.headers["x-user-id"];

  if (!userId) {
    return res.status(401).json({
      error: "Missing X-User-Id header. Please select a user to act as.",
    });
  }

  const user = users.find((u) => u.id === userId);
  if (!user) {
    return res.status(401).json({ error: "Invalid user ID. User not found." });
  }

  req.user = user;
  next();
};

// Role-based access control.
// Usage: requireRole('admin') or requireRole(['admin', 'owner'])
const requireRole = (roles) => {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return (req, res, next) => {
    if (!req.user) {
      return res
        .status(401)
        .json({ error: "Unauthorized: not authenticated." });
    }
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: this action requires one of these roles: ${allowed.join(", ")}. Your role: ${req.user.role}.`,
      });
    }
    next();
  };
};

export { authenticate, requireRole };
