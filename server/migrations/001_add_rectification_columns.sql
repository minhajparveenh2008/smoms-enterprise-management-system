-- SMOMS Database Schema Updates
-- Run these ALTER TABLE statements to add required columns for rectification

-- 1. Add ticket columns for closed dates, rejection tracking, and SLA
ALTER TABLE tickets ADD COLUMN closed_at DATETIME NULL AFTER status;
ALTER TABLE tickets ADD COLUMN rejection_reason TEXT NULL AFTER closed_at;
ALTER TABLE tickets ADD COLUMN rejection_by INT NULL AFTER rejection_reason;
ALTER TABLE tickets ADD COLUMN rejection_type VARCHAR(20) NULL COMMENT 'engineer or operator' AFTER rejection_by;
ALTER TABLE tickets ADD COLUMN sla_deadline DATETIME NULL AFTER rejection_type;
ALTER TABLE tickets ADD COLUMN sla_status VARCHAR(20) DEFAULT 'NORMAL' AFTER sla_deadline;

-- 2. Add ticket index for better query performance
ALTER TABLE tickets ADD INDEX idx_status (status);
ALTER TABLE tickets ADD INDEX idx_assigned_engineer (assigned_engineer);
ALTER TABLE tickets ADD INDEX idx_created_at (created_at);
ALTER TABLE tickets ADD INDEX idx_priority (priority);

-- 3. Ensure notifications table has required columns
ALTER TABLE notifications ADD COLUMN related_ticket_id INT NULL AFTER type;
ALTER TABLE notifications ADD INDEX idx_user_id (user_id);
ALTER TABLE notifications ADD INDEX idx_is_read (is_read);
ALTER TABLE notifications ADD INDEX idx_created_at (created_at);

-- 4. Enhance audit logs with ticket tracking
ALTER TABLE audit_logs ADD COLUMN related_ticket_id INT NULL AFTER module;
ALTER TABLE audit_logs ADD INDEX idx_user_id (user_id);
ALTER TABLE audit_logs ADD INDEX idx_action (action);
ALTER TABLE audit_logs ADD INDEX idx_created_at (created_at);

-- 5. Ensure machines table has proper indexing
ALTER TABLE machines ADD INDEX idx_status (status);
ALTER TABLE machines ADD INDEX idx_type (type);

-- 6. Add SLA defaults for production environment
-- Default SLA times (in hours) by priority
-- High: 4 hours, Medium: 8 hours, Low: 24 hours
-- These are calculated in the backend when creating tickets

-- Optional: Create a separate SLA configuration table for future flexibility
-- CREATE TABLE IF NOT EXISTS sla_config (
--   id INT PRIMARY KEY AUTO_INCREMENT,
--   priority VARCHAR(20) NOT NULL UNIQUE,
--   sla_hours INT NOT NULL,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- INSERT INTO sla_config (priority, sla_hours) VALUES 
-- ('High', 4),
-- ('Medium', 8),
-- ('Low', 24);
