exports.notFound = (req, res) =>
  res.status(404).json({ message: `Route introuvable : ${req.method} ${req.originalUrl}` });

// Express 5 transmet automatiquement les erreurs des fonctions async ici
exports.errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'CastError') { status = 400; message = 'Identifiant invalide'; }
  if (err.name === 'ValidationError') status = 400;
  if (err.code === 11000) { status = 400; message = 'Valeur déjà utilisée'; }
  if (status === 500) {
    console.error(err);
    message = 'Erreur interne du serveur';
  }
  res.status(status).json({ message });
};
