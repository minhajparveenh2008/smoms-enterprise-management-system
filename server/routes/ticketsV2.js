const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken, authorizeRole } = require("../middleware/auth");
const { calculateSLADeadline, calculateSLAStatus, getEngineerWithLowestWorkload, createAuditLog, createNotification } = require("../utils/helpers");

// Get all tickets with optional filters
router.get("/", verifyToken, (req, res) => {
  const { status, priority, machine_id, engineer, page = 1, limit = 50 } = req.query;
  
  let query = `
    SELECT 
      id, machine_id, reason, assigned_engineer, status, priority, 
      category, notes, created_at as raisedDate, created_at as time,
      closed_at, rejection_reason, rejection_type, sla_status, sla_deadline
    FROM tickets
    WHERE 1=1
  `;

  const params = [];

  if (status) {
    query += " AND status = ?";
    params.push(status);
  }
  if (priority) {
    query += " AND priority = ?";
    params.push(priority);
  }
  if (machine_id) {
    query += " AND machine_id = ?";
    params.push(machine_id);
  }
  if (engineer) {
    query += " AND assigned_engineer = ?";
    params.push(engineer);
  }

  query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
  params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

  db.query(query, params, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    // Calculate SLA status for each ticket
    const ticketsWithSLA = results.map(ticket => ({
      ...ticket,
      sla_status: calculateSLAStatus(ticket.raisedDate, ticket.priority, ticket.status)
    }));

    res.json(ticketsWithSLA);
  });
});

// Get tickets for a specific user (assigned engineer or raiser)
router.get("/user/:userId", verifyToken, (req, res) => {
  const query = `
    SELECT 
      id, machine_id, reason, assigned_engineer, status, priority, 
      category, notes, created_at as raisedDate, created_at as time,
      closed_at, rejection_reason, rejection_type, sla_status, sla_deadline
    FROM tickets
    WHERE assigned_engineer = ? OR raised_by = ?
    ORDER BY created_at DESC
  `;

  db.query(query, [req.params.userId, req.params.userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const ticketsWithSLA = results.map(ticket => ({
      ...ticket,
      sla_status: calculateSLAStatus(ticket.raisedDate, ticket.priority, ticket.status)
    }));

    res.json(ticketsWithSLA);
  });
});

