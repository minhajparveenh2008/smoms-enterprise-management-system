const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, authorizeRole } = require("../middleware/auth");

// Get all audit logs (Admin only) with filters
router.get("/", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const { user_id, action, module, page = 1, limit = 100 } = req.query;

  let query = `
    SELECT 
      id, user_id, user_name, role, action, module, description, 
      related_ticket_id, created_at
    FROM audit_logs
    WHERE 1=1
  `;

  const params = [];

  if (user_id) {
    query += " AND user_id = ?";
    params.push(user_id);
  }

  if (action) {
    query += " AND action LIKE ?";
    params.push(`%${action}%`);
  }

  if (module) {
    query += " AND module = ?";
    params.push(module);
  }

  query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
  params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

  db.query(query, params, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get audit logs for a specific user
router.get("/user/:userId", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const query = `
    SELECT 
      id, user_id, user_name, role, action, module, description, 
      related_ticket_id, created_at
    FROM audit_logs
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 500
  `;

  db.query(query, [req.params.userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get audit logs for a specific ticket
router.get("/ticket/:ticketId", verifyToken, (req, res) => {
  const query = `
    SELECT 
      id, user_id, user_name, role, action, module, description, 
      related_ticket_id, created_at
    FROM audit_logs
    WHERE related_ticket_id = ?
    ORDER BY created_at DESC
  `;

  db.query(query, [req.params.ticketId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get audit logs for a module
router.get("/module/:module", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const query = `
    SELECT 
      id, user_id, user_name, role, action, module, description, 
      related_ticket_id, created_at
    FROM audit_logs
    WHERE module = ?
    ORDER BY created_at DESC
    LIMIT 500
  `;

  db.query(query, [req.params.module], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Create audit log entry (internal use)
router.post("/", (req, res) => {
  const { user_id, user_name, role, action, module, description, related_ticket_id } = req.body;

  if (!user_id || !action || !module) {
    return res.status(400).json({ error: "user_id, action, module required" });
  }

  const query = `
    INSERT INTO audit_logs (user_id, user_name, role, action, module, description, related_ticket_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  db.query(
    query,
    [user_id, user_name || "", role || "", action, module, description || "", related_ticket_id || null],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({
        message: "Audit log created successfully",
        logId: result.insertId
      });
    }
  );
});

// Get audit activity summary
router.get("/summary/activity", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const query = `
    SELECT 
      DATE(created_at) as date,
      module,
      COUNT(*) as count
    FROM audit_logs
    WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    GROUP BY DATE(created_at), module
    ORDER BY date DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

module.exports = router;
