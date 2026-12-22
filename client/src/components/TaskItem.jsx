import { Edit2, Trash } from 'iconsax-reactjs';
import { formatDay, PRIORITY_LABELS, STATUS_LABELS, today } from '../format';

export default function TaskItem({ task, onStatus, onEdit, onDelete }) {
  const done = task.status === 'completed';
  const late = !done && task.deadline && task.deadline < today();

  return (
    <li className={done ? 'task done' : 'task'}>
      <input
        type="checkbox"
        checked={done}
        onChange={() => onStatus(task, done ? 'todo' : 'completed')}
        aria-label={`Mark "${task.title}" as ${done ? 'to do' : 'completed'}`}
      />
      <div className="task-body">
        <h3>{task.title}</h3>
        {task.description && <p>{task.description}</p>}
        <p className="task-meta">
          <span className={late ? 'late' : ''}>
            {task.deadline ? `${late ? 'Late, was due' : 'Due'} ${formatDay(task.deadline)}` : 'No deadline'}
          </span>
          <span className={`priority-${task.priority}`}>{PRIORITY_LABELS[task.priority]} priority</span>
        </p>
      </div>
      <div className="task-actions">
        <select value={task.status} onChange={(e) => onStatus(task, e.target.value)} aria-label={`Status of ${task.title}`}>
          {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <button className="icon-btn" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}><Edit2 size={18} /></button>
        <button className="icon-btn danger" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}><Trash size={18} /></button>
      </div>
    </li>
  );
}
