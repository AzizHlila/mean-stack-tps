const express = require('express');
const router = express.Router();

// "base de données" en mémoire (remplacée par MongoDB au TP3)
let users = [
  { id: 1, name: 'Aziz Hlila', email: 'aziz@example.com',
    password: 'Passw0rd!', title: 'Administrateur' },
  { id: 2, name: 'Sarra Trabelsi', email: 'sarra@example.com',
    password: 'Passw0rd!', title: 'Développeuse Full-Stack' },
];
let nextId = 3;

// GET /api/users : liste des utilisateurs
router.get('/', (req, res) => {
  res.json(users);
});

// GET /api/users/:id : un utilisateur
router.get('/:id', (req, res) => {
  const user = users.find((u) => u.id === Number(req.params.id));
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }
  res.json(user);
});

// POST /api/users : ajouter
router.post('/', (req, res) => {
  const { name, email, password, title } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400)
      .json({ message: 'name, email et password sont obligatoires' });
  }
  const user = { id: nextId++, name, email, password, title };
  users.push(user);
  res.status(201).json(user);
});

// PUT /api/users/:id : modifier
router.put('/:id', (req, res) => {
  const user = users.find((u) => u.id === Number(req.params.id));
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }
  const { name, email, password, title } = req.body || {};
  user.name = name ?? user.name;
  user.email = email ?? user.email;
  user.password = password ?? user.password;
  user.title = title ?? user.title;
  res.json(user);
});

// DELETE /api/users/:id : supprimer
router.delete('/:id', (req, res) => {
  const index = users.findIndex((u) => u.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }
  users.splice(index, 1);
  res.status(204).send();
});

module.exports = router;
