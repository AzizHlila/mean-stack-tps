const express = require('express');
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // lit le corps JSON des requêtes

app.get('/', (req, res) => {
  res.send('API Gestion des utilisateurs');
});

app.use('/api/users', userRoutes);

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
