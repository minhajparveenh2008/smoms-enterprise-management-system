const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, authorizeRole } = require("../middleware/auth");

// Get all work orders
router.get("/", verifyToken, (req, res) => {
  const query = `
    SELECT * FROM work_orders
    ORDER BY created_at DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get work orders for a user
router.get("/user/:userId", verifyToken, (req, res) => {
  const query = `
    SELECT * FROM work_orders
    WHERE assigned_to = ?
    ORDER BY created_at DESC
  `;

  db.query(query, [req.params.userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get work order by ID
router.get("/:id", verifyToken, (req, res) => {
  const query = "SELECT * FROM work_orders WHERE id = ?";

  db.query(query, [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Work order not found" });
    }

    res.json(results[0]);
  });
});

// Create work order
router.post("/", verifyToken, authorizeRole(["Production Manager", "Admin"]), (req, res) => {
  const { ticket_id, machine_id, assigned_to, description, priority, estimated_duration } = req.body;

  if (!ticket_id || !machine_id || !assigned_to) {
    return res.status(400).json({ error: "ticket_id, machine_id, assigned_to required" });
  }

  const query = `
    INSERT INTO work_orders (ticket_id, machine_id, assigned_to, description, priority, estimated_duration, status)
    VALUES (?, ?, ?, ?, ?, ?, 'Pending')
  `;

  db.query(query, [ticket_id, machine_id, assigned_to, description || "", priority || "Medium", estimated_duration || 0], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      message: "Work order created successfully",
      workOrderId: result.insertId
    });
  });
});

// Update work order status
router.put("/:id", verifyToken, (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: "status required" });
  }

  const query = "UPDATE work_orders SET status = ?, updated_at = NOW() WHERE id = ?";

  db.query(query, [status, req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: "Work order updated successfully" });
  });
});

module.exports = router;
