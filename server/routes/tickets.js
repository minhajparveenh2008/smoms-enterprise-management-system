const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, authorizeRole } = require("../middleware/auth");

// Get all tickets
router.get("/", verifyToken, (req, res) => {
  const query = `
    SELECT 
      id, machine_id, reason, assigned_engineer, status, priority, 
      category, notes, created_at as raisedDate, created_at as time
    FROM tickets
    ORDER BY created_at DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get tickets for a specific user (assigned engineer or raiser)
router.get("/user/:userId", verifyToken, (req, res) => {
  const query = `
    SELECT 
      id, machine_id, reason, assigned_engineer, status, priority, 
      category, notes, created_at as raisedDate
    FROM tickets
    WHERE assigned_engineer = ? OR raised_by = ?
    ORDER BY created_at DESC
  `;

  db.query(query, [req.params.userId, req.params.userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get ticket by ID
router.get("/:id", verifyToken, (req, res) => {
  const query = `
    SELECT 
      id, machine_id, reason, assigned_engineer, status, priority, 
      category, notes, created_at as raisedDate, created_at as time
    FROM tickets
    WHERE id = ?
  `;

  db.query(query, [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    res.json(results[0]);
  });
});

// Create ticket (Operator, Manager, Admin)
router.post("/", verifyToken, authorizeRole(["Operator", "Production Manager", "Admin"]), (req, res) => {
  const { machine_id, reason, category, priority, notes } = req.body;

  if (!machine_id || !reason) {
    return res.status(400).json({ error: "machine_id and reason required" });
  }

  const query = `
    INSERT INTO tickets (machine_id, reason, category, priority, status, raised_by, notes)
    VALUES (?, ?, ?, ?, 'Pending', ?, ?)
  `;

  db.query(query, [machine_id, reason, category || "Maintenance", priority || "Medium", req.user.id, notes || ""], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      message: "Ticket created successfully",
      ticketId: result.insertId
    });
  });
});

// Update ticket status
router.put("/:id", verifyToken, (req, res) => {
  const { status, assigned_engineer, notes } = req.body;

  if (!status) {
    return res.status(400).json({ error: "status required" });
  }

  let query, params;

  if (assigned_engineer && notes) {
    query = "UPDATE tickets SET status = ?, assigned_engineer = ?, notes = ? WHERE id = ?";
    params = [status, assigned_engineer, notes, req.params.id];
  } else if (assigned_engineer) {
    query = "UPDATE tickets SET status = ?, assigned_engineer = ? WHERE id = ?";
    params = [status, assigned_engineer, req.params.id];
  } else if (notes) {
    query = "UPDATE tickets SET status = ?, notes = ? WHERE id = ?";
    params = [status, notes, req.params.id];
  } else {
    query = "UPDATE tickets SET status = ? WHERE id = ?";
    params = [status, req.params.id];
  }

  db.query(query, params, (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: "Ticket updated successfully" });
  });
});

// Delete ticket
router.delete("/:id", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const query = "DELETE FROM tickets WHERE id = ?";

  db.query(query, [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: "Ticket deleted successfully" });
  });
});

module.exports = router;
