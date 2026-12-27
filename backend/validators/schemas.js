const { z } = require('zod');

const contrats = ['CDI', 'CDD', 'Stage', 'Freelance'];

exports.registerSchema = z.object({
  nom: z.string().trim().min(2, 'Nom trop court').max(80),
  email: z.string().trim().toLowerCase().email('Email invalide').max(120),
  password: z.string().min(8, 'Mot de passe : 8 caractères minimum').max(100),
  role: z.enum(['candidat', 'recruteur']).default('candidat'),
  entreprise: z.string().trim().max(120).optional()
}).refine((d) => d.role !== 'recruteur' || d.entreprise, {
  message: 'Le nom de l\'entreprise est obligatoire pour un recruteur',
  path: ['entreprise']
});

exports.loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(120),
  password: z.string().min(1).max(100)
});

exports.jobSchema = z.object({
  titre: z.string().trim().min(3, 'Titre trop court').max(120),
  description: z.string().trim().min(10, 'Description trop courte').max(5000),
  lieu: z.string().trim().max(100).optional(),
  typeContrat: z.enum(contrats).default('CDI'),
  salaire: z.string().trim().max(50).optional()
});
exports.jobUpdateSchema = exports.jobSchema.partial();

exports.applySchema = z.object({
  lettreMotivation: z.string().trim().max(3000).optional()
});

exports.statusSchema = z.object({
  statut: z.enum(['en attente', 'en cours', 'accepté', 'refusé'])
});

exports.profileSchema = z.object({
  nom: z.string().trim().min(2).max(80).optional(),
  entreprise: z.string().trim().max(120).optional(),
  titre: z.string().trim().max(120).optional(),
  experience: z.string().trim().max(3000).optional(),
  competences: z.union([
    z.array(z.string().trim().max(50)).max(30),
    z.string().max(500)
  ]).optional()
});
