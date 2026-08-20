export type Role = 'Operator' | 'Maintenance Engineer' | 'Production Manager' | 'Admin';

export interface Machine {
  id: string;
  name: string;
  type: string;
  temperature: number;
  vibration: number;
  pressure?: number;
  runtime: number;
  status: string;
  location?: string;
  department?: string;
  ml_status?: string;
  failure_probability?: number;
}

export interface Ticket {
  id: string;
  raisedDate: string;
  time: string;
  closedAt?: string;
  machine: string;
  reason: string;
  assignedEngineer: string;
  status: string;
  priority: string;
  issue: string;
  notes?: string;
  category?: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
}

export interface AuditLog {
  date: string;
  time: string;
  user: string;
  role: string;
  action: string;
  module: string;
}

export const currentUser: UserRecord = {
  id: 'u1',
  name: 'Priya Sharma',
  email: 'priya.sharma@example.com',
  role: 'Operator',
  department: 'Operations'
};

export const machines: Machine[] = [
  {
    id: 'MCH-101',
    name: 'CNC Milling Machine',
    type: 'CNC Milling Machine',
    temperature: 72,
    vibration: 3.2,
    pressure: 1.4,
    runtime: 1240,
    status: 'Running',
    location: 'Floor A - Section 1',
    department: 'Mechanical Maintenance',
    ml_status: 'NORMAL',
    failure_probability: 0.08
  },
  {
    id: 'MCH-102',
    name: 'Hydraulic Press',
    type: 'Hydraulic Press',
    temperature: 84,
    vibration: 6.8,
    pressure: 2.8,
    runtime: 1385,
    status: 'At Risk',
    location: 'Floor B - Section 3',
    department: 'Electrical Maintenance',
    ml_status: 'WARNING',
    failure_probability: 0.65
  }
];

export const tickets: Ticket[] = [
  {
    id: 'TKT-001',
    raisedDate: '08 Aug 2026',
    time: '09:15 AM',
    closedAt: 'N/A',
    machine: 'CNC Milling Machine',
    reason: 'Excessive vibration',
    issue: 'Excessive vibration',
    assignedEngineer: 'Arjun Kumar',
    status: 'In Progress',
    priority: 'High',
    notes: 'Initial inspection completed.',
    category: 'Maintenance'
  },
  {
    id: 'TKT-005',
    raisedDate: '08 Aug 2026',
    time: '10:30 AM',
    closedAt: 'N/A',
    machine: 'Hydraulic Press',
    reason: 'Abnormal temperature',
    issue: 'Abnormal temperature',
    assignedEngineer: 'Not Assigned',
    status: 'Pending',
    priority: 'Medium',
    notes: 'Awaiting assignment.',
    category: 'Maintenance'
  },
  {
    id: 'TKT-002',
    raisedDate: '07 Aug 2026',
    time: '08:00 AM',
    closedAt: '07 Aug 2026 03:30 PM',
    machine: 'CNC Milling Machine',
    reason: 'Lubrication issue',
    issue: 'Lubrication issue',
    assignedEngineer: 'Arjun Kumar',
    status: 'Resolved',
    priority: 'Low',
    notes: 'Lubrication completed.',
    category: 'Maintenance'
  },
  {
    id: 'TKT-003',
    raisedDate: '06 Aug 2026',
    time: '04:50 PM',
    closedAt: '07 Aug 2026 09:00 AM',
    machine: 'Hydraulic Press',
    reason: 'Pressure fluctuation',
    issue: 'Pressure fluctuation',
    assignedEngineer: 'Arjun Kumar',
    status: 'Closed',
    priority: 'Medium',
    notes: 'Pressure stabilized.',
    category: 'Maintenance'
  }
];

export const users: UserRecord[] = [
  {
    id: 'u2',
    name: 'Arjun Kumar',
    email: 'arjun.kumar@example.com',
    role: 'Maintenance Engineer',
    department: 'Maintenance'
  },
  {
    id: 'u3',
    name: 'Sarah Williams',
    email: 'sarah.williams@example.com',
    role: 'Production Manager',
    department: 'Production'
  },
  {
    id: 'u4',
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    role: 'Operator',
    department: 'Operations'
  },
  {
    id: 'u5',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'Admin',
    department: 'Administration'
  }
];

export const auditLogs: AuditLog[] = [
  {
    date: '08 Aug 2026',
    time: '09:15 AM',
    user: 'Priya Sharma',
    role: 'Operator',
    action: 'Created TKT-001',
    module: 'Tickets'
  },
  {
    date: '08 Aug 2026',
    time: '09:20 AM',
    user: 'Sarah Williams',
    role: 'Production Manager',
    action: 'Assigned TKT-001 to Arjun Kumar',
    module: 'Tickets'
  },
  {
    date: '08 Aug 2026',
    time: '10:30 AM',
    user: 'Priya Sharma',
    role: 'Operator',
    action: 'Created TKT-005',
    module: 'Tickets'
  },
  {
    date: '08 Aug 2026',
    time: '11:00 AM',
    user: 'Arjun Kumar',
    role: 'Maintenance Engineer',
    action: 'Updated TKT-001 to In Progress',
    module: 'Tickets'
  }
];
