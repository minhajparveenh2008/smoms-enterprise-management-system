import { useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import type { Machine } from '../data/mockData';

interface MachineHealthPageProps {
  machines: Machine[];
}

export function MachineHealthPage({ machines }: MachineHealthPageProps) {
  const [selectedMachineId, setSelectedMachineId] = useState(machines[0]?.id ?? '');
  const selectedMachine = machines.find(m => m.id === selectedMachineId) || machines[0];

  return (
    <>
      <div className="card">
        <div className="page-header">
          <h2>Machine Health & Analytics</h2>
        </div>
        <div className="form-grid" style={{ marginBottom: 16 }}>
          <label>
            Select Machine
            <select value={selectedMachineId} onChange={e => setSelectedMachineId(e.target.value)}>
              {machines.map(machine => (
                <option key={machine.id} value={machine.id}>
                  {machine.id} - {machine.name || machine.type}
                </option>
              ))}
            </select>
          </label>
        </div>

        {selectedMachine && (
          <div className="card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0', marginTop: 12 }}>
            <h3 style={{ marginTop: 0, color: '#0f172a' }}>Machine Details & Health Status</h3>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              <div>
                <p><strong>Machine ID:</strong> {selectedMachine.id}</p>
                <p><strong>Machine Name:</strong> {selectedMachine.name || selectedMachine.type}</p>
                <p><strong>Type:</strong> {selectedMachine.type}</p>
                <p><strong>Location:</strong> {selectedMachine.location || 'Floor A - Section 1'}</p>
                <p><strong>Department:</strong> {selectedMachine.department || 'Mechanical Maintenance'}</p>
                <p><strong>Status:</strong> <StatusBadge status={selectedMachine.status} /></p>
              </div>

              <div>
                <h4 style={{ margin: '0 0 8px', color: '#0f172a' }}>Latest Sensor Readings</h4>
                <p><strong>Temperature:</strong> {selectedMachine.temperature}°C</p>
                <p><strong>Vibration:</strong> {selectedMachine.vibration} mm/s</p>
                <p><strong>Pressure:</strong> {selectedMachine.pressure ?? 1.4} bar</p>
                <p><strong>Runtime:</strong> {selectedMachine.runtime} hrs</p>

                <h4 style={{ margin: '14px 0 8px', color: '#0f172a' }}>ML Health & Prediction</h4>
                <p><strong>ML Prediction Status:</strong> <span className={`badge ${selectedMachine.ml_status === 'WARNING' || selectedMachine.status === 'At Risk' ? 'badge-warning' : 'badge-success'}`}>{selectedMachine.ml_status || 'NORMAL'}</span></p>
                <p><strong>Failure Probability:</strong> {((selectedMachine.failure_probability ?? 0.08) * 100).toFixed(1)}%</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="page-header">
          <h2>All Machines Inventory</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Machine ID</th>
                <th>Name / Type</th>
                <th>Temperature</th>
                <th>Vibration</th>
                <th>Runtime</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {machines.map(machine => (
                <tr key={machine.id} onClick={() => setSelectedMachineId(machine.id)} style={{ cursor: 'pointer' }}>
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
    </>
  );
}
