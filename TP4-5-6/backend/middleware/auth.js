const jwt = require('jsonwebtoken');

// Vérifie l'en-tête Authorization: Bearer <token>
module.exports = (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Token manquant' });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET,
                          { algorithms: ['HS256'] });
    next();
  } catch {
    res.status(401).json({ message: 'Token invalide ou expiré' });
  }
};
