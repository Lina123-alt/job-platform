import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [lettre, setLettre] = useState('');
  const [cv, setCv] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get(`/jobs/${id}`).then((r) => setJob(r.data)).catch(() => setJob(false));
  }, [id]);

  const postuler = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('lettreMotivation', lettre);
    if (cv) fd.append('cv', cv);
    try {
      await api.post(`/jobs/${id}/apply`, fd);
      setMessage('Candidature envoyée !');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Erreur');
    }
  };

  if (job === false) return <p>Offre introuvable.</p>;
  if (!job) return <p>Chargement...</p>;

  return (
    <div className="card">
      <h1>{job.titre}</h1>
      <p><strong>{job.entreprise}</strong> · {job.lieu} · {job.typeContrat} {job.salaire && `· ${job.salaire}`}</p>
      <p>{job.description}</p>

      {!user && <p><Link to="/login">Connectez-vous</Link> pour postuler.</p>}
      {user?.role === 'candidat' && (
        <form className="form" onSubmit={postuler}>
          <h3>Postuler</h3>
          <textarea placeholder="Lettre de motivation" value={lettre} onChange={(e) => setLettre(e.target.value)} />
          <label>CV (facultatif si déjà déposé dans votre profil)
            <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setCv(e.target.files[0])} />
          </label>
          <button type="submit">Envoyer ma candidature</button>
          {message && <p>{message}</p>}
        </form>
      )}
    </div>
  );
}
