import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useLoad } from '../useLoad';
import { State, FormModal, confirmDelete, toOptions } from '../ui';

const fields = [
  { name: 'name', label: 'Name', required: true },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'deadline', label: 'Deadline', type: 'date' },
  { name: 'status', label: 'Status', options: toOptions(['Planning', 'Active', 'On Hold', 'Completed']) },
];

export default function Projects() {
  const projects = useLoad('/projects');
  const [editing, setEditing] = useState(null); // {} for a new project
  const [search, setSearch] = useState('');
  const shown = projects.data?.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  const save = async (body) => {
    await (editing._id ? api.patch(`/projects/${editing._id}`, body) : api.post('/projects', body));
    projects.reload();
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <button className="btn" onClick={() => setEditing({})}>New project</button>
      </div>
      <input className="field max-w-sm" placeholder="Search projects" value={search} onChange={(e) => setSearch(e.target.value)} />
      <State error={projects.error} data={shown} empty="No projects found.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown?.map((p) => (
            <article key={p._id} className="panel space-y-2">
              <Link to={`/projects/${p._id}`} className="text-lg font-semibold hover:underline">{p.name}</Link>
              <p className="text-sm text-slate-500">{p.description}</p>
              <p className="text-sm">{p.status}{p.deadline && `, due ${p.deadline.slice(0, 10)}`}</p>
              <progress className="w-full accent-accent" max="100" value={p.progress} />
              <p className="text-sm">{p.doneTasks} of {p.totalTasks} tasks done</p>
              <div className="flex gap-4">
                <button className="link" onClick={() => setEditing(p)}>Edit</button>
                <button className="link text-red-700" onClick={() => confirmDelete(`/projects/${p._id}`, `Delete "${p.name}" and all its tasks?`, projects.reload)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </State>
      {editing && <FormModal title={editing._id ? 'Edit project' : 'New project'} fields={fields} initial={editing} onSave={save} onClose={() => setEditing(null)} />}
    </>
  );
}
