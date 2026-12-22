export const STATUS_LABELS = { todo: 'To do', 'in-progress': 'In progress', completed: 'Completed' };
export const PRIORITY_LABELS = { 3: 'High', 2: 'Medium', 1: 'Low' };

// today in the user's time zone, as YYYY-MM-DD
export const today = () => new Date().toLocaleDateString('en-CA');

export const formatDay = (day) =>
  new Date(`${day}T00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
