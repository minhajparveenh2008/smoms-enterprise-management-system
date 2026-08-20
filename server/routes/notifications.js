const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken } = require("../middleware/auth");

// Get all notifications for a user
router.get("/", verifyToken, (req, res) => {
  const query = `
    SELECT * FROM notifications
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;

  db.query(query, [req.user.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Create notification
router.post("/", verifyToken, (req, res) => {
  const { user_id, message, type } = req.body;

  if (!user_id || !message) {
    return res.status(400).json({ error: "user_id and message required" });
  }

  const query = `
    INSERT INTO notifications (user_id, message, type, is_read)
    VALUES (?, ?, ?, false)
  `;

  db.query(query, [user_id, message, type || "info"], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      message: "Notification created successfully",
      notificationId: result.insertId
    });
  });
});

// Mark notification as read
router.put("/:id/read", verifyToken, (req, res) => {
  const query = "UPDATE notifications SET is_read = true WHERE id = ? AND user_id = ?";

  db.query(query, [req.params.id, req.user.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: "Notification marked as read" });
  });
});

module.exports = router;
