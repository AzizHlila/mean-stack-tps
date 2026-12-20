const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/user');
const Report = require('./models/report');

const users = [
 {
  name: 'Aziz',
  email: 'hlilaaziz@gmail.com',
  password: '123456',
  title: 'RSSI',
  team: 'Direction',
  role: 'admin'
},
  { name: 'Leila Ben Salem', email: 'leila@example.com', password: 'Passw0rd!',
    title: 'Responsable Développement', team: 'Développement', role: 'admin' },
  { name: 'Mehdi Chaouch', email: 'mehdi@example.com', password: 'Passw0rd!',
    title: 'Lead Pentest', team: 'Pentest' },
  { name: 'Ines Haddad', email: 'ines@example.com', password: 'Passw0rd!',
    title: 'Analyste SOC', team: 'SOC' },
  { name: 'Omar Ferchichi', email: 'omar@example.com', password: 'Passw0rd!',
    title: 'Analyste réponse aux incidents', team: 'Réponse aux incidents' },
];

async function seed() {
  await connectDB();
  await Promise.all([User.deleteMany({}), Report.deleteMany({})]);
  const created = await User.create(users); // create déclenche le hachage bcrypt
  const [aziz, leila, mehdi, ines, omar] = created;

  const reports = await Report.create([
    {
      title: 'Injection SQL sur le formulaire de recherche',
      description: "Le paramètre q de /search n'est pas échappé : ' OR 1=1-- renvoie toute la table.",
      severity: 'critical', category: 'Web', target: 'https://intranet.corp.local/search',
      status: 'in_progress', reporter: mehdi._id, assignee: leila._id,
      comments: [{ author: leila._id, text: 'Reproduit, correctif en cours (requêtes préparées).' }],
    },
    {
      title: 'XSS stockée dans les commentaires du blog',
      description: 'Un <script> dans un commentaire est exécuté chez tous les visiteurs.',
      severity: 'high', category: 'Web', target: 'https://blog.corp.local',
      status: 'open', reporter: ines._id,
    },
    {
      title: 'Port SSH exposé avec mot de passe par défaut',
      description: 'Le Raspberry Pi du local accepte pi/raspberry en SSH.',
      severity: 'high', category: 'Réseau', target: '192.168.1.42:22',
      status: 'fixed', reporter: omar._id, assignee: aziz._id,
    },
    {
      title: 'Version du serveur web affichée dans les en-têtes',
      description: "L'en-tête Server révèle nginx/1.18.0.",
      severity: 'low', category: 'Système', target: 'https://corp.local',
      status: 'rejected', reporter: mehdi._id,
      comments: [{ author: aziz._id, text: 'Risque accepté, simple divulgation de version.' }],
    },
  ]);

  console.log(`${created.length} utilisateurs et ${reports.length} rapports insérés`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
