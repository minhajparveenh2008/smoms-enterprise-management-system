import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Role, UserRecord } from '../data/mockData';

interface UsersPageProps {
  users: UserRecord[];
  setUsers: Dispatch<SetStateAction<UserRecord[]>>;
  addNotification?: (role: Role, text: string) => void;
}

export function UsersPage({ users, setUsers, addNotification }: UsersPageProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'Operator' as Role, department: 'Operations' });
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const newUser: UserRecord = {
      id: `u${users.length + 1}`,
      name: form.name,
      email: form.email,
      role: form.role as UserRecord['role'],
      department: form.department
    };
    setUsers([...users, newUser]);
    if (addNotification) {
      addNotification('Admin', `New user created: ${form.name} (${form.role})`);
    }
    setForm({ name: '', email: '', role: 'Operator', department: 'Operations' });
    setShowForm(false);
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) || user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'All' || user.role === roleFilter;
    const matchesDept = deptFilter === 'All' || user.department === deptFilter;
    return matchesSearch && matchesRole && matchesDept;
  });

  return (
    <>
      <div className="card">
        <div className="page-header">
          <h2>Users Management</h2>
          <button className="primary" onClick={() => setShowForm(true)}>Add User</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
          <label>
            Search User
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </label>
          <label>
            Role Filter
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
              <option value="All">All Roles</option>
              <option value="Operator">Operator</option>
              <option value="Maintenance Engineer">Maintenance Engineer</option>
              <option value="Production Manager">Production Manager</option>
              <option value="Admin">Admin</option>
            </select>
          </label>
          <label>
            Department Filter
            <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
              <option value="All">All Departments</option>
              <option value="Operations">Operations</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Production">Production</option>
              <option value="Administration">Administration</option>
            </select>
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: '#64748b', padding: '16px' }}>No users match the selected filters.</td>
                </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.department}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="page-header">
            <h2>Add User</h2>
          </div>
          <form className="form-grid" onSubmit={handleCreate}>
            <label>
              Full Name
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label>
              Email
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </label>
            <label>
              Role
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value as Role })}>
                <option value="Operator">Operator</option>
                <option value="Maintenance Engineer">Maintenance Engineer</option>
                <option value="Production Manager">Production Manager</option>
              </select>
            </label>
            <label>
              Department
              <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                <option>Operations</option>
                <option>Maintenance</option>
                <option>Production</option>
                <option>Administration</option>
              </select>
            </label>
            <button className="primary" type="submit">Create User</button>
          </form>
        </div>
      )}
    </>
  );
}
