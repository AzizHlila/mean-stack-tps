const mongoose = require('mongoose');

const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const STATUSES = ['open', 'in_progress', 'fixed', 'rejected'];
const CATEGORIES = ['Web', 'Réseau', 'Système', 'Mobile', 'Autre'];


// id propre + suppression de _id / __v dans les réponses JSON
const cleanJSON = {
  transform(doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
};

const commentSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true, toJSON: cleanJSON },
);

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 150 },
    description: { type: String, required: true, trim: true, maxlength: 10000 },
    severity: { type: String, enum: SEVERITIES, default: 'medium' },
    category: { type: String, enum: CATEGORIES, default: 'Web' },
    target: { type: String, trim: true, default: '' }, // URL, IP, application concernée...
    status: { type: String, enum: STATUSES, default: 'open' },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    comments: [commentSchema],
  },
  { timestamps: true, toJSON: cleanJSON },
);

module.exports = mongoose.model('Report', reportSchema);
Object.assign(module.exports, { SEVERITIES, STATUSES, CATEGORIES });
