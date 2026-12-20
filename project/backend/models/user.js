const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const TEAMS = ['Direction', 'Développement', 'Pentest', 'SOC', 'Réponse aux incidents'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String, required: true, unique: true, lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Format de l\'email invalide'],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    // "title" = poste occupé dans l’entreprise (champ du TP)
    title: { type: String, default: 'Membre', trim: true },
    // champs propres au domaine VulnTrack
    team: { type: String, enum: TEAMS, default: 'Développement' },
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.password; // jamais renvoyé au client
        return ret;
      },
    },
  },
);

// TP6 : hachage automatique avant chaque save()/create()
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', userSchema);
module.exports.TEAMS = TEAMS;
