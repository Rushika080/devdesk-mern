import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { api, showError } from './api';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Profile from './pages/Profile';
import './index.css';

function App() {
  const [user, setUser] = useState(undefined); // undefined means still checking
  useEffect(() => { api.get('/users/me').then(setUser).catch(() => setUser(null)); }, []);
  const logout = () => api.post('/auth/logout').then(() => setUser(null)).catch(showError);

  if (user === undefined) return <p className="p-6">Loading…</p>;
  if (!user) return (
    <Routes>
      <Route path="/register" element={<AuthPage mode="register" onLogin={setUser} />} />
      <Route path="*" element={<AuthPage mode="login" onLogin={setUser} />} />
    </Routes>
  );

  const navClass = ({ isActive }) => `rounded-md px-3 py-2 text-sm ${isActive ? 'bg-white/15' : 'text-slate-300'}`;
  return (
    <div className="min-h-screen md:flex">
      <nav className="flex flex-wrap items-center gap-1 bg-navy p-3 text-white md:w-52 md:flex-col md:items-stretch">
        <strong className="mr-3 px-3 py-2 text-lg">DevDesk</strong>
        <NavLink to="/" end className={navClass}>Dashboard</NavLink>
        <NavLink to="/projects" className={navClass}>Projects</NavLink>
        <NavLink to="/tasks" className={navClass}>Tasks</NavLink>
        <NavLink to="/profile" className={navClass}>Profile</NavLink>
        <button onClick={logout} className="ml-auto px-3 py-2 text-left text-sm text-slate-300 md:ml-0 md:mt-auto">Log out {user.name}</button>
      </nav>
      <main className="min-w-0 flex-1 space-y-4 p-4 md:p-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:projectId" element={<Tasks />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/profile" element={<Profile user={user} onUserUpdated={setUser} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode><BrowserRouter><App /><Toaster /></BrowserRouter></StrictMode>
);
