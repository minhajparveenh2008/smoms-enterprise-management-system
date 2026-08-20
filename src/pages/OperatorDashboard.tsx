import { KpiCard } from '../components/KpiCard';
import { StatusBadge } from '../components/StatusBadge';
import type { Machine, Ticket } from '../data/mockData';

interface OperatorDashboardProps {
  tickets: Ticket[];
  machines: Machine[];
}

export function OperatorDashboard({ tickets, machines }: OperatorDashboardProps) {
  const raisedCount = tickets.length;
  const closedCount = tickets.filter(ticket => ticket.status === 'Resolved' || ticket.status === 'Closed').length;

  return (
    <>
      <div className="page-header">
        <h2>Operator Dashboard</h2>
      </div>
      <div className="grid kpi-grid">
        <KpiCard label="Open Tickets" value={tickets.filter(ticket => ticket.status !== 'Resolved' && ticket.status !== 'Closed').length} />
        <KpiCard label="Assigned Machines" value={machines.length} />
        <KpiCard label="Tickets Raised" value={raisedCount} />
        <KpiCard label="Tickets Closed" value={closedCount} />
      </div>

      <div className="card">
        <div className="page-header">
          <h2>Machine Information</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Machine ID</th>
                <th>Machine Name</th>
                <th>Temperature</th>
                <th>Vibration</th>
                <th>Runtime</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {machines.map(machine => (
                <tr key={machine.id}>
                  <td>{machine.id}</td>
                  <td>{machine.type}</td>
                  <td>{machine.temperature}°C</td>
                  <td>{machine.vibration} mm/s</td>
                  <td>{machine.runtime} hrs</td>
                  <td><StatusBadge status={machine.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="page-header">
          <h2>Recent Tickets Summary</h2>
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
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(ticket => {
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
                    <td>{ticket.reason}</td>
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
