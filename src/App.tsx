import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { tickets, users, machines, auditLogs, type Role, type UserRecord } from './data/mockData';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SignInPage } from './pages/SignInPage';
import { OperatorDashboard } from './pages/OperatorDashboard';
import { EngineerDashboard } from './pages/EngineerDashboard';
import { ProductionManagerDashboard } from './pages/ProductionManagerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProfilePage } from './pages/ProfilePage';
import { RaiseTicketPage } from './pages/RaiseTicketPage';
import { TicketMaintenancePage } from './pages/TicketMaintenancePage';
import { AssignedTicketsPage } from './pages/AssignedTicketsPage';
import { UpdateTicketPage } from './pages/UpdateTicketPage';
import { MachineHealthPage } from './pages/MachineHealthPage';
import { ProductionTicketsPage } from './pages/ProductionTicketsPage';
import { UsersPage } from './pages/UsersPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { ChatPage } from './pages/ChatPage';

interface ChatMessage {
  id: number;
  sender: string;
  text: string;
}

function App() {
  const [authUser, setAuthUser] = useState<UserRecord | null>(null);
  const [ticketList, setTicketList] = useState(tickets);
  const [userList, setUserList] = useState(users);
  const [machineList, setMachineList] = useState(machines);
  const [selectedRole, setSelectedRole] = useState<Role>('Operator');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [roleNotifications, setRoleNotifications] = useState<Record<string, Array<{ id: number; text: string }>>>({
    Operator: [{ id: 1, text: 'Welcome to SMOMS Operations Console' }],
    'Maintenance Engineer': [{ id: 2, text: 'Ticket TKT-001 assigned to you' }],
    'Production Manager': [{ id: 3, text: 'Hydraulic Press is reporting warning status' }],
    Admin: [{ id: 4, text: 'System running normally' }]
  });
  const location = useLocation();

  const addNotification = (role: Role, text: string) => {
    setRoleNotifications(prev => ({
      ...prev,
      [role]: [{ id: Date.now() + Math.random(), text }, ...(prev[role] || [])]
    }));
  };

  const updateMachineStatus = (machineNameOrType: string, status: string) => {
    setMachineList(prev => prev.map(m => (m.name === machineNameOrType || m.type === machineNameOrType) ? {
      ...m,
      status,
      ml_status: status === 'At Risk' ? 'WARNING' : 'NORMAL'
    } : m));
  };

  const handleSendMessage = (message: string) => {
    if (!message.trim()) return;
    const isEngineer = authUser?.role === 'Maintenance Engineer';
    const senderRole = isEngineer ? 'Engineer' : 'Operator';
    const targetRole: Role = isEngineer ? 'Operator' : 'Maintenance Engineer';
    
    const newMessage = { id: Date.now(), sender: senderRole, text: message.trim() };
    setChatMessages(prev => [...prev, newMessage]);

    // Send notification ONLY to target recipient role (Operator -> Engineer, Engineer -> Operator)
    addNotification(targetRole, `New message from ${senderRole}: ${newMessage.text}`);
  };

  const roleRoutes = useMemo(() => {
    if (!authUser) {
      return [];
    }

    switch (selectedRole) {
      case 'Operator':
        return [
          { path: '/dashboard', element: <OperatorDashboard tickets={ticketList} machines={machineList} /> },
          { path: '/raise-ticket', element: <RaiseTicketPage tickets={ticketList} setTickets={setTicketList} machines={machineList} updateMachineStatus={updateMachineStatus} addNotification={addNotification} /> },
          { path: '/ticket-maintenance', element: <TicketMaintenancePage tickets={ticketList} /> },
          { path: '/chat', element: <ChatPage chatMessages={chatMessages} onSendMessage={handleSendMessage} /> },
          { path: '/profile', element: <ProfilePage user={authUser} setAuthUser={setAuthUser} setSelectedRole={setSelectedRole} /> }
        ];
      case 'Maintenance Engineer':
        return [
          { path: '/dashboard', element: <EngineerDashboard tickets={ticketList} machines={machineList} engineerName={authUser.name} /> },
          { path: '/assigned-tickets', element: <AssignedTicketsPage tickets={ticketList} setTickets={setTicketList} engineerName={authUser.name} addNotification={addNotification} /> },
          { path: '/chat', element: <ChatPage chatMessages={chatMessages} onSendMessage={handleSendMessage} /> },
          { path: '/update-ticket', element: <UpdateTicketPage tickets={ticketList} setTickets={setTicketList} engineerName={authUser.name} updateMachineStatus={updateMachineStatus} addNotification={addNotification} /> },
          { path: '/profile', element: <ProfilePage user={authUser} setAuthUser={setAuthUser} setSelectedRole={setSelectedRole} /> }
        ];
      case 'Production Manager':
        return [
          { path: '/dashboard', element: <ProductionManagerDashboard tickets={ticketList} machines={machineList} /> },
          { path: '/machine-health', element: <MachineHealthPage machines={machineList} /> },
          { path: '/tickets', element: <ProductionTicketsPage tickets={ticketList} setTickets={setTicketList} addNotification={addNotification} /> },
          { path: '/profile', element: <ProfilePage user={authUser} setAuthUser={setAuthUser} setSelectedRole={setSelectedRole} /> }
        ];
      case 'Admin':
        return [
          { path: '/dashboard', element: <AdminDashboard tickets={ticketList} users={userList} /> },
          { path: '/users', element: <UsersPage users={userList} setUsers={setUserList} addNotification={addNotification} /> },
          { path: '/audit-logs', element: <AuditLogsPage logs={auditLogs} /> },
          { path: '/profile', element: <ProfilePage user={authUser} setAuthUser={setAuthUser} setSelectedRole={setSelectedRole} /> }
        ];
      default:
        return [];
    }
  }, [authUser, selectedRole, ticketList, userList, machineList, chatMessages]);

  const currentPath = location.pathname;

  if (!authUser) {
    return <SignInPage onSignIn={setAuthUser} setSelectedRole={setSelectedRole} />;
  }

  if (currentPath === '/') {
    return <Navigate to="/dashboard" replace />;
  }

  const navItems = {
    Operator: [
      { label: 'Dashboard', path: '/dashboard' },
      { label: 'Raise Ticket', path: '/raise-ticket' },
      { label: 'Ticket Maintenance', path: '/ticket-maintenance' },
      { label: 'Chat', path: '/chat' },
      { label: 'Profile', path: '/profile' }
    ],
    'Maintenance Engineer': [
      { label: 'Dashboard', path: '/dashboard' },
      { label: 'Assigned Tickets', path: '/assigned-tickets' },
      { label: 'Update Ticket', path: '/update-ticket' },
      { label: 'Chat', path: '/chat' },
      { label: 'Profile', path: '/profile' }
    ],
    'Production Manager': [
      { label: 'Dashboard', path: '/dashboard' },
      { label: 'Machine Health', path: '/machine-health' },
      { label: 'Tickets', path: '/tickets' },
      { label: 'Profile', path: '/profile' }
    ],
    Admin: [
      { label: 'Dashboard', path: '/dashboard' },
      { label: 'Users', path: '/users' },
      { label: 'System Audit Logs', path: '/audit-logs' },
      { label: 'Profile', path: '/profile' }
    ]
  };

  const basePath = currentPath.startsWith('/dashboard') ? '/dashboard' : currentPath;
  const activePath = navItems[selectedRole].some(item => item.path === basePath) ? basePath : '/dashboard';

  return (
    <div className="app-shell">
      <Sidebar navItems={navItems[selectedRole]} activePath={activePath} onLogout={() => { setAuthUser(null); setSelectedRole('Operator'); }} />
      <div className="main-panel">
        <Header user={authUser} notifications={roleNotifications[selectedRole] || []} />
        <div className="content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            {roleRoutes.map(route => (
              <Route key={route.path} path={route.path} element={route.element} />
            ))}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default App;
