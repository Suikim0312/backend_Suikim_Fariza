import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', form);
      localStorage.setItem('token', res.data.accessToken);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/challenges');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Login failed');
    }
  }

  return (
    <div className="authLayout">
      <section className="authPromo glassCard">
        <span className="eyebrow">Welcome back</span>
        <h1>Sign in and manage your saved opportunities.</h1>
        <p>Use the seeded accounts for quick demo: admin@challenge.local / 123456 or user@challenge.local / 123456.</p>
      </section>
      <section className="authCard glassCard">
        <h2>Login</h2>
        <form className="authForm" onSubmit={submit}>
          <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="primaryButton fullButton" type="submit">Login</button>
          {error && <div className="errorText">{Array.isArray(error) ? error.join(', ') : error}</div>}
        </form>
        <p className="miniNote">No account yet? <Link to="/register">Create one</Link></p>
      </section>
    </div>
  );
}
