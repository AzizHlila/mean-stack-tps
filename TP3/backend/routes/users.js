const express = require('express');
const User = require('../models/user');

const router = express.Router();

// GET /api/users
router.get('/', async (req, res) => {
  const users = await User.find().sort({ name: 1 });
  res.json(users);
});

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }
  res.json(user);
});

// POST /api/users
router.post('/', async (req, res) => {
  const { name, email, password, title } = req.body || {};
  const user = await User.create({ name, email, password, title });
  res.status(201).json(user);
});

// PUT /api/users/:id
router.put('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }
  const { name, email, password, title } = req.body || {};
  if (name) user.name = name;
  if (email) user.email = email;
  if (title) user.title = title;
  if (password) user.password = password; // vide = inchangé
  await user.save(); // relance la validation du schéma
  res.json(user);
});

// DELETE /api/users/:id
router.delete('/:id', async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }
  res.status(204).send();
});

module.exports = router;
