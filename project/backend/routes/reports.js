// Rapports de vulnérabilités / bugs
const express = require('express');
const mongoose = require('mongoose');
const Report = require('../models/report');
const User = require('../models/user');
const admin = require('../middleware/admin');

const router = express.Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isAdmin = (req) => req.user.role === 'admin';
const POPULATE = [
  { path: 'reporter', select: 'name email team' },
  { path: 'assignee', select: 'name email team' },
  { path: 'comments.author', select: 'name role' },
];

// Contrôle d'accès : un admin voit tout, un membre seulement
// les rapports qu'il a créés ou qui lui sont assignés.
function visibilityFilter(req) {
  if (isAdmin(req)) return {};
  const me = new mongoose.Types.ObjectId(req.user.sub);
  return { $or: [{ reporter: me }, { assignee: me }] };
}

// Charge un rapport visible par l'utilisateur, sinon 404
// (on ne révèle pas l'existence d'un rapport inaccessible).
async function findVisible(req, res) {
  const report = await Report.findOne({ _id: req.params.id, ...visibilityFilter(req) });
  if (!report) res.status(404).json({ message: 'Rapport introuvable' });
  return report;
}

// GET /api/reports?status=&severity=&search=
router.get('/', async (req, res) => {
  const filter = visibilityFilter(req);
  const { status, severity, search } = req.query;
  if (typeof status === 'string' && status) filter.status = status;
  if (typeof severity === 'string' && severity) filter.severity = severity;
  if (typeof search === 'string' && search) {
    filter.title = { $regex: escapeRegex(search), $options: 'i' };
  }
  const reports = await Report.find(filter)
    .select('-comments')
    .sort({ createdAt: -1 })
    .populate(POPULATE.slice(0, 2));
  res.json(reports);
});

// GET /api/reports/stats  (déclarée AVANT /:id)
router.get('/stats', async (req, res) => {
  const match = visibilityFilter(req);
  const [byStatus, bySeverity] = await Promise.all([
    Report.aggregate([{ $match: match }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    Report.aggregate([{ $match: match }, { $group: { _id: '$severity', n: { $sum: 1 } } }]),
  ]);
  const toObj = (rows, keys) =>
    Object.fromEntries(keys.map((k) => [k, rows.find((r) => r._id === k)?.n ?? 0]));
  const status = toObj(byStatus, Report.STATUSES);
  res.json({
    total: Object.values(status).reduce((a, b) => a + b, 0),
    byStatus: status,
    bySeverity: toObj(bySeverity, Report.SEVERITIES),
  });
});

// GET /api/reports/:id
router.get('/:id', async (req, res) => {
  const report = await findVisible(req, res);
  if (!report) return;
  await report.populate(POPULATE);
  res.json(report);
});

// POST /api/reports : tout membre connecté
router.post('/', async (req, res) => {
  const { title, description, severity, category, target } = req.body || {};
  // reporter et statut imposés par le serveur, jamais par le client
  const report = await Report.create({
    title, description, severity, category, target,
    reporter: req.user.sub,
    status: 'open',
  });
  await report.populate(POPULATE);
  res.status(201).json(report);
});

// PUT /api/reports/:id
//  - rapporteur : contenu modifiable tant que le statut est "open"
//  - admin : tout, y compris statut et assignation
router.put('/:id', async (req, res) => {
  const report = await findVisible(req, res);
  if (!report) return;

  const body = req.body || {};
  const isReporter = report.reporter.toString() === req.user.sub;

  if (!isAdmin(req)) {
    if (!isReporter) {
      return res.status(403).json({ message: 'Seul le rapporteur peut modifier ce rapport' });
    }
    if (report.status !== 'open') {
      return res.status(403).json({ message: 'Rapport déjà pris en charge : modification impossible' });
    }
    if (body.status !== undefined || body.assignee !== undefined) {
      return res.status(403).json({ message: 'Statut et assignation réservés aux administrateurs' });
    }
  }

  for (const f of ['title', 'description', 'severity', 'category', 'target']) {
    if (body[f] !== undefined) report[f] = body[f];
  }

  if (isAdmin(req)) {
    if (body.status !== undefined) report.status = body.status;
    if (body.assignee !== undefined) {
      if (body.assignee && !(await User.exists({ _id: body.assignee }))) {
        return res.status(400).json({ message: 'Membre assigné introuvable' });
      }
      report.assignee = body.assignee || null;
    }
  }

  await report.save();
  await report.populate(POPULATE);
  res.json(report);
});

// DELETE /api/reports/:id : admin uniquement
router.delete('/:id', admin, async (req, res) => {
  const report = await Report.findByIdAndDelete(req.params.id);
  if (!report) return res.status(404).json({ message: 'Rapport introuvable' });
  res.status(204).send();
});

// POST /api/reports/:id/comments { text }
router.post('/:id/comments', async (req, res) => {
  const report = await findVisible(req, res);
  if (!report) return;
  const text = req.body?.text;
  if (typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ message: 'Commentaire vide' });
  }
  report.comments.push({ author: req.user.sub, text });
  await report.save();
  await report.populate(POPULATE);
  res.status(201).json(report);
});

module.exports = router;
