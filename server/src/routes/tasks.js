const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const { requireAuth, httpError } = require('../middleware/auth');

const router = express.Router();
const FIELDS = ['title', 'description', 'deadline', 'priority', 'status'];

const byDate = (a, b) => b.createdAt - a.createdAt;
const SORTS = {
  // tasks without a deadline go last
  deadline: (a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999') || b.priority - a.priority,
  priority: (a, b) => b.priority - a.priority || SORTS.deadline(a, b),
  newest: byDate,
};

const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body?.[f] !== undefined).map((f) => [f, body[f] === '' && f === 'deadline' ? null : body[f]]));
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.use(requireAuth);

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid task id');
  next();
});

router.get('/', async (req, res) => {
  const { status, search, sort } = req.query;
  const filter = { user: req.user._id };
  if (Task.STATUSES.includes(status)) filter.status = status;
  if (typeof search === 'string' && search.trim()) {
    const text = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: text }, { description: text }];
  }
  const compare = Object.hasOwn(SORTS, String(sort)) ? SORTS[sort] : SORTS.deadline;
  res.json((await Task.find(filter)).sort(compare));
});

// number of tasks per status, for the progress bar
router.get('/summary', async (req, res) => {
  const rows = await Task.aggregate([{ $match: { user: req.user._id } }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(Task.STATUSES.map((s) => [s, 0]));
  for (const row of rows) counts[row._id] = row.count;
  res.json(counts);
});

router.post('/', async (req, res) => {
  res.status(201).json(await Task.create({ ...pick(req.body), user: req.user._id }));
});

// the user is part of every filter, so nobody can touch the task of someone else
router.patch('/:id', async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) throw httpError(404, 'Task not found');
  task.set(pick(req.body));
  res.json(await task.save());
});

router.delete('/:id', async (req, res) => {
  const { deletedCount } = await Task.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!deletedCount) throw httpError(404, 'Task not found');
  res.status(204).end();
});

module.exports = router;
