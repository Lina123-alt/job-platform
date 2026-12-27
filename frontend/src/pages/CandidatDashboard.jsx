import { useEffect, useState } from 'react';
import api from '../services/api';
import { ouvrirCV } from '../services/files';

const couleurs = { 'en attente': '#b26a00', 'en cours': '#1565c0', 'accepté': '#2e7d32', 'refusé': '#b00020' };

export default function CandidatDashboard() {
  const [profil, setProfil] = useState({ titre: '', competences: '', experience: '' });
  const [cvActuel, setCvActuel] = useState('');
  const [cv, setCv] = useState(null);
  const [candidatures, setCandidatures] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/users/me').then(({ data }) => {
      setProfil({
        titre: data.profil?.titre || '',
        competences: (data.profil?.competences || []).join(', '),
        experience: data.profil?.experience || ''
      });
      setCvActuel(data.profil?.cv || '');
    });
    api.get('/applications/me').then(({ data }) => setCandidatures(data));
  }, []);

  const sauver = async (e) => {
    e.preventDefault();
    try {
      await api.put('/users/me', profil);
      setMsg('Profil enregistré.');
    } catch {
      setMsg('Erreur lors de l\'enregistrement.');
    }
  };

  const deposerCV = async (e) => {
    e.preventDefault();
    if (!cv) return setMsg('Choisissez un fichier.');
    const fd = new FormData();
    fd.append('cv', cv);
    try {
      const { data } = await api.post('/users/me/cv', fd);
      setCvActuel(data.cv);
      setMsg('CV déposé.');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Erreur lors du dépôt');
    }
  };

  return (
    <div>
      <h1>Espace candidat</h1>
      {msg && <p>{msg}</p>}

      <form className="card form" onSubmit={sauver}>
        <h3>Mon profil</h3>
        <input placeholder="Titre (ex : Développeur web)" value={profil.titre}
          onChange={(e) => setProfil({ ...profil, titre: e.target.value })} />
        <input placeholder="Compétences (séparées par des virgules)" value={profil.competences}
          onChange={(e) => setProfil({ ...profil, competences: e.target.value })} />
        <textarea placeholder="Expérience" value={profil.experience}
          onChange={(e) => setProfil({ ...profil, experience: e.target.value })} />
        <button type="submit">Enregistrer</button>
      </form>

      <form className="card form" onSubmit={deposerCV}>
        <h3>Mon CV</h3>
        {cvActuel
          ? <p>CV actuel : <button type="button" className="lien" onClick={() => ouvrirCV(cvActuel)}>voir le fichier</button></p>
          : <p>Aucun CV déposé.</p>}
        <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setCv(e.target.files[0])} />
        <button type="submit">Déposer le CV</button>
      </form>

      <div className="card">
        <h3>Mes candidatures</h3>
        {candidatures.length === 0 && <p>Aucune candidature pour le moment.</p>}
        {candidatures.map((c) => (
          <p key={c._id}>
            <strong>{c.job?.titre || 'Offre supprimée'}</strong> ({c.job?.entreprise}) ·{' '}
            <span style={{ color: couleurs[c.statut], fontWeight: 'bold' }}>{c.statut}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
