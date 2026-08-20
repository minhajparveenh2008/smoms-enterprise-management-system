const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, authorizeRole } = require("../middleware/auth");
const { createAuditLog } = require("../utils/helpers");

// Get all machines with optional filters
router.get("/", verifyToken, (req, res) => {
  const { status, type, page = 1, limit = 50 } = req.query;

  let query = `
    SELECT 
      m.id, 
      m.name, 
      m.type, 
      m.status,
      COALESCE(msd.temperature, 0) as temperature,
      COALESCE(msd.vibration, 0) as vibration,
      COALESCE(msd.pressure, 0) as pressure,
      COALESCE(msd.runtime_hours, 0) as runtime,
      COALESCE(msd.failure_probability, 0) as failure_probability,
      COALESCE(msd.prediction_status, 'NORMAL') as ml_status
    FROM machines m
    LEFT JOIN machine_sensor_data msd ON m.id = msd.machine_id 
    WHERE 1=1
  `;

  const params = [];

  if (status) {
    query += " AND m.status = ?";
    params.push(status);
  }

  if (type) {
    query += " AND m.type = ?";
    params.push(type);
  }

  query += " ORDER BY m.id LIMIT ? OFFSET ?";
  params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

  db.query(query, params, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Get machine by ID with latest sensor data
router.get("/:id", verifyToken, (req, res) => {
  const query = `
    SELECT 
      m.id, 
      m.name, 
      m.type, 
      m.status,
      COALESCE(msd.temperature, 0) as temperature,
      COALESCE(msd.vibration, 0) as vibration,
      COALESCE(msd.pressure, 0) as pressure,
      COALESCE(msd.runtime_hours, 0) as runtime,
      COALESCE(msd.failure_probability, 0) as failure_probability,
      COALESCE(msd.prediction_status, 'NORMAL') as ml_status,
      msd.recorded_at
    FROM machines m
    LEFT JOIN machine_sensor_data msd ON m.id = msd.machine_id
    WHERE m.id = ?
    LIMIT 1
  `;

  db.query(query, [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "Machine not found" });
    }

    res.json(results[0]);
  });
});

// Create machine (Admin only)
router.post("/", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  const { id, name, type, status } = req.body;

  if (!id || !name || !type) {
    return res.status(400).json({ error: "id, name, type required" });
  }

  const query = "INSERT INTO machines (id, name, type, status) VALUES (?, ?, ?, ?)";

  db.query(query, [id, name, type, status || "Running"], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    // Create audit log
    createAuditLog(
      db,
      req.user.id,
      req.user.name,
      req.user.role,
      "Added machine",
      "Machines",
      `Machine ${id}: ${name} (${type})`,
      null
    );

    res.status(201).json({
      message: "Machine created successfully",
      machineId: id
    });
  });
});

// Update machine status
router.put("/:id", verifyToken, authorizeRole(["Admin", "Production Manager"]), (req, res) => {
  const { status, type, name } = req.body;

  let query = "UPDATE machines SET ";
  const updates = [];
  const params = [];

  if (status) {
    updates.push("status = ?");
    params.push(status);
  }

  if (type) {
    updates.push("type = ?");
    params.push(type);
  }

  if (name) {
    updates.push("name = ?");
    params.push(name);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: "At least one field required to update" });
  }

  query += updates.join(", ") + " WHERE id = ?";
  params.push(req.params.id);

  db.query(query, params, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Machine not found" });
    }

    // Create audit log
    createAuditLog(
      db,
      req.user.id,
      req.user.name,
      req.user.role,
      "Updated machine",
      "Machines",
      `Machine ${req.params.id} - Status: ${status || 'N/A'}, Type: ${type || 'N/A'}`,
      null
    );

    res.json({ message: "Machine updated successfully" });
  });
});

// Delete machine (Admin only)
router.delete("/:id", verifyToken, authorizeRole(["Admin"]), (req, res) => {
  // Check if machine has any active tickets
  const checkQuery = "SELECT COUNT(*) as count FROM tickets WHERE machine_id = ? AND status NOT IN ('Closed', 'Resolved', 'Rejected')";

  db.query(checkQuery, [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results[0].count > 0) {
      return res.status(403).json({
        error: "Cannot delete machine with active tickets",
        active_tickets: results[0].count
      });
    }

    // Delete sensor data first (foreign key)
    const deleteSensorQuery = "DELETE FROM machine_sensor_data WHERE machine_id = ?";

    db.query(deleteSensorQuery, [req.params.id], (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Delete machine
      const deleteQuery = "DELETE FROM machines WHERE id = ?";

      db.query(deleteQuery, [req.params.id], (err, result) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({ error: "Machine not found" });
        }

        // Create audit log
        createAuditLog(
          db,
          req.user.id,
          req.user.name,
          req.user.role,
          "Deleted machine",
          "Machines",
          `Machine ${req.params.id} deleted`,
          null
        );

        res.json({
          message: "Machine deleted successfully",
          machineId: req.params.id
        });
      });
    });
  });
});

// Get machines by status (summary)
router.get("/status/summary", verifyToken, (req, res) => {
  const query = `
    SELECT 
      status,
      COUNT(*) as count
    FROM machines
    GROUP BY status
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(results);
  });
});

module.exports = router;
