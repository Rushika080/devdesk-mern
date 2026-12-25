import { useState } from 'react';
import toast from 'react-hot-toast';
import { api, showError } from '../api';

export default function Profile({ user, onUserUpdated }) {
  const [name, setName] = useState(user.name);
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  async function updateName(event) {
    event.preventDefault();
    setSavingName(true);
    try {
      const updatedUser = await api.patch('/users/me', { name });
      setName(updatedUser.name);
      onUserUpdated(updatedUser);
      toast.success('Name updated');
    } catch (err) {
      showError(err);
    } finally {
      setSavingName(false);
    }
  }

  async function updatePassword(event) {
    event.preventDefault();
    setSavingPassword(true);
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    try {
      await api.patch('/users/me/password', body);
      form.reset();
      toast.success('Password updated');
    } catch (err) {
      showError(err);
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <form onSubmit={updateName} className="panel max-w-xl space-y-3">
        <h2 className="text-lg font-semibold">Personal information</h2>
        <p className="text-sm text-slate-500">{user.email}</p>
        <label className="block text-sm">Name
          <input
            name="name"
            className="field"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength="60"
          />
        </label>
        <button className="btn" disabled={savingName}>{savingName ? 'Saving…' : 'Save name'}</button>
      </form>

      <form onSubmit={updatePassword} className="panel max-w-xl space-y-3">
        <h2 className="text-lg font-semibold">Change password</h2>
        <label className="block text-sm">Current password
          <input name="currentPassword" type="password" autoComplete="current-password" className="field" required minLength="8" maxLength="72" />
        </label>
        <label className="block text-sm">New password
          <input name="newPassword" type="password" autoComplete="new-password" className="field" required minLength="8" maxLength="72" />
        </label>
        <button className="btn" disabled={savingPassword}>{savingPassword ? 'Saving…' : 'Update password'}</button>
      </form>
    </section>
  );
}
