const Application = require('../models/Application');
const Job = require('../models/Job');

// Candidat : postuler (CV joint à la candidature, sinon CV du profil)
exports.apply = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Offre introuvable' });

    const cv = req.file ? `uploads/cv/${req.file.filename}` : req.user.profil && req.user.profil.cv;
    if (!cv) return res.status(400).json({ message: 'Déposez un CV (profil ou champ "cv")' });

    const candidature = await Application.create({
      candidat: req.user._id,
      job: job._id,
      cv,
      lettreMotivation: req.body.lettreMotivation
    });
    res.status(201).json(candidature);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Vous avez déjà postulé à cette offre' });
    res.status(400).json({ message: err.message });
  }
};

// Candidat : suivre ses candidatures
exports.mesCandidatures = async (req, res) => {
  const liste = await Application.find({ candidat: req.user._id })
    .populate('job', 'titre entreprise lieu typeContrat')
    .sort({ createdAt: -1 });
  res.json(liste);
};

// Recruteur : candidatures reçues pour une de ses offres
exports.candidaturesOffre = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Offre introuvable' });
    if (job.recruteur.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Cette offre ne vous appartient pas' });
    }
    const liste = await Application.find({ job: job._id })
      .populate('candidat', 'nom email profil')
      .sort({ createdAt: -1 });
    res.json(liste);
  } catch (err) {
    res.status(400).json({ message: 'ID invalide' });
  }
};

// Recruteur : changer le statut
exports.changerStatut = async (req, res) => {
  try {
    const { statut } = req.body;
    const valides = Application.schema.path('statut').enumValues;
    if (!valides.includes(statut)) {
      return res.status(400).json({ message: `Statut invalide. Valeurs : ${valides.join(', ')}` });
    }
    const candidature = await Application.findById(req.params.id).populate('job');
    if (!candidature) return res.status(404).json({ message: 'Candidature introuvable' });
    if (candidature.job.recruteur.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Accès interdit' });
    }
    candidature.statut = statut;
    await candidature.save();
    res.json({ _id: candidature._id, statut: candidature.statut });
  } catch (err) {
    res.status(400).json({ message: 'ID invalide' });
  }
};
