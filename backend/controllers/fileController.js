const path = require('path');
const fs = require('fs');
const Application = require('../models/Application');

// Accès au CV : le candidat propriétaire, ou le recruteur de l'offre concernée
exports.getCV = async (req, res) => {
  const nom = path.basename(req.params.filename); // bloque ../
  const relatif = `uploads/cv/${nom}`;
  const fichier = path.resolve(__dirname, '..', relatif);
  const moi = req.user._id.toString();

  let autorise = req.user.profil?.cv === relatif;
  if (!autorise) {
    const candidatures = await Application.find({ cv: relatif }).populate('job', 'recruteur');
    autorise = candidatures.some(
      (c) => c.candidat.toString() === moi || c.job?.recruteur?.toString() === moi
    );
  }
  if (!autorise) return res.status(403).json({ message: 'Accès interdit à ce CV' });
  if (!fs.existsSync(fichier)) return res.status(404).json({ message: 'Fichier introuvable' });
  res.sendFile(fichier);
};
