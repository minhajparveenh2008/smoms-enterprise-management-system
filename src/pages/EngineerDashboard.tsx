import { KpiCard } from '../components/KpiCard';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatusBadge } from '../components/StatusBadge';
import type { Machine, Ticket } from '../data/mockData';

interface EngineerDashboardProps {
  tickets: Ticket[];
  machines: Machine[];
  engineerName?: string;
}

export function EngineerDashboard({ tickets, engineerName }: EngineerDashboardProps) {
  const currentEngineer = engineerName || 'Arjun Kumar';
  const assigned = tickets.filter(ticket => ticket.assignedEngineer === currentEngineer);
  return (
    <>
      <div className="page-header">
        <h2>Engineer Dashboard</h2>
      </div>
      <div className="grid kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <KpiCard label="Assigned Tickets" value={assigned.length} />
        <KpiCard label="Active Repairs" value={assigned.filter(ticket => ticket.status === 'In Progress').length} />
        <KpiCard label="Resolved Tickets" value={assigned.filter(ticket => ticket.status === 'Resolved' || ticket.status === 'Closed').length} />
      </div>

      <div className="card">
        <div className="page-header">
          <h2>Current Maintenance Work</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Ticket Raised Date</th>
                <th>Ticket Raised Time</th>
                <th>Ticket Closed Date</th>
                <th>Ticket Closed Time</th>
                <th>Machine</th>
                <th>Issue</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {assigned.map(ticket => {
                const closedParts = (ticket.closedAt && ticket.closedAt !== 'N/A') ? ticket.closedAt.split(' ') : ['N/A', 'N/A'];
                const closedDate = closedParts.length >= 3 ? `${closedParts[0]} ${closedParts[1]} ${closedParts[2]}` : 'N/A';
                const closedTime = closedParts.length >= 5 ? `${closedParts[3]} ${closedParts[4]}` : (closedParts.length === 2 ? closedParts[1] : 'N/A');
                return (
                  <tr key={ticket.id}>
                    <td>{ticket.id}</td>
                    <td>{ticket.raisedDate}</td>
                    <td>{ticket.time}</td>
                    <td>{closedDate}</td>
                    <td>{closedTime}</td>
                    <td>{ticket.machine}</td>
                    <td>{ticket.issue}</td>
                    <td><PriorityBadge priority={ticket.priority} /></td>
                    <td><StatusBadge status={ticket.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
