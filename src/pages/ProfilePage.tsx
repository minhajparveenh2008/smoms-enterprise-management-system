import { useState } from 'react';
import type { Dispatch, SetStateAction, FormEvent } from 'react';
import type { Role, UserRecord } from '../data/mockData';
import { Modal } from '../components/Modal';

interface ProfilePageProps {
  user: UserRecord | null;
  setAuthUser: Dispatch<SetStateAction<UserRecord | null>>;
  setSelectedRole: Dispatch<SetStateAction<Role>>;
}

export function ProfilePage({ user, setAuthUser, setSelectedRole }: ProfilePageProps) {
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [successMessage, setSuccessMessage] = useState('');

  const handleLogout = () => {
    setAuthUser(null);
    setSelectedRole('Operator');
  };

  const handleUpdatePassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setSuccessMessage('Please fill in all password fields.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setSuccessMessage('New passwords do not match.');
      return;
    }
    setSuccessMessage('Password updated successfully.');
    setShowPasswordForm(false);
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  return (
    <div className="card">
      <div className="page-header">
        <h2>Profile</h2>
      </div>
      <div className="form-grid">
        <div className="card" style={{ background: '#f8fbff' }}>
          <p><strong>Name:</strong> {user?.name ?? 'Unknown'}</p>
          <p><strong>Email:</strong> {user?.email ?? 'Unknown'}</p>
          <p><strong>Role:</strong> {user?.role ?? 'Unknown'}</p>
          <p><strong>Department:</strong> {user?.department ?? 'Unknown'}</p>
        </div>
        {successMessage && (
          <div className="badge badge-success" style={{ display: 'inline-flex' }}>{successMessage}</div>
        )}
        {!showPasswordForm ? (
          <button className="primary" onClick={() => setShowConfirmModal(true)}>Change Password</button>
        ) : (
          <form className="form-grid" onSubmit={handleUpdatePassword}>
            <label>
              Current Password
              <input type="password" value={passwordForm.currentPassword} onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} />
            </label>
            <label>
              New Password
              <input type="password" value={passwordForm.newPassword} onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} />
            </label>
            <label>
              Confirm New Password
              <input type="password" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} />
            </label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="secondary" type="button" onClick={() => setShowPasswordForm(false)}>Cancel</button>
              <button className="primary" type="submit">Update Password</button>
            </div>
          </form>
        )}
        <button className="secondary" onClick={handleLogout}>Logout</button>
      </div>

      {showConfirmModal && (
        <Modal title="Change Password" onClose={() => setShowConfirmModal(false)}>
          <p>Do you want to change your password?</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <button className="secondary" onClick={() => setShowConfirmModal(false)}>Cancel</button>
            <button className="primary" onClick={() => { setShowConfirmModal(false); setShowPasswordForm(true); }}>Yes, Change</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
