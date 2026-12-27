const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const storage = multer.diskStorage({
  destination: 'uploads/cv',
  filename: (req, file, cb) => {
    // Nom aléatoire : évite les collisions et les noms devinables
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, crypto.randomBytes(16).toString('hex') + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (['.pdf', '.doc', '.docx'].includes(ext)) return cb(null, true);
  cb(new Error('Format refusé : PDF, DOC ou DOCX uniquement'));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// Renvoie une erreur JSON propre au lieu de planter
exports.uploadCV = (req, res, next) => {
  upload.single('cv')(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
  });
};
