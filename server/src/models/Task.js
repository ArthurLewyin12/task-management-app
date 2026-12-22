const mongoose = require('mongoose');

const STATUSES = ['todo', 'in-progress', 'completed'];

const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: [120, 'Title is too long'] },
    description: { type: String, trim: true, maxlength: [1000, 'Description is too long'], default: '' },
    // a plain YYYY-MM-DD day, so it never moves with the time zone
    deadline: {
      type: String,
      default: null,
      validate: {
        validator: (v) => v === null || (/^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(v).toJSON()?.startsWith(v)),
        message: 'Deadline is not a valid date',
      },
    },
    priority: { type: Number, enum: { values: [1, 2, 3], message: 'Unknown priority' }, default: 2 },
    status: { type: String, enum: { values: STATUSES, message: 'Unknown status' }, default: 'todo' },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Task', taskSchema);
module.exports.STATUSES = STATUSES;
