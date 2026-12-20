const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/user');

const users = [
  { name: 'Aziz Hlila', email: 'aziz@example.com',
    password: 'Passw0rd!', title: 'Administrateur' },
  { name: 'Sarra Trabelsi', email: 'sarra@example.com',
    password: 'Passw0rd!', title: 'Développeuse Full-Stack' },
  { name: 'Youssef Gharbi', email: 'youssef@example.com',
    password: 'Passw0rd!', title: 'Designer UI/UX' },
  { name: 'Mariem Jlassi', email: 'mariem@example.com',
    password: 'Passw0rd!', title: 'Cheffe de projet' },
  { name: 'Karim Mansour', email: 'karim@example.com',
    password: 'Passw0rd!', title: 'Testeur QA' },
];

async function seed() {
  await connectDB();
  await User.deleteMany({}); // repartir d'une collection vide
  const created = await User.create(users);
  console.log(`${created.length} utilisateurs insérés`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
