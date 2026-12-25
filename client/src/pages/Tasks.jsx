import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import { useLoad } from '../useLoad';
import { State, FormModal, confirmDelete, toOptions } from '../ui';

const statuses = ['Todo', 'In Progress', 'In Review', 'Done'];
const priorities = ['Low', 'Medium', 'High', 'Critical'];

// Also serves as the project details page when the URL has a project id
export default function Tasks() {
  const { projectId } = useParams();
  const projects = useLoad('/projects');
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', sort: 'newest' });
  const params = Object.fromEntries(Object.entries({ ...filters, project: projectId }).filter(([, v]) => v));
  const tasks = useLoad('/tasks', params);
  const [editing, setEditing] = useState(null);
  const project = projects.data?.find((p) => p._id === projectId);
  const options = projects.data?.map((p) => ({ value: p._id, label: p.name })) ?? [];
  // The current project is listed first, so it is preselected
  options.sort((a, b) => (b.value === projectId) - (a.value === projectId));

  const fields = [
    { name: 'project', label: 'Project', options },
    { name: 'title', label: 'Title', required: true },
    { name: 'description', label: 'Description', type: 'textarea' },
    { name: 'priority', label: 'Priority', options: toOptions(['Medium', 'Low', 'High', 'Critical']) },
    { name: 'status', label: 'Status', options: toOptions(statuses) },
    { name: 'dueDate', label: 'Due date', type: 'date' },
  ];
  const save = async (body) => {
    await (editing._id ? api.patch(`/tasks/${editing._id}`, body) : api.post('/tasks', body));
    tasks.reload();
  };
  const filter = (name, label, choices) => (
    <select aria-label={label} className="field w-auto" value={filters[name]} onChange={(e) => setFilters({ ...filters, [name]: e.target.value })}>
      {choices.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  );

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{projectId ? project?.name ?? 'Project' : 'Tasks'}</h1>
        <button className="btn" disabled={!options.length || (projectId && !project)} onClick={() => setEditing({})}>New task</button>
      </div>
      {project?.description && <p className="text-slate-500">{project.description}</p>}
      {projects.data?.length === 0 && <p>Create a project before adding tasks.</p>}
      <div className="flex flex-wrap gap-2">
        <input className="field max-w-xs" placeholder="Search tasks" maxLength="120" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        {filter('status', 'Status', [['', 'All statuses'], ...statuses.map((s) => [s, s])])}
        {filter('priority', 'Priority', [['', 'All priorities'], ...priorities.map((p) => [p, p])])}
        {filter('sort', 'Sort', [['newest', 'Newest'], ['priority', 'Priority'], ['status', 'Status'], ['dueDate', 'Due date']])}
      </div>
      <State {...tasks} empty="No tasks found.">
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead><tr>{['Title', 'Priority', 'Status', 'Due', 'Actions'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
            <tbody>
              {tasks.data?.map((t) => (
                <tr key={t._id} className="border-t border-slate-200">
                  <td className="p-2">{t.title}</td><td className="p-2">{t.priority}</td><td className="p-2">{t.status}</td>
                  <td className="p-2">{t.dueDate?.slice(0, 10) ?? 'No date'}</td>
                  <td className="space-x-3 p-2">
                    <button className="link" onClick={() => setEditing(t)}>Edit</button>
                    <button className="link text-red-700" onClick={() => confirmDelete(`/tasks/${t._id}`, `Delete "${t.title}"?`, tasks.reload)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </State>
      {editing && <FormModal title={editing._id ? 'Edit task' : 'New task'} fields={fields} initial={editing} onSave={save} onClose={() => setEditing(null)} />}
    </>
  );
}
