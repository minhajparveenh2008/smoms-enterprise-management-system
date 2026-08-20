const express = require("express");
const router = express.Router();
const axios = require("axios");
const db = require("../db");
const { verifyToken } = require("../middleware/auth");

// Predict machine failure (calls ML API)
router.post("/predict-failure", verifyToken, async (req, res) => {
  const { machine_id, temperature, vibration, pressure, runtime_hours } = req.body;

  if (!machine_id || temperature === undefined || vibration === undefined || pressure === undefined || runtime_hours === undefined) {
    return res.status(400).json({ error: "All sensor fields and machine_id required" });
  }

  try {
    // Call Flask ML API
    const mlResponse = await axios.post(`${process.env.ML_API_URL}/predict`, {
      temperature: parseFloat(temperature),
      vibration: parseFloat(vibration),
      pressure: parseFloat(pressure),
      runtime_hours: parseFloat(runtime_hours)
    });

    // Return prediction
    res.json({
      machine_id,
      temperature,
      vibration,
      pressure,
      runtime_hours,
      prediction: mlResponse.data.prediction,
      failure_probability: mlResponse.data.failure_probability,
      status: mlResponse.data.status,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error("ML API error:", err.message);
    res.status(503).json({ error: "ML API unavailable", message: err.message });
  }
});

// Get machine health status with prediction
router.get("/health/:machineId", verifyToken, async (req, res) => {
  try {
    // Get latest sensor data
    const query = `
      SELECT 
        machine_id, temperature, vibration, pressure, runtime_hours, recorded_at
      FROM machine_sensor_data
      WHERE machine_id = ?
      ORDER BY recorded_at DESC
      LIMIT 1
    `;

    db.query(query, [req.params.machineId], async (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (results.length === 0) {
        return res.status(404).json({ error: "No sensor data found for this machine" });
      }

      const sensorData = results[0];

      try {
        // Get prediction from ML API
        const mlResponse = await axios.post(`${process.env.ML_API_URL}/predict`, {
          temperature: parseFloat(sensorData.temperature),
          vibration: parseFloat(sensorData.vibration),
          pressure: parseFloat(sensorData.pressure),
          runtime_hours: parseFloat(sensorData.runtime_hours)
        });

        res.json({
          machine_id: sensorData.machine_id,
          sensor_data: {
            temperature: sensorData.temperature,
            vibration: sensorData.vibration,
            pressure: sensorData.pressure,
            runtime_hours: sensorData.runtime_hours,
            recorded_at: sensorData.recorded_at
          },
          prediction: {
            failure_risk: mlResponse.data.prediction === 1,
            failure_probability: mlResponse.data.failure_probability,
            status: mlResponse.data.status
          }
        });
      } catch (mlError) {
        res.json({
          machine_id: sensorData.machine_id,
          sensor_data: {
            temperature: sensorData.temperature,
            vibration: sensorData.vibration,
            pressure: sensorData.pressure,
            runtime_hours: sensorData.runtime_hours,
            recorded_at: sensorData.recorded_at
          },
          prediction: null,
          warning: "Prediction unavailable"
        });
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
