import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, showError } from '../api';

export default function AuthPage({ mode, onLogin }) {
  const register = mode === 'register';
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const user = await api.post(`/auth/${mode}`, Object.fromEntries(new FormData(event.target)));
      navigate('/');
      onLogin(user);
    } catch (err) { showError(err); setBusy(false); }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-navy p-4">
      <form key={mode} onSubmit={submit} className="panel w-full max-w-sm space-y-3">
        <h1 className="text-2xl font-semibold">{register ? 'Create your DevDesk account' : 'Log in to DevDesk'}</h1>
        {register && <label className="block text-sm">Name<input name="name" className="field" required maxLength="60" /></label>}
        <label className="block text-sm">Email<input name="email" type="email" className="field" required /></label>
        <label className="block text-sm">Password<input name="password" type="password" className="field" required minLength="8" maxLength="72" /></label>
        <button className="btn w-full" disabled={busy}>{register ? 'Create account' : 'Log in'}</button>
        <Link className="link block text-center" to={register ? '/login' : '/register'}>
          {register ? 'I already have an account' : 'Create an account'}
        </Link>
      </form>
    </div>
  );
}
