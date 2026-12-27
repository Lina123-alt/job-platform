const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  titre: { type: String, required: true },
  description: { type: String, required: true },
  entreprise: { type: String, required: true },
  lieu: String,
  typeContrat: { type: String, enum: ['CDI', 'CDD', 'Stage', 'Freelance'], default: 'CDI' },
  salaire: String,
  recruteur: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
