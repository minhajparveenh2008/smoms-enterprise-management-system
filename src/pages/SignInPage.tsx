import { useState } from 'react';
import type { Dispatch, SetStateAction, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Role, UserRecord } from '../data/mockData';
import signinIllustration from '../assets/signin-illustration.svg';

interface SignInPageProps {
  onSignIn: Dispatch<SetStateAction<UserRecord | null>>;
  setSelectedRole: Dispatch<SetStateAction<Role>>;
}

export function SignInPage({ onSignIn, setSelectedRole }: SignInPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const roleMap: Record<string, Role> = {
      'priya.sharma@example.com': 'Operator',
      'arjun.kumar@example.com': 'Maintenance Engineer',
      'sarah.williams@example.com': 'Production Manager',
      'admin@example.com': 'Admin'
    };

    const role = roleMap[email] ?? 'Operator';
    const user: UserRecord = {
      id: email,
      name: role === 'Operator' ? 'Priya Sharma' : role === 'Maintenance Engineer' ? 'Arjun Kumar' : role === 'Production Manager' ? 'Sarah Williams' : 'Admin User',
      email,
      role,
      department: role === 'Operator' ? 'Operations' : role === 'Maintenance Engineer' ? 'Maintenance' : role === 'Production Manager' ? 'Production' : 'Administration'
    };

    setSelectedRole(role);
    onSignIn(user);
    navigate('/dashboard');
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-with-image">
        <img src={signinIllustration} alt="SMOMS welcome illustration" className="auth-illustration" />
        <div className="auth-form-block">
          <h1>Sign In</h1>
          <p>Welcome back to SMOMS</p>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Email
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </label>
            <label>
              Password
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
            </label>
            <label className="checkbox">
              <input type="checkbox" />
              Always Remember
            </label>
            <button className="primary" type="submit">Sign In</button>
          </form>
        </div>
      </div>
    </div>
  );
}
