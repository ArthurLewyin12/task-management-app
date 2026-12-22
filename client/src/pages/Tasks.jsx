import { useCallback, useEffect, useRef, useState } from 'react';
import { Add } from 'iconsax-reactjs';
import { api } from '../api';
import { STATUS_LABELS } from '../format';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';

export default function Tasks() {
  const [tasks, setTasks] = useState(null);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ status: '', search: '', sort: 'deadline' });
  const [editing, setEditing] = useState(null); // null, 'new' or a task
  const [error, setError] = useState('');
  const lastLoad = useRef(0);

  const load = useCallback(async () => {
    const id = ++lastLoad.current;
    try {
      const [list, counts] = await Promise.all([api.tasks(filters), api.summary()]);
      if (id !== lastLoad.current) return; // a newer search is already running
      setTasks(list);
      setSummary(counts);
      setError('');
    } catch (err) {
      if (id === lastLoad.current) setError(err.message);
    }
  }, [filters]);

  // wait a little while the user is typing
  useEffect(() => {
    const timer = setTimeout(load, filters.search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [load, filters.search]);

  const updateFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const save = async (data) => {
    if (editing === 'new') await api.createTask(data);
    else await api.updateTask(editing._id, data);
    setEditing(null);
    await load();
  };

  const run = async (action) => {
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = (task) => {
    if (window.confirm(`Delete "${task.title}"?`)) run(() => api.deleteTask(task._id));
  };

  const total = summary ? Object.values(summary).reduce((a, b) => a + b, 0) : 0;
  const percent = total ? Math.round((summary.completed / total) * 100) : 0;
  const filtered = filters.status || filters.search.trim();

  return (
    <div className="container page">
      <div className="page-head">
        <h1>My tasks</h1>
        <button className="btn btn-primary" onClick={() => setEditing('new')}><Add size={20} /> New task</button>
      </div>

      {total > 0 && (
        <div className="progress">
          <p>{summary.completed} of {total} completed ({percent}%)</p>
          <div role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Completed tasks">
            <span style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}

      {editing && (
        <TaskForm
          key={editing === 'new' ? 'new' : editing._id}
          task={editing === 'new' ? null : editing}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="filters">
        <input type="search" name="search" value={filters.search} onChange={updateFilter} placeholder="Search a task" aria-label="Search a task" />
        <select name="status" value={filters.status} onChange={updateFilter} aria-label="Filter by status">
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}{summary ? ` (${summary[value]})` : ''}</option>
          ))}
        </select>
        <select name="sort" value={filters.sort} onChange={updateFilter} aria-label="Sort by">
          <option value="deadline">Closest deadline</option>
          <option value="priority">Highest priority</option>
          <option value="newest">Newest first</option>
        </select>
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {!tasks && !error && <p className="muted">Loading...</p>}
      {tasks?.length === 0 && <p className="empty">{filtered ? 'No task matches your search.' : 'No task yet. Add the first one.'}</p>}
      {tasks?.length > 0 && (
        <ul className="tasks">
          {tasks.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              onStatus={(t, status) => run(() => api.updateTask(t._id, { status }))}
              onEdit={setEditing}
              onDelete={remove}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
