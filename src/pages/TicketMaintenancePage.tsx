import { StatusBadge } from '../components/StatusBadge';
import type { Ticket } from '../data/mockData';

interface TicketMaintenancePageProps {
  tickets: Ticket[];
}

export function TicketMaintenancePage({ tickets }: TicketMaintenancePageProps) {
  return (
    <>
      <div className="page-header">
        <h2>Ticket Maintenance</h2>
      </div>
      <div className="card">
        <div className="page-header">
          <h2>Open Tickets</h2>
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
                <th>Assigned Engineer</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tickets.filter(ticket => ticket.status !== 'Resolved' && ticket.status !== 'Closed').map(ticket => {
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
                    <td>{ticket.assignedEngineer}</td>
                    <td><StatusBadge status={ticket.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="page-header">
          <h2>Closed Tickets</h2>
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
                <th>Assigned Engineer</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tickets.filter(ticket => ticket.status === 'Resolved' || ticket.status === 'Closed').map(ticket => {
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
                    <td>{ticket.assignedEngineer}</td>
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
