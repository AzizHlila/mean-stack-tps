const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const auth = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login { email, password } -> { token, user }
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400)
      .json({ message: 'Email et mot de passe obligatoires' });
  }
  const user = await User.findOne({ email: email.toLowerCase() })
    .select('+password'); // le champ est masqué par défaut
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401)
      .json({ message: 'Email ou mot de passe incorrect' });
  }

  const token = jwt.sign(
    { sub: user.id, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' },
  );
  res.json({ token, user });
});

// GET /api/auth/me : l'utilisateur du token
router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.sub);
  if (!user) {
    return res.status(404).json({ message: 'Utilisateur introuvable' });
  }
  res.json(user);
});

module.exports = router;
