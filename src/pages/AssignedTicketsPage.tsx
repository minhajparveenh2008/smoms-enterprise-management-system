import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatusBadge } from '../components/StatusBadge';
import type { Role, Ticket } from '../data/mockData';

interface AssignedTicketsPageProps {
  tickets: Ticket[];
  setTickets: Dispatch<SetStateAction<Ticket[]>>;
  engineerName: string;
  addNotification?: (role: Role, text: string) => void;
}

export function AssignedTicketsPage({ tickets, setTickets, engineerName, addNotification }: AssignedTicketsPageProps) {
  // Display all tickets assigned to this engineer (including Pending, In Progress, and Rejected)
  const allAssigned = tickets.filter(ticket => ticket.assignedEngineer === engineerName);
  // Accept/Reject action applies to pending tickets
  const pendingAssigned = tickets.filter(ticket => ticket.assignedEngineer === engineerName && ticket.status === 'Pending');

  const [selectedTicketId, setSelectedTicketId] = useState(pendingAssigned[0]?.id ?? '');
  const [decisionReason, setDecisionReason] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleDecision = (decision: 'Accept' | 'Reject') => {
    if (!selectedTicketId) return;
    const newStatus = decision === 'Accept' ? 'In Progress' : 'Rejected';
    setTickets(prev => prev.map(ticket => ticket.id === selectedTicketId ? { ...ticket, status: newStatus, notes: decisionReason || 'No reason provided.' } : ticket));
    
    if (decision === 'Reject' && addNotification) {
      addNotification('Production Manager', `Ticket ${selectedTicketId} rejected by engineer ${engineerName}. Reason: ${decisionReason || 'No reason provided.'}`);
    }

    setSuccessMessage(`Ticket ${selectedTicketId} ${decision === 'Accept' ? 'accepted' : 'rejected'} successfully.`);
    setDecisionReason('');
  };

  return (
    <div className="card">
      <div className="page-header">
        <h2>Assigned Tickets Overview</h2>
      </div>
      {successMessage && (
        <div className="badge badge-success" style={{ display: 'inline-flex', marginBottom: 12 }}>{successMessage}</div>
      )}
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
            {allAssigned.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>No assigned tickets available.</td>
              </tr>
            ) : (
              allAssigned.map(ticket => {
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
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="page-header">
          <h2>Accept or Reject Pending Ticket</h2>
        </div>
        <div className="form-grid">
          <label>
            Select Pending Ticket
            <select value={selectedTicketId} onChange={e => setSelectedTicketId(e.target.value)}>
              {pendingAssigned.length === 0 ? (
                <option value="">No pending tickets available to accept/reject</option>
              ) : (
                pendingAssigned.map(ticket => (
                  <option key={ticket.id} value={ticket.id}>{ticket.id} - {ticket.machine}</option>
                ))
              )}
            </select>
          </label>
          <label>
            Reason
            <textarea value={decisionReason} onChange={e => setDecisionReason(e.target.value)} placeholder="Enter your reason" required />
          </label>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="primary" type="button" onClick={() => handleDecision('Accept')} disabled={!selectedTicketId || pendingAssigned.length === 0}>Accept Ticket</button>
            <button className="secondary" type="button" onClick={() => handleDecision('Reject')} disabled={!selectedTicketId || pendingAssigned.length === 0}>Reject Ticket</button>
          </div>
        </div>
      </div>
    </div>
  );
}
