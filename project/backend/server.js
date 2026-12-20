const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const reportRoutes = require('./routes/reports');
const auth = require('./middleware/auth');
const errorHandler = require('./middleware/error');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: ['http://localhost:4400'] }));
app.use(express.json());

app.get('/', (req, res) => {
  res.send('API VulnTrack - Suivi des vulnérabilités');
});

app.use('/api/auth', authRoutes);          // public : login
app.use('/api/users', auth, userRoutes);   // protégé par JWT
app.use('/api/reports', auth, reportRoutes); // protégé par JWT
app.use(errorHandler);                     // toujours en dernier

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
