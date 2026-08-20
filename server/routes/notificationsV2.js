const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, authorizeRole } = require("../middleware/auth");

// Get all notifications for a user with optional filters
router.get("/", verifyToken, (req, res) => {
  const { read, page = 1, limit = 50 } = req.query;

  let query = `
    SELECT 
      id, user_id, message, type, related_ticket_id, is_read, created_at
    FROM notifications
    WHERE user_id = ?
  `;

  const params = [req.user.id];

  // Filter by read status
  if (read !== undefined) {
    const isRead = read === "true" ? 1 : 0;
    query += " AND is_read = ?";
    params.push(isRead);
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

// Get unread notification count
router.get("/count/unread", verifyToken, (req, res) => {
  const query = "SELECT COUNT(*) as unread_count FROM notifications WHERE user_id = ? AND is_read = false";

  db.query(query, [req.user.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ unread_count: results[0].unread_count });
  });
});

// Create notification (internal - can be called by backend services)
router.post("/", (req, res) => {
  const { user_id, message, type, related_ticket_id } = req.body;

  if (!user_id || !message) {
    return res.status(400).json({ error: "user_id and message required" });
  }

  const query = `
    INSERT INTO notifications (user_id, message, type, related_ticket_id, is_read, created_at)
    VALUES (?, ?, ?, ?, false, NOW())
  `;

  db.query(query, [user_id, message, type || "info", related_ticket_id || null], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      message: "Notification created successfully",
      notificationId: result.insertId
    });
  });
});

// Mark single notification as read
router.put("/:id/read", verifyToken, (req, res) => {
  const query = "UPDATE notifications SET is_read = true WHERE id = ? AND user_id = ?";

  db.query(query, [req.params.id, req.user.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Notification not found" });
    }

    res.json({ message: "Notification marked as read" });
  });
});

// Mark all notifications as read
router.put("/all/read", verifyToken, (req, res) => {
  const query = "UPDATE notifications SET is_read = true WHERE user_id = ? AND is_read = false";

  db.query(query, [req.user.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: `${result.affectedRows} notifications marked as read` });
  });
});

// Mark notification as unread
router.put("/:id/unread", verifyToken, (req, res) => {
  const query = "UPDATE notifications SET is_read = false WHERE id = ? AND user_id = ?";

  db.query(query, [req.params.id, req.user.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Notification not found" });
    }

    res.json({ message: "Notification marked as unread" });
  });
});

// Delete notification
router.delete("/:id", verifyToken, (req, res) => {
  const query = "DELETE FROM notifications WHERE id = ? AND user_id = ?";

  db.query(query, [req.params.id, req.user.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Notification not found" });
    }

    res.json({ message: "Notification deleted" });
  });
});

module.exports = router;
