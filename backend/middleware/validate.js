// Valide req.body avec un schéma zod et ne garde que les champs attendus
module.exports = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body ?? {});
  if (!r.success) {
    const message = r.error.issues
      .map((i) => (i.path.length ? `${i.path.join('.')} : ` : '') + i.message)
      .join(' ; ');
    return res.status(400).json({ message });
  }
  req.body = r.data;
  next();
};
