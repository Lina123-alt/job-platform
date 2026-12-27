const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['candidat', 'recruteur'], default: 'candidat' },
  entreprise: String, // pour les recruteurs
  profil: {
    titre: String,
    competences: [String],
    experience: String,
    cv: String // chemin du fichier CV
  }
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (motDePasse) {
  return bcrypt.compare(motDePasse, this.password);
};

module.exports = mongoose.model('User', userSchema);
