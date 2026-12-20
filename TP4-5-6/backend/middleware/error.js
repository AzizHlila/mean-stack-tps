// Middleware d'erreurs : 4 paramètres, déclaré après les routes
module.exports = (err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Identifiant invalide' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Cet email existe déjà' });
  }
  console.error(err);
  res.status(500).json({ message: 'Erreur serveur' });
};
