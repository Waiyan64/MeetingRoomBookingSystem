import { v4 as uuidv4 } from "uuid";

// Pre-seeded users with different roles for demonstration
const users = [
  {
    id: "user-admin-1",
    name: "Alice Admin",
    role: "admin",
    createdAt: new Date("2026-01-01T00:00:00Z").toISOString(),
  },
  {
    id: "user-owner-1",
    name: "Bob Owner",
    role: "owner",
    createdAt: new Date("2026-01-01T00:00:00Z").toISOString(),
  },
  {
    id: "user-user-1",
    name: "Cally User",
    role: "user",
    createdAt: new Date("2026-01-01T00:00:00Z").toISOString(),
  },
  {
    id: "user-user-2",
    name: "Dave User",
    role: "user",
    createdAt: new Date("2026-01-01T00:00:00Z").toISOString(),
  },
];

// Bookings array (in-memory)
const bookings = [];

export { users, bookings };
