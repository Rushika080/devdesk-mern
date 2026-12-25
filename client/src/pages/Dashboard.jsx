import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useLoad } from '../useLoad';
import { State } from '../ui';

const Chart = ({ title, data }) => (
  <section className="panel min-w-0">
    <h2 className="mb-2 font-semibold">{title}</h2>
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <XAxis dataKey="name" fontSize={12} /><YAxis allowDecimals={false} width={28} fontSize={12} />
        <Tooltip /><Bar dataKey="value" name="Tasks" fill="#5546d6" />
      </BarChart>
    </ResponsiveContainer>
  </section>
);

export default function Dashboard() {
  const stats = useLoad('/dashboard/stats');
  const projects = useLoad('/projects');
  const { data } = stats;
  const value = (name) => data.byStatus.find((s) => s.name === name).value;

  return (
    <>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <State {...stats}>
        {data && <>
          <dl className="panel grid grid-cols-2 gap-4 lg:grid-cols-5">
            {[['Projects', data.projects], ['Tasks', data.byStatus.reduce((n, s) => n + s.value, 0)],
              ['Pending', value('Todo')], ['In progress', value('In Progress')], ['Completed', value('Done')]]
              .map(([label, n]) => <div key={label}><dt className="text-sm text-slate-500">{label}</dt><dd className="text-3xl font-semibold">{n}</dd></div>)}
          </dl>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Chart title="Tasks by status" data={data.byStatus} />
            <Chart title="Tasks by priority" data={data.byPriority} />
            <section className="panel min-w-0">
              <h2 className="mb-2 font-semibold">Project progress</h2>
              <State {...projects} empty="No projects yet.">
                {projects.data?.map((p) => (
                  <label key={p._id} className="mb-2 block text-sm">{p.name} ({p.progress}%)
                    <progress className="block w-full accent-accent" max="100" value={p.progress} />
                  </label>
                ))}
              </State>
            </section>
            <section className="panel min-w-0">
              <h2 className="mb-2 font-semibold">Recent activity</h2>
              {data.activity.length === 0 && <p className="text-sm text-slate-500">Nothing yet. Create a project to start.</p>}
              <ul className="space-y-1 text-sm">
                {data.activity.map((a) => <li key={a._id}>You {a.action} the {a.itemType} “{a.itemTitle}” on {new Date(a.createdAt).toLocaleDateString()}</li>)}
              </ul>
            </section>
          </div>
        </>}
      </State>
    </>
  );
}
