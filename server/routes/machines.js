const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken } = require("../middleware/auth");

// Get all machines
router.get("/", verifyToken, (req, res) => {
  const query = `
    SELECT 
      m.id, 
      m.name, 
      m.type, 
      m.status,
      COALESCE(msd.temperature, 0) as temperature,
      COALESCE(msd.vibration, 0) as vibration,
      COALESCE(msd.pressure, 0) as pressure,
      COALESCE(msd.runtime_hours, 0) as runtime
    FROM machines m
    LEFT JOIN machine_sensor_data msd ON m.id = msd.machine_id 
    ORDER BY m.id
  `;

  db.query(query, (err, results) => {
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

// Create machine
router.post("/", verifyToken, (req, res) => {
  const { id, name, type, status } = req.body;

  if (!id || !name || !type) {
    return res.status(400).json({ error: "id, name, type required" });
  }

  const query = "INSERT INTO machines (id, name, type, status) VALUES (?, ?, ?, ?)";

  db.query(query, [id, name, type, status || "Running"], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({ message: "Machine created successfully" });
  });
});

// Update machine status
router.put("/:id", verifyToken, (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: "status required" });
  }

  const query = "UPDATE machines SET status = ? WHERE id = ?";

  db.query(query, [status, req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: "Machine updated successfully" });
  });
});

module.exports = router;
