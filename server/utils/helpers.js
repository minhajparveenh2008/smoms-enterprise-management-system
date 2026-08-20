// Utility functions for SMOMS backend

// Calculate SLA deadline based on priority
function calculateSLADeadline(priority = "Medium") {
  const slaHours = {
    "High": 4,
    "Medium": 8,
    "Low": 24
  };

  const hours = slaHours[priority] || 8;
  const deadline = new Date();
  deadline.setHours(deadline.getHours() + hours);
  return deadline;
}

// Calculate SLA status based on ticket creation time and priority
function calculateSLAStatus(createdAt, priority = "Medium", status = "Pending") {
  // Closed/Resolved tickets don't have SLA status
  if (status === "Closed" || status === "Resolved") {
    return "COMPLETED";
  }

  const slaHours = {
    "High": 4,
    "Medium": 8,
    "Low": 24
  };

  const hours = slaHours[priority] || 8;
  const ticketTime = new Date(createdAt);
  const slaDeadline = new Date(ticketTime.getTime() + hours * 60 * 60 * 1000);
  const now = new Date();

  const hoursRemaining = (slaDeadline - now) / (1000 * 60 * 60);

  if (hoursRemaining < 0) {
    return "OVERDUE";
  } else if (hoursRemaining < 1) {
    return "CRITICAL";
  } else if (hoursRemaining < 2) {
    return "AT_RISK";
  } else {
    return "NORMAL";
  }
}

// Get engineer with lowest active workload (fair queue)
async function getEngineerWithLowestWorkload(db) {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT 
        u.id,
        u.name,
        u.email,
        COUNT(t.id) as active_tickets
      FROM users u
      LEFT JOIN tickets t ON u.id = t.assigned_engineer 
        AND t.status IN ('Pending', 'In Progress', 'In Review')
      WHERE u.role = 'Maintenance Engineer'
      GROUP BY u.id
      ORDER BY active_tickets ASC
      LIMIT 1
    `;

    db.query(query, (err, results) => {
      if (err) {
        reject(err);
      } else {
        resolve(results.length > 0 ? results[0] : null);
      }
    });
  });
}

// Create audit log entry
function createAuditLog(db, userId, userName, role, action, module, description = "", relatedTicketId = null) {
  const query = `
    INSERT INTO audit_logs (user_id, user_name, role, action, module, description, related_ticket_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  db.query(query, [userId, userName, role, action, module, description, relatedTicketId], (err) => {
    if (err) {
      console.error("Error creating audit log:", err);
    }
  });
}

// Create notification for user
function createNotification(db, userId, message, type = "info", relatedTicketId = null) {
  const query = `
    INSERT INTO notifications (user_id, message, type, related_ticket_id, is_read, created_at)
    VALUES (?, ?, ?, ?, false, NOW())
  `;

  db.query(query, [userId, message, type, relatedTicketId], (err) => {
    if (err) {
      console.error("Error creating notification:", err);
    }
  });
}

module.exports = {
  calculateSLADeadline,
  calculateSLAStatus,
  getEngineerWithLowestWorkload,
  createAuditLog,
  createNotification
};
