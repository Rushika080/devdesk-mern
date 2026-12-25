import { useState } from 'react';
import toast from 'react-hot-toast';
import { api, showError } from './api';

export const State = ({ error, data, empty, children }) => {
  if (error) return <p role="alert" className="panel text-red-700">{error}</p>;
  if (!data) return <p className="panel">Loading…</p>;
  if (empty && data.length === 0) return <p className="panel text-slate-500">{empty}</p>;
  return children;
};

export async function confirmDelete(url, message, done) {
  if (!window.confirm(message)) return;
  try { await api.remove(url); toast.success('Deleted'); done(); } catch (err) { showError(err); }
}

// One modal form for creating and editing both projects and tasks
export function FormModal({ title, fields, initial, onSave, onClose }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) =>
    [f.name, (f.type === 'date' ? initial?.[f.name]?.slice(0, 10) : initial?.[f.name]) ?? f.options?.[0]?.value ?? ''])));
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const body = { ...values };
    fields.forEach((f) => { if (f.type === 'date' && !body[f.name]) body[f.name] = null; });
    try { await onSave(body); toast.success('Saved'); onClose(); }
    catch (err) { showError(err); setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-10 grid place-items-center overflow-y-auto bg-slate-900/50 p-4">
      <form onSubmit={submit} className="panel w-full max-w-md space-y-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {fields.map(({ name, label, type = 'text', options, required }) => {
          const props = { className: 'field', value: values[name], required, onChange: (e) => setValues({ ...values, [name]: e.target.value }) };
          return (
            <label key={name} className="block text-sm">{label}
              {options ? <select {...props}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                : type === 'textarea' ? <textarea {...props} rows="3" maxLength="2000" />
                : <input {...props} type={type} maxLength="120" />}
            </label>
          );
        })}
        <div className="flex justify-end gap-3">
          <button type="button" className="link" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}
export const toOptions = (list) => list.map((v) => ({ value: v, label: v }));
