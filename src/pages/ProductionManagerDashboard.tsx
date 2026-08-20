import { useState } from 'react';
import { KpiCard } from '../components/KpiCard';
import { StatusBadge } from '../components/StatusBadge';
import type { Machine, Ticket } from '../data/mockData';

interface ProductionManagerDashboardProps {
  tickets: Ticket[];
  machines: Machine[];
}

export function ProductionManagerDashboard({ tickets, machines }: ProductionManagerDashboardProps) {
  const [filterTab, setFilterTab] = useState<'All' | 'Open' | 'Closed'>('All');

  const openTickets = tickets.filter(ticket => ticket.status !== 'Resolved' && ticket.status !== 'Closed');
  const closedTickets = tickets.filter(ticket => ticket.status === 'Resolved' || ticket.status === 'Closed');
  const activeRepairs = tickets.filter(ticket => ticket.status === 'In Progress');

  const displayedTickets = filterTab === 'Open' ? openTickets : filterTab === 'Closed' ? closedTickets : tickets;

  return (
    <>
      <div className="page-header">
        <h2>Production Manager Dashboard</h2>
      </div>
      <div className="grid kpi-grid">
        <KpiCard label="Total Machines" value={machines.length} />
        <KpiCard label="Open Tickets" value={openTickets.length} />
        <KpiCard label="Active Repairs" value={activeRepairs.length} />
        <KpiCard label="Tickets Closed" value={closedTickets.length} />
      </div>

      <div className="card">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <h2>{filterTab === 'All' ? 'All Maintenance Tickets' : filterTab === 'Open' ? 'Open Maintenance Tickets' : 'Closed Maintenance Tickets'}</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={filterTab === 'All' ? 'primary' : 'secondary'}
              onClick={() => setFilterTab('All')}
              style={{ padding: '6px 14px' }}
            >
              All ({tickets.length})
            </button>
            <button
              className={filterTab === 'Open' ? 'primary' : 'secondary'}
              onClick={() => setFilterTab('Open')}
              style={{ padding: '6px 14px' }}
            >
              Open ({openTickets.length})
            </button>
            <button
              className={filterTab === 'Closed' ? 'primary' : 'secondary'}
              onClick={() => setFilterTab('Closed')}
              style={{ padding: '6px 14px' }}
            >
              Closed ({closedTickets.length})
            </button>
          </div>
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
                <th>Issue / Reason</th>
                <th>Status</th>
                <th>Assigned Engineer</th>
              </tr>
            </thead>
            <tbody>
              {displayedTickets.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>No tickets match the selected filter.</td>
                </tr>
              ) : (
                displayedTickets.map(ticket => {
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
                      <td>{ticket.assignedEngineer}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
