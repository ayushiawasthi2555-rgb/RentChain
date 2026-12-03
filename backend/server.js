
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Database = require("better-sqlite3");
require("dotenv").config();

const app = express();
const PORT = 5000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing in .env file");
}

// CORS configuration
app.use(cors({
  origin: [
    "http://localhost:5174",
    "http://localhost:5176"
  ]
}));

app.use(express.json({ limit: "10kb" }));

// Database connection
const db = new Database("rentchain.db");

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Create database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('Tenant', 'Landlord')),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    location TEXT NOT NULL,
    rent REAL NOT NULL,
    description TEXT NOT NULL,
    landlord_id INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (landlord_id) REFERENCES users(id)
  );
`);

// Authentication middleware
function authenticateToken(req, res, next) {
  const header = req.headers.authorization;
  const token = header && header.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Login required"
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(403).json({
      message: "Invalid or expired token"
    });
  }
}

// Role checking middleware
function allowRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({
        message: "Access denied for this role"
      });
    }

    next();
  };
}

// Test backend
app.get("/", (req, res) => {
  res.json({
    message: "RentChain Backend is running!"
  });
});

// Register API
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 6
    ) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters"
      });
    }

    if (!["Tenant", "Landlord"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Enter a valid email"
      });
    }

    const existingUser = db.prepare(
      "SELECT id FROM users WHERE email = ?"
    ).get(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = db.prepare(`
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `).run(
      name.trim(),
      normalizedEmail,
      hashedPassword,
      role
    );

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: result.lastInsertRowid,
        name: name.trim(),
        email: normalizedEmail,
        role
      }
    });

  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      message: "Registration failed"
    });
  }
});

// Login API
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = db.prepare(
      "SELECT * FROM users WHERE email = ?"
    ).get(email.trim().toLowerCase());

    if (
      !user ||
      !(await bcrypt.compare(password, user.password))
    ) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h"
      }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Login failed"
    });
  }
});

// Get logged-in user
app.get("/api/me", authenticateToken, (req, res) => {
  const user = db.prepare(`
    SELECT id, name, email, role
    FROM users
    WHERE id = ?
  `).get(req.user.id);

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  res.json({ user });
});

// View all properties
app.get("/api/properties", (req, res) => {
  const properties = db.prepare(`
    SELECT properties.id, title, location, rent,
           description, users.name AS landlord
    FROM properties
    JOIN users ON properties.landlord_id = users.id
    ORDER BY properties.id DESC
  `).all();

  res.json({ properties });
});

// Add property - Landlord only
app.post(
  "/api/properties",
  authenticateToken,
  allowRole("Landlord"),
  (req, res) => {
    try {
      const { title, location, rent, description } = req.body;

      if (
        typeof title !== "string" ||
        typeof location !== "string" ||
        typeof description !== "string" ||
        !title.trim() ||
        !location.trim() ||
        !description.trim() ||
        !Number.isFinite(Number(rent)) ||
        Number(rent) <= 0
      ) {
        return res.status(400).json({
          message: "Enter valid property details"
        });
      }

      const result = db.prepare(`
        INSERT INTO properties
        (title, location, rent, description, landlord_id)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        title.trim(),
        location.trim(),
        Number(rent),
        description.trim(),
        req.user.id
      );

      res.status(201).json({
        message: "Property added successfully",
        propertyId: result.lastInsertRowid
      });

    } catch (error) {
      console.error("Add property error:", error);

      res.status(500).json({
        message: "Could not add property"
      });
    }
  }
);

// Delete own property - Landlord only
app.delete(
  "/api/properties/:id",
  authenticateToken,
  allowRole("Landlord"),
  (req, res) => {
    try {
      const propertyId = Number(req.params.id);

      if (!Number.isInteger(propertyId) || propertyId <= 0) {
        return res.status(400).json({
          message: "Invalid property ID"
        });
      }

      const result = db.prepare(`
        DELETE FROM properties
        WHERE id = ? AND landlord_id = ?
      `).run(propertyId, req.user.id);

      if (result.changes === 0) {
        return res.status(404).json({
          message: "Property not found or access denied"
        });
      }

      res.json({
        message: "Property deleted successfully"
      });

    } catch (error) {
      console.error("Delete property error:", error);

      res.status(500).json({
        message: "Could not delete property"
      });
    }
  }
);

// Start server
app.listen(PORT, () => {
  console.log(`RentChain backend running at http://localhost:${PORT}`);
});