import { useState } from 'react';
import { PRIORITY_LABELS, STATUS_LABELS } from '../format';

const EMPTY = { title: '', description: '', deadline: '', priority: 2, status: 'todo' };

export default function TaskForm({ task, onSave, onCancel }) {
  const [form, setForm] = useState(task ? { ...EMPTY, ...task, deadline: task.deadline ?? '' } : EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { title, description, deadline, status } = form;
      await onSave({ title, description, deadline, status, priority: Number(form.priority) });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form className="panel task-form" onSubmit={handleSubmit}>
      <h2>{task ? 'Edit the task' : 'New task'}</h2>
      <label>
        Title
        <input name="title" value={form.title} onChange={update} maxLength={120} required autoFocus />
      </label>
      <label>
        Description
        <textarea name="description" rows="3" value={form.description} onChange={update} maxLength={1000} />
      </label>
      <div className="form-row">
        <label>
          Deadline
          <input type="date" name="deadline" value={form.deadline} onChange={update} />
        </label>
        <label>
          Priority
          <select name="priority" value={form.priority} onChange={update}>
            {[3, 2, 1].map((p) => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
          </select>
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={update}>
            {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="alert alert-error">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
      </div>
    </form>
  );
}
