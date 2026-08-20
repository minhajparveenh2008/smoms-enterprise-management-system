import { useState } from 'react';
import type { Dispatch, SetStateAction, FormEvent } from 'react';
import type { Role, Ticket } from '../data/mockData';

interface UpdateTicketPageProps {
  tickets: Ticket[];
  setTickets: Dispatch<SetStateAction<Ticket[]>>;
  engineerName: string;
  updateMachineStatus?: (machineName: string, status: string) => void;
  addNotification?: (role: Role, text: string) => void;
}

export function UpdateTicketPage({ tickets, setTickets, engineerName, updateMachineStatus, addNotification }: UpdateTicketPageProps) {
  // Only tickets accepted by the engineer (status === 'In Progress') appear in the update dropdown
  const acceptedTickets = tickets.filter(ticket => ticket.assignedEngineer === engineerName && ticket.status === 'In Progress');
  const [selectedTicketId, setSelectedTicketId] = useState(acceptedTickets[0]?.id ?? '');
  const [status, setStatus] = useState('In Progress');
  const [notes, setNotes] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const selectedTicket = tickets.find(ticket => ticket.id === selectedTicketId) ?? acceptedTickets[0];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedTicketId || !selectedTicket) return;

    const isFinished = status === 'Resolved' || status === 'Closed';
    const currentClosedAt = isFinished
      ? `${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
      : (selectedTicket.closedAt || 'N/A');

    setTickets(prev => prev.map(ticket => ticket.id === selectedTicketId ? {
      ...ticket,
      status,
      notes: notes || ticket.notes,
      closedAt: currentClosedAt
    } : ticket));

    if (isFinished) {
      if (updateMachineStatus) {
        updateMachineStatus(selectedTicket.machine, 'Running');
      }
      if (addNotification) {
        addNotification('Operator', `Work completed for ticket ${selectedTicketId} on ${selectedTicket.machine} by engineer ${engineerName}`);
      }
    }

    setSuccessMessage(`Ticket ${selectedTicketId} updated to ${status} successfully.`);
    setNotes('');
  };

  return (
    <div className="card">
      <div className="page-header">
        <h2>Update Ticket</h2>
      </div>
      {successMessage && (
        <div className="badge badge-success" style={{ display: 'inline-flex', marginBottom: 12 }}>{successMessage}</div>
      )}
      <form className="form-grid" onSubmit={handleSubmit}>
        <label>
          Select Accepted Ticket (In Progress)
          <select value={selectedTicketId} onChange={e => setSelectedTicketId(e.target.value)}>
            {acceptedTickets.length === 0 ? (
              <option value="">No accepted tickets in progress</option>
            ) : (
              acceptedTickets.map(ticket => (
                <option key={ticket.id} value={ticket.id}>{ticket.id} - {ticket.machine} ({ticket.reason})</option>
              ))
            )}
          </select>
        </label>
        <label>
          Update Status
          <select value={status} onChange={e => setStatus(e.target.value)}>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </label>
        <label>
          Repair Notes
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Enter repair notes manually" required />
        </label>
        <label>
          Photo Upload
          <input type="file" />
        </label>
        <button className="primary" type="submit" disabled={!selectedTicketId || acceptedTickets.length === 0}>Update Ticket</button>
      </form>

      {selectedTicket && (
        <div className="card" style={{ marginTop: 18 }}>
          <h3 style={{ marginTop: 0 }}>Selected Ticket</h3>
          <p><strong>ID:</strong> {selectedTicket.id}</p>
          <p><strong>Machine:</strong> {selectedTicket.machine}</p>
          <p><strong>Reason:</strong> {selectedTicket.reason}</p>
          <p><strong>Current Status:</strong> {selectedTicket.status}</p>
        </div>
      )}
    </div>
  );
}
