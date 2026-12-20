// À placer après auth : réserve la route aux admins (403 sinon)
module.exports = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Action réservée aux administrateurs' });
  }
  next();
};
