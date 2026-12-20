const express = require('express');
const connectDB = require('./config/db');
const userRoutes = require('./routes/users');
const errorHandler = require('./middleware/error');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('API Gestion des utilisateurs');
});

app.use('/api/users', userRoutes);
app.use(errorHandler); // toujours en dernier

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Connexion MongoDB impossible :', err.message);
    process.exit(1);
  });
