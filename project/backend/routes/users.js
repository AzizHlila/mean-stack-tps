//CRUD routes
const express = require('express');
const User = require('../models/user');
const admin = require('../middleware/admin');

const router = express.Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/users?search
router.get('/', async (req, res) => {
  const filter = {};
  if (typeof req.query.search === 'string' && req.query.search) {
    filter.name = { $regex: escapeRegex(req.query.search), $options: 'i' };
  }
  if (typeof req.query.team === 'string' && req.query.team) {
    filter.team = req.query.team;
  }
  const users = await User.find(filter).sort({ name: 1 });
  res.json(users);
});

// GET /api/users/count  (déclarée AVANT /:id)
router.get('/count', async (req, res) => {
  res.json({ total: await User.countDocuments() });
});

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  res.json(user);
});

// POST /api/users : admin uniquement
router.post('/', admin, async (req, res) => {
  const { name, email, password, title, team, role } = req.body || {};
  const user = await User.create({ name, email, password, title, team, role });
  res.status(201).json(user);
});

// PUT /api/users/:id : admin, ou l'utilisateur lui-même
// (seul un admin peut changer le rôle : pas d'escalade de privilèges)
router.put('/:id', async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  if (!isAdmin && req.user.sub !== req.params.id) {
    return res.status(403).json({ message: 'Vous ne pouvez modifier que votre propre profil' });
  }
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });

  const { name, email, password, title, team, role } = req.body || {};
  if (name) user.name = name;
  if (email) user.email = email;
  if (title) user.title = title;
  if (team) user.team = team;
  if (password) user.password = password; // vide = inchangé
  if (isAdmin) {
    if (role) user.role = role;
  }
  await user.save();
  res.json(user);
});

// DELETE /api/users/:id : admin uniquement, jamais soi-même
router.delete('/:id', admin, async (req, res) => {
  if (req.user.sub === req.params.id) {
    return res.status(403).json({ message: 'Vous ne pouvez pas supprimer votre propre compte' });
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  res.status(204).send();
});

module.exports = router;
