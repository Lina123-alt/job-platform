exports.getMe = (req, res) => res.json(req.user);

exports.updateMe = async (req, res) => {
  try {
    const user = req.user;
    const { nom, entreprise, titre, competences, experience } = req.body;
    if (nom) user.nom = nom;
    if (entreprise !== undefined) user.entreprise = entreprise;
    if (titre !== undefined) user.set('profil.titre', titre);
    if (experience !== undefined) user.set('profil.experience', experience);
    if (competences !== undefined) {
      user.set('profil.competences',
        Array.isArray(competences) ? competences : String(competences).split(',').map((s) => s.trim()));
    }
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.uploadCV = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Aucun fichier reçu (champ "cv")' });
    req.user.set('profil.cv', `uploads/cv/${req.file.filename}`);
    await req.user.save();
    res.json({ message: 'CV enregistré', cv: req.user.profil.cv });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
