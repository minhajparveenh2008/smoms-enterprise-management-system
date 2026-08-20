import type { AuditLog } from '../data/mockData';

interface AuditLogsPageProps {
  logs: AuditLog[];
}

export function AuditLogsPage({ logs }: AuditLogsPageProps) {
  return (
    <div className="card">
      <div className="page-header">
        <h2>System Audit Logs</h2>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>User</th>
              <th>Role</th>
              <th>Action</th>
              <th>Module</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, index) => (
              <tr key={`${log.date}-${index}`}>
                <td>{log.date}</td>
                <td>{log.time}</td>
                <td>{log.user}</td>
                <td>{log.role}</td>
                <td>{log.action}</td>
                <td>{log.module}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
