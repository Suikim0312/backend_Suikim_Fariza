import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register', form);
      localStorage.setItem('token', res.data.accessToken);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/challenges');
    } catch (err: any) {
      const message = err?.response?.data?.message;
      setError(Array.isArray(message) ? message.join(', ') : message || 'Registration failed');
    }
  }

  return (
    <div className="authLayout">
      <section className="authPromo glassCard">
        <span className="eyebrow">Create profile</span>
        <h1>Join the community and keep your best opportunities in one dashboard.</h1>
        <p>After registration you can save favorites, add comments and browse all event types from one modern interface.</p>
      </section>
      <section className="authCard glassCard">
        <h2>Register</h2>
        <form className="authForm" onSubmit={submit}>
          <input placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="primaryButton fullButton" type="submit">Create account</button>
          {error && <div className="errorText">{error}</div>}
        </form>
        <p className="miniNote">Already have an account? <Link to="/login">Login</Link></p>
      </section>
    </div>
  );
}
