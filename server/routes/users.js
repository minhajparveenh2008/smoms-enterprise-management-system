const express = require("express");
const router = express.Router();
const db = require("../db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { verifyToken, authorizeRole } = require("../middleware/auth");

// Sign In endpoint
router.post("/signin", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const query = "SELECT * FROM users WHERE email = ?";

  db.query(query, [email], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = results[0];

    // Simple password check (in production, use bcrypt properly)
    if (password !== user.password) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    res.json({
      message: "Sign in successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });
  });
});

// Get all users (Admin only) with optional search, role, and department filters
router.get("/", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const { search, role, department } = req.query;
  let query = "SELECT id, name, email, role, department FROM users WHERE 1=1";
  const params = [];

  if (search) {
    query += " AND (name LIKE ? OR email LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  if (role && role !== 'All') {
    query += " AND role = ?";
    params.push(role);
  }
  if (department && department !== 'All') {
    query += " AND department = ?";
    params.push(department);
  }

  db.query(query, params, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get user by ID
router.get("/:id", verifyToken, (req, res) => {
  const query = "SELECT id, name, email, role, department FROM users WHERE id = ?";

  db.query(query, [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(results[0]);
  });
});

// Create user (Admin only)
router.post("/", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const { name, email, password, role, department } = req.body;

  if (!name || !email || !password || !role || !department) {
    return res.status(400).json({ error: "All fields required" });
  }

  const query = "INSERT INTO users (name, email, password, role, department) VALUES (?, ?, ?, ?, ?)";

  db.query(query, [name, email, password, role, department], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      message: "User created successfully",
      userId: result.insertId
    });
  });
});

// Update user (Admin or self)
router.put("/:id", verifyToken, (req, res) => {
  if (req.user.id !== parseInt(req.params.id) && req.user.role !== "Admin") {
    return res.status(403).json({ error: "Unauthorized" });
  }

  const { name, email, role, department } = req.body;
  const query = "UPDATE users SET name = ?, email = ?, role = ?, department = ? WHERE id = ?";

  db.query(query, [name, email, role, department, req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: "User updated successfully" });
  });
});

// Delete user (Admin only)
router.delete("/:id", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const query = "DELETE FROM users WHERE id = ?";

  db.query(query, [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: "User deleted successfully" });
  });
});

module.exports = router;
