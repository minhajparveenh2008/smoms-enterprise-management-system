import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Machine, Role, Ticket } from '../data/mockData';

interface RaiseTicketPageProps {
  tickets: Ticket[];
  setTickets: Dispatch<SetStateAction<Ticket[]>>;
  machines?: Machine[];
  updateMachineStatus?: (machineName: string, status: string) => void;
  addNotification?: (role: Role, text: string) => void;
}

export function RaiseTicketPage({ tickets, setTickets, machines: machineList, updateMachineStatus, addNotification }: RaiseTicketPageProps) {
  const machineOptions = machineList && machineList.length > 0 ? machineList : [
    { id: 'MCH-101', name: 'CNC Milling Machine', type: 'CNC Milling Machine' },
    { id: 'MCH-102', name: 'Hydraulic Press', type: 'Hydraulic Press' }
  ];
  const [machine, setMachine] = useState(machineOptions[0]?.type || 'CNC Milling Machine');
  const [reason, setReason] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const existingNumbers = tickets.map(t => {
      const match = t.id.match(/\d+/);
      return match ? parseInt(match[0], 10) : 0;
    });
    const maxNum = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0;
    const autoTicketId = `TKT-${String(maxNum + 1).padStart(3, '0')}`;

    const newTicket: Ticket = {
      id: autoTicketId,
      raisedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      closedAt: 'N/A',
      machine,
      reason,
      issue: reason,
      assignedEngineer: 'Not Assigned',
      status: 'Pending',
      priority: 'Medium',
      notes: 'New ticket created.',
      category: 'Maintenance'
    };

    setTickets([newTicket, ...tickets]);

    if (updateMachineStatus) {
      updateMachineStatus(machine, 'At Risk');
    }

    if (addNotification) {
      addNotification('Production Manager', `New ticket ${autoTicketId} raised for ${machine}`);
    }

    setReason('');
    setSuccessMessage(`Ticket ${autoTicketId} raised successfully automatically.`);
  };

  return (
    <div className="card">
      <div className="page-header">
        <h2>Raise Ticket</h2>
      </div>
      {successMessage && (
        <div className="badge badge-success" style={{ marginBottom: 12, display: 'inline-flex' }}>{successMessage}</div>
      )}
      <form className="form-grid" onSubmit={handleSubmit}>
        <label>
          Machine Name
          <select value={machine} onChange={e => setMachine(e.target.value)}>
            {machineOptions.map(item => (
              <option key={item.id} value={item.type}>{item.type}</option>
            ))}
          </select>
        </label>
        <label>
          Issue / Reason
          <textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="Describe the issue" required />
        </label>
        <label>
          Photo Upload
          <input type="file" />
        </label>
        <button className="primary" type="submit">Raise Ticket</button>
      </form>
    </div>
  );
}