// Get ticket by ID
router.get("/:id", verifyToken, (req, res) => {
  const query = `
    SELECT 
      id, machine_id, reason, assigned_engineer, status, priority, 
      category, notes, created_at as raisedDate, created_at as time,
      closed_at, rejection_reason, rejection_type, sla_status, sla_deadline,
      raised_by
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

    const ticket = results[0];
    ticket.sla_status = calculateSLAStatus(ticket.raisedDate, ticket.priority, ticket.status);

    res.json(ticket);
  });
});

// Create ticket (Operator, Manager, Admin) - with fair queue assignment
router.post("/", verifyToken, authorizeRole(["Operator", "Production Manager", "Admin"]), async (req, res) => {
  const { machine_id, reason, category, priority, notes } = req.body;

  if (!machine_id || !reason) {
    return res.status(400).json({ error: "machine_id and reason required" });
  }

  try {
    // Get engineer with lowest workload for automatic assignment
    const engineer = await getEngineerWithLowestWorkload(db);

    const slaDeadline = calculateSLADeadline(priority || "Medium");

    const query = `
      INSERT INTO tickets (machine_id, reason, category, priority, status, raised_by, notes, sla_deadline, sla_status)
      VALUES (?, ?, ?, ?, 'Pending', ?, ?, ?, 'NORMAL')
    `;

    db.query(
      query,
      [
        machine_id,
        reason,
        category || "Maintenance",
        priority || "Medium",
        req.user.id,
        notes || "",
        slaDeadline
      ],
      (err, result) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        const ticketId = result.insertId;

        // Assign to engineer with lowest workload
        if (engineer) {
          const assignQuery = "UPDATE tickets SET assigned_engineer = ? WHERE id = ?";
          db.query(assignQuery, [engineer.id, ticketId], (err) => {
            if (err) {
              console.error("Error assigning ticket:", err);
            } else {
              // Create notification for assigned engineer
              createNotification(
                db,
                engineer.id,
                `New ticket ${ticketId} assigned: ${reason}`,
                "assignment",
                ticketId
              );

              // Create audit log
              createAuditLog(
                db,
                req.user.id,
                req.user.name,
                req.user.role,
                "Created and assigned ticket",
                "Tickets",
                `Ticket ${ticketId} assigned to ${engineer.name}`,
                ticketId
              );
            }
          });
        }

        res.status(201).json({
          message: "Ticket created successfully",
          ticketId,
          assigned_to: engineer ? engineer.name : "Unassigned"
        });
      }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Engineer accepts ticket (changes to In Progress)
router.put("/:id/accept", verifyToken, authorizeRole(["Maintenance Engineer"]), (req, res) => {
  const query = `
    UPDATE tickets SET status = 'In Progress' WHERE id = ? AND assigned_engineer = ?
  `;

  db.query(query, [req.params.id, req.user.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(403).json({ error: "Ticket not assigned to you or already processed" });
    }

    // Create audit log
    createAuditLog(db, req.user.id, req.user.name, req.user.role, "Accepted ticket", "Tickets", "", req.params.id);

    // Notify ticket raiser
    db.query("SELECT raised_by FROM tickets WHERE id = ?", [req.params.id], (err, results) => {
      if (results && results.length > 0) {
        createNotification(
          db,
          results[0].raised_by,
          `Ticket ${req.params.id} accepted by ${req.user.name}`,
          "update",
          req.params.id
        );
      }
    });

    res.json({ message: "Ticket accepted successfully" });
  });
});

// Engineer rejects ticket (returns to Open status)
router.put("/:id/reject", verifyToken, authorizeRole(["Maintenance Engineer"]), (req, res) => {
  const { reason } = req.body;

  if (!reason) {
    return res.status(400).json({ error: "reason required" });
  }

  const query = `
    UPDATE tickets 
    SET status = 'Open', 
        assigned_engineer = NULL,
        rejection_reason = ?,
        rejection_by = ?,
        rejection_type = 'engineer'
    WHERE id = ? AND assigned_engineer = ?
  `;

  db.query(query, [reason, req.user.id, req.params.id, req.user.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(403).json({ error: "Ticket not assigned to you" });
    }

    // Create audit log for rejection
    createAuditLog(
      db,
      req.user.id,
      req.user.name,
      req.user.role,
      "Rejected ticket (Engineer)",
      "Tickets",
      `Reason: ${reason}`,
      req.params.id
    );

    // Notify manager/admin
    const notifyQuery = `
      SELECT DISTINCT id FROM users WHERE role IN ('Production Manager', 'Admin') LIMIT 3
    `;
    db.query(notifyQuery, (err, managers) => {
      if (managers) {
        managers.forEach(manager => {
          createNotification(
            db,
            manager.id,
            `Ticket ${req.params.id} rejected by ${req.user.name}. Reason: ${reason}`,
            "rejection",
            req.params.id
          );
        });
      }
    });

    res.json({ message: "Ticket rejected and returned to Open status" });
  });
});

// Engineer resolves ticket
router.put("/:id/resolve", verifyToken, authorizeRole(["Maintenance Engineer"]), (req, res) => {
  const { notes } = req.body;

  const query = `
    UPDATE tickets 
    SET status = 'Resolved', notes = ?
    WHERE id = ? AND assigned_engineer = ?
  `;

  db.query(query, [notes || "", req.params.id, req.user.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(403).json({ error: "Ticket not assigned to you" });
    }

    // Create audit log
    createAuditLog(
      db,
      req.user.id,
      req.user.name,
      req.user.role,
      "Resolved ticket",
      "Tickets",
      notes || "",
      req.params.id
    );

    // Notify ticket raiser
    db.query("SELECT raised_by FROM tickets WHERE id = ?", [req.params.id], (err, results) => {
      if (results && results.length > 0) {
        createNotification(
          db,
          results[0].raised_by,
          `Ticket ${req.params.id} resolved by ${req.user.name}`,
          "resolved",
          req.params.id
        );
      }
    });

    res.json({ message: "Ticket resolved successfully" });
  });
});

// Operator rejects ticket (sets Rejected status)
router.put("/:id/operator-reject", verifyToken, authorizeRole(["Operator"]), (req, res) => {
  const { reason } = req.body;

  if (!reason) {
    return res.status(400).json({ error: "reason required" });
  }

  const query = `
    UPDATE tickets 
    SET status = 'Rejected',
        rejection_reason = ?,
        rejection_by = ?,
        rejection_type = 'operator'
    WHERE id = ?
  `;

  db.query(query, [reason, req.user.id, req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    // Create audit log
    createAuditLog(
      db,
      req.user.id,
      req.user.name,
      req.user.role,
      "Operator rejected ticket",
      "Tickets",
      `Reason: ${reason}`,
      req.params.id
    );

    // Notify assigned engineer
    db.query("SELECT assigned_engineer FROM tickets WHERE id = ?", [req.params.id], (err, results) => {
      if (results && results.length > 0 && results[0].assigned_engineer) {
        createNotification(
          db,
          results[0].assigned_engineer,
          `Ticket ${req.params.id} rejected by operator. Reason: ${reason}`,
          "operator_rejection",
          req.params.id
        );
      }
    });

    res.json({ message: "Ticket rejected by operator" });
  });
});

// Manager reassigns ticket (only for rejected tickets)
router.put("/:id/reassign", verifyToken, authorizeRole(["Production Manager", "Admin"]), (req, res) => {
  const { new_engineer_id, reason } = req.body;

  if (!new_engineer_id || !reason) {
    return res.status(400).json({ error: "new_engineer_id and reason required" });
  }

  // First verify ticket is rejected
  const verifyQuery = "SELECT assigned_engineer FROM tickets WHERE id = ? AND rejection_type = 'operator'";

  db.query(verifyQuery, [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(403).json({ error: "Can only reassign operator-rejected tickets" });
    }

    const oldEngineer = results[0].assigned_engineer;

    // Reassign to new engineer
    const updateQuery = `
      UPDATE tickets 
      SET assigned_engineer = ?, status = 'Pending', rejection_reason = NULL, rejection_by = NULL, rejection_type = NULL
      WHERE id = ?
    `;

    db.query(updateQuery, [new_engineer_id, req.params.id], (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Create audit log
      createAuditLog(
        db,
        req.user.id,
        req.user.name,
        req.user.role,
        "Reassigned ticket",
        "Tickets",
        `From: ${oldEngineer || 'Unassigned'} To: ${new_engineer_id}. Reason: ${reason}`,
        req.params.id
      );

      // Notify new engineer
      createNotification(
        db,
        new_engineer_id,
        `Ticket ${req.params.id} reassigned to you by ${req.user.name}`,
        "reassignment",
        req.params.id
      );

      res.json({ message: "Ticket reassigned successfully" });
    });
  });
});

// Close ticket (mark as Closed with timestamp)
router.put("/:id/close", verifyToken, authorizeRole(["Production Manager", "Admin", "Maintenance Engineer"]), (req, res) => {
  const query = `
    UPDATE tickets 
    SET status = 'Closed', closed_at = NOW()
    WHERE id = ?
  `;

  db.query(query, [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    // Create audit log
    createAuditLog(
      db,
      req.user.id,
      req.user.name,
      req.user.role,
      "Closed ticket",
      "Tickets",
      "",
      req.params.id
    );

    res.json({ message: "Ticket closed successfully" });
  });
});

// Get ticket SLA status
router.get("/:id/sla", verifyToken, (req, res) => {
  const query = `
    SELECT 
      id, priority, status, created_at, sla_deadline, sla_status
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

    const ticket = results[0];
    const slaStatus = calculateSLAStatus(ticket.created_at, ticket.priority, ticket.status);

    res.json({
      ticket_id: ticket.id,
      priority: ticket.priority,
      status: ticket.status,
      created_at: ticket.created_at,
      sla_deadline: ticket.sla_deadline,
      sla_status: slaStatus,
      warning: slaStatus === "AT_RISK" || slaStatus === "CRITICAL" || slaStatus === "OVERDUE"
    });
  });
});

// Delete ticket (Admin only)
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
