import { KpiCard } from '../components/KpiCard';
import { machines, type Ticket, type UserRecord } from '../data/mockData';

const machineDepartments = [
  { machine: 'CNC Milling Machine', department: 'Mechanical Maintenance' },
  { machine: 'Hydraulic Press', department: 'Electrical Maintenance' }
];

interface AdminDashboardProps {
  tickets: Ticket[];
  users: UserRecord[];
}

export function AdminDashboard({ tickets, users }: AdminDashboardProps) {
  return (
    <>
      <div className="page-header">
        <h2>Admin Dashboard</h2>
      </div>
      <div className="grid kpi-grid">
        <KpiCard label="Total Users" value={users.length} />
        <KpiCard label="Active Users" value={users.length} />
        <KpiCard label="Open Tickets" value={tickets.filter(ticket => ticket.status !== 'Resolved' && ticket.status !== 'Closed').length} />
        <KpiCard label="Number of Machines" value={machines.length} />
      </div>

      <div className="card">
        <div className="page-header">
          <h2>Machine & Department Management</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Machine Name</th>
                <th>Department</th>
              </tr>
            </thead>
            <tbody>
              {machineDepartments.map(item => (
                <tr key={item.machine}>
                  <td>{item.machine}</td>
                  <td>{item.department}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
