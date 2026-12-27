const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  candidat: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  cv: String,
  lettreMotivation: String,
  statut: { type: String, enum: ['en attente', 'en cours', 'accepté', 'refusé'], default: 'en attente' }
}, { timestamps: true });

// Un candidat ne peut postuler qu'une fois à la même offre
applicationSchema.index({ candidat: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
