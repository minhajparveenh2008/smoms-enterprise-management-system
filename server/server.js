require("dotenv").config();
const express = require("express");
const cors = require("cors");

require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Import routes (V2 versions with enhancements)
const usersRouter = require("./routes/users");
const machinesRouter = require("./routes/machinesV2");
const sensorDataRouter = require("./routes/sensorData");
const ticketsRouter = require("./routes/ticketsV2");
const workOrdersRouter = require("./routes/workOrders");
const notificationsRouter = require("./routes/notificationsV2");
const auditLogsRouter = require("./routes/auditLogsV2");
const predictionsRouter = require("./routes/predictions");

// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    message: "SMOMS backend is running",
    version: "1.0.0",
    endpoints: {
      auth: "/api/users/signin",
      users: "/api/users",
      machines: "/api/machines",
      sensorData: "/api/sensor-data",
      tickets: "/api/tickets",
      workOrders: "/api/work-orders",
      notifications: "/api/notifications",
      auditLogs: "/api/audit-logs",
      predictions: "/api/predictions"
    }
  });
});

// Register routes
app.use("/api/users", usersRouter);
app.use("/api/machines", machinesRouter);
app.use("/api/sensor-data", sensorDataRouter);
app.use("/api/tickets", ticketsRouter);
app.use("/api/work-orders", workOrdersRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/audit-logs", auditLogsRouter);
app.use("/api/predictions", predictionsRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error", message: err.message });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 SMOMS server running on http://localhost:${PORT}`);
  console.log(`📊 ML API URL: ${process.env.ML_API_URL}`);
});