import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { KpiCard } from '../components/KpiCard';
import type { Role, Ticket } from '../data/mockData';

interface ProductionTicketsPageProps {
  tickets: Ticket[];
  setTickets: Dispatch<SetStateAction<Ticket[]>>;
  addNotification?: (role: Role, text: string) => void;
}

export function ProductionTicketsPage({ tickets, setTickets, addNotification }: ProductionTicketsPageProps) {
  // Eligible tickets are those pending assignment or rejected tickets needing reassignment
  const eligibleTickets = tickets.filter(ticket => 
    (ticket.status === 'Pending' || ticket.status === 'Rejected') && 
    (ticket.assignedEngineer === 'Not Assigned' || !ticket.assignedEngineer || ticket.status === 'Rejected')
  );
  const [selectedTicketId, setSelectedTicketId] = useState(eligibleTickets[0]?.id ?? tickets[0]?.id ?? '');
  const [engineer, setEngineer] = useState('Arjun Kumar');

  const selectedTicket = tickets.find(ticket => ticket.id === selectedTicketId) ?? tickets[0];

  const handleAssign = () => {
    if (!selectedTicketId) return;
    setTickets(prev => prev.map(ticket => ticket.id === selectedTicketId ? { ...ticket, assignedEngineer: engineer, status: 'Pending' } : ticket));
    
    if (addNotification && engineer !== 'Not Assigned') {
      addNotification('Maintenance Engineer', `Ticket ${selectedTicketId} assigned to you`);
    }
  };

  const totalTickets = tickets.length;
  const unassignedCount = tickets.filter(t => (t.status === 'Pending' || t.status === 'Rejected') && (t.assignedEngineer === 'Not Assigned' || !t.assignedEngineer || t.status === 'Rejected')).length;
  const activeRepairs = tickets.filter(t => t.status === 'In Progress').length;
  const closedCount = tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length;

  return (
    <>
      <div className="page-header">
        <h2>Production Manager Tickets</h2>
      </div>
      <div className="grid kpi-grid" style={{ marginBottom: 20 }}>
        <KpiCard label="Total Tickets" value={totalTickets} />
        <KpiCard label="Pending Assignment" value={unassignedCount} />
        <KpiCard label="In Progress" value={activeRepairs} />
        <KpiCard label="Tickets Closed" value={closedCount} />
      </div>

      <div className="card">
        <div className="page-header">
          <h2>All Maintenance Tickets</h2>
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
                <th>Status</th>
                <th>Assigned Engineer</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(ticket => {
                const closedParts = (ticket.closedAt && ticket.closedAt !== 'N/A') ? ticket.closedAt.split(' ') : ['N/A', 'N/A'];
                const closedDate = closedParts.length >= 3 ? `${closedParts[0]} ${closedParts[1]} ${closedParts[2]}` : 'N/A';
                const closedTime = closedParts.length >= 5 ? `${closedParts[3]} ${closedParts[4]}` : (closedParts.length === 2 ? closedParts[1] : 'N/A');
                return (
                  <tr key={ticket.id} onClick={() => setSelectedTicketId(ticket.id)} style={{ cursor: 'pointer' }}>
                    <td>{ticket.id}</td>
                    <td>{ticket.raisedDate}</td>
                    <td>{ticket.time}</td>
                    <td>{closedDate}</td>
                    <td>{closedTime}</td>
                    <td>{ticket.machine}</td>
                    <td>{ticket.reason}</td>
                    <td><StatusBadge status={ticket.status} /></td>
                    <td>{ticket.assignedEngineer}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="page-header">
          <h2>Assign / Reassign Ticket</h2>
        </div>
        <div className="form-grid">
          <label>
            Select Ticket (Unassigned or Rejected)
            <select value={selectedTicketId} onChange={e => setSelectedTicketId(e.target.value)}>
              {eligibleTickets.length === 0 ? (
                <option value="">No unassigned or rejected tickets eligible</option>
              ) : (
                eligibleTickets.map(ticket => (
                  <option key={ticket.id} value={ticket.id}>
                    {ticket.id} - {ticket.machine} ({ticket.status === 'Rejected' ? 'Rejected - Reassign' : ticket.reason})
                  </option>
                ))
              )}
            </select>
          </label>
          <label>
            Assign Engineer
            <select value={engineer} onChange={e => setEngineer(e.target.value)}>
              <option>Arjun Kumar</option>
              <option>Not Assigned</option>
            </select>
          </label>
          <button className="primary" onClick={handleAssign} disabled={!selectedTicketId || eligibleTickets.length === 0}>
            Assign Engineer
          </button>
        </div>
        {selectedTicket && (
          <div className="card" style={{ marginTop: 18 }}>
            <h3 style={{ marginTop: 0, color: '#0f172a' }}>Selected Ticket Details</h3>
            <p><strong>ID:</strong> {selectedTicket.id}</p>
            <p><strong>Machine:</strong> {selectedTicket.machine}</p>
            <p><strong>Issue:</strong> {selectedTicket.reason}</p>
            <p><strong>Status:</strong> {selectedTicket.status}</p>
            <p><strong>Assigned Engineer:</strong> {selectedTicket.assignedEngineer}</p>
          </div>
        )}
      </div>
    </>
  );
}
