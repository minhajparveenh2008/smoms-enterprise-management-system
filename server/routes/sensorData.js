const express = require("express");
const router = express.Router();
const db = require("../db");
const axios = require("axios");
const { verifyToken } = require("../middleware/auth");

// Get sensor data for a machine
router.get("/machine/:machineId", verifyToken, (req, res) => {
  const query = `
    SELECT 
      id,
      machine_id,
      temperature,
      vibration,
      pressure,
      runtime_hours,
      recorded_at
    FROM machine_sensor_data
    WHERE machine_id = ?
    ORDER BY recorded_at DESC
    LIMIT 100
  `;

  db.query(query, [req.params.machineId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Record sensor data (also calls ML prediction)
router.post("/", verifyToken, (req, res) => {
  const { machine_id, temperature, vibration, pressure, runtime_hours } = req.body;

  if (!machine_id || temperature === undefined || vibration === undefined || pressure === undefined || runtime_hours === undefined) {
    return res.status(400).json({ error: "All sensor fields required" });
  }

  // Insert sensor data
  const insertQuery = `
    INSERT INTO machine_sensor_data (machine_id, temperature, vibration, pressure, runtime_hours, recorded_at)
    VALUES (?, ?, ?, ?, ?, NOW())
  `;

  db.query(insertQuery, [machine_id, temperature, vibration, pressure, runtime_hours], async (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    // Call ML API for prediction
    try {
      const mlResponse = await axios.post(`${process.env.ML_API_URL}/predict`, {
        temperature: parseFloat(temperature),
        vibration: parseFloat(vibration),
        pressure: parseFloat(pressure),
        runtime_hours: parseFloat(runtime_hours)
      });

      // Store prediction result
      const prediction = mlResponse.data.prediction;
      const failureProbability = mlResponse.data.failure_probability;
      const predictionStatus = mlResponse.data.status;

      const updateQuery = `
        UPDATE machine_sensor_data 
        SET failure_prediction = ?, failure_probability = ?, prediction_status = ?
        WHERE id = ?
      `;

      db.query(updateQuery, [prediction, failureProbability, predictionStatus, result.insertId], (err) => {
        if (err) {
          console.error("Error updating prediction:", err);
        }

        res.status(201).json({
          message: "Sensor data recorded and prediction generated",
          sensorId: result.insertId,
          prediction: {
            prediction: prediction,
            failure_probability: failureProbability,
            status: predictionStatus
          }
        });
      });
    } catch (mlError) {
      console.error("ML API error:", mlError.message);
      res.status(201).json({
        message: "Sensor data recorded (ML prediction failed)",
        sensorId: result.insertId,
        warning: "ML API unavailable"
      });
    }
  });
});

// Get latest prediction for a machine
router.get("/prediction/:machineId", verifyToken, (req, res) => {
  const query = `
    SELECT 
      machine_id,
      temperature,
      vibration,
      pressure,
      runtime_hours,
      failure_prediction,
      failure_probability,
      prediction_status,
      recorded_at
    FROM machine_sensor_data
    WHERE machine_id = ? AND failure_prediction IS NOT NULL
    ORDER BY recorded_at DESC
    LIMIT 1
  `;

  db.query(query, [req.params.machineId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "No prediction data found" });
    }

    res.json(results[0]);
  });
});

module.exports = router;
