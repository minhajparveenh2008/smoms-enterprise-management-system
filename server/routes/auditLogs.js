const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, authorizeRole } = require("../middleware/auth");

// Get all audit logs (Admin only)
router.get("/", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const query = `
    SELECT * FROM audit_logs
    ORDER BY created_at DESC
    LIMIT 500
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get audit logs for a specific user
router.get("/user/:userId", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const query = `
    SELECT * FROM audit_logs
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;

  db.query(query, [req.params.userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get audit logs for a module
router.get("/module/:module", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const query = `
    SELECT * FROM audit_logs
    WHERE module = ?
    ORDER BY created_at DESC
  `;

  db.query(query, [req.params.module], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Create audit log entry (called internally)
router.post("/", (req, res) => {
  const { user_id, user_name, role, action, module, description } = req.body;

  if (!user_id || !action || !module) {
    return res.status(400).json({ error: "user_id, action, module required" });
  }

  const query = `
    INSERT INTO audit_logs (user_id, user_name, role, action, module, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(query, [user_id, user_name || "", role || "", action, module, description || ""], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      message: "Audit log created successfully",
      logId: result.insertId
    });
  });
});

module.exports = router;
