const escapeRegex = require('../utils/escapeRegex');
const Job = require('../models/Job');

// Liste publique avec recherche et filtres
exports.getJobs = async (req, res) => {
  try {
    const { q, lieu, typeContrat, page = 1, limit = 10 } = req.query;
    const filtre = {};
    if (q) {
      filtre.$or = [
        { titre: { $regex: escapeRegex(q), $options: 'i' } },
        { description: { $regex: escapeRegex(q), $options: 'i' } },
        { entreprise: { $regex: escapeRegex(q), $options: 'i' } }
      ];
    }
    if (lieu) filtre.lieu = { $regex: escapeRegex(lieu), $options: 'i' };
    if (typeContrat) filtre.typeContrat = String(typeContrat);

    const total = await Job.countDocuments(filtre);
    const jobs = await Job.find(filtre)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Math.min(Number(limit) || 10, 50));
    res.json({ total, page: Number(page), jobs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruteur', 'nom entreprise');
    if (!job) return res.status(404).json({ message: 'Offre introuvable' });
    res.json(job);
  } catch (err) {
    res.status(400).json({ message: 'ID invalide' });
  }
};

exports.createJob = async (req, res) => {
  try {
    const { titre, description, lieu, typeContrat, salaire } = req.body;
    const job = await Job.create({
      titre, description, lieu, typeContrat, salaire,
      entreprise: req.user.entreprise || req.body.entreprise,
      recruteur: req.user._id
    });
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Seul le recruteur propriétaire peut modifier ou supprimer
const chargerOffrePossedee = async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404).json({ message: 'Offre introuvable' });
    return null;
  }
  if (job.recruteur.toString() !== req.user._id.toString()) {
    res.status(403).json({ message: 'Cette offre ne vous appartient pas' });
    return null;
  }
  return job;
};

exports.updateJob = async (req, res) => {
  try {
    const job = await chargerOffrePossedee(req, res);
    if (!job) return;
    const champs = ['titre', 'description', 'lieu', 'typeContrat', 'salaire'];
    champs.forEach((c) => { if (req.body[c] !== undefined) job[c] = req.body[c]; });
    await job.save();
    res.json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await chargerOffrePossedee(req, res);
    if (!job) return;
    await job.deleteOne();
    res.json({ message: 'Offre supprimée' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.mesOffres = async (req, res) => {
  const jobs = await Job.find({ recruteur: req.user._id }).sort({ createdAt: -1 });
  res.json(jobs);
};
