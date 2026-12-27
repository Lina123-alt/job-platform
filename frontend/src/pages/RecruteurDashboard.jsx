import { useEffect, useState } from 'react';
import api from '../services/api';
import { ouvrirCV } from '../services/files';

const STATUTS = ['en attente', 'en cours', 'accepté', 'refusé'];
const vide = { titre: '', description: '', lieu: '', typeContrat: 'CDI', salaire: '' };

export default function RecruteurDashboard() {
  const [offres, setOffres] = useState([]);
  const [form, setForm] = useState(vide);
  const [ouverte, setOuverte] = useState(null);
  const [candidatures, setCandidatures] = useState([]);
  const [msg, setMsg] = useState('');

  const charger = () => api.get('/jobs/mine').then(({ data }) => setOffres(data));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { charger(); }, []);

  const publier = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs', form);
      setForm(vide);
      setMsg('Offre publiée.');
      charger();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Erreur');
    }
  };

  const supprimer = async (id) => {
    if (!window.confirm('Supprimer cette offre ?')) return;
    await api.delete(`/jobs/${id}`);
    if (ouverte === id) setOuverte(null);
    charger();
  };

  const voirCandidats = async (id) => {
    if (ouverte === id) return setOuverte(null);
    const { data } = await api.get(`/jobs/${id}/applications`);
    setCandidatures(data);
    setOuverte(id);
  };

  const changerStatut = async (appId, statut) => {
    await api.put(`/applications/${appId}/status`, { statut });
    setCandidatures(candidatures.map((c) => (c._id === appId ? { ...c, statut } : c)));
  };

  return (
    <div>
      <h1>Espace recruteur</h1>
      {msg && <p>{msg}</p>}

      <form className="card form" onSubmit={publier}>
        <h3>Publier une offre</h3>
        <input placeholder="Titre" required value={form.titre}
          onChange={(e) => setForm({ ...form, titre: e.target.value })} />
        <textarea placeholder="Description" required value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input placeholder="Ville" value={form.lieu}
          onChange={(e) => setForm({ ...form, lieu: e.target.value })} />
        <select value={form.typeContrat} onChange={(e) => setForm({ ...form, typeContrat: e.target.value })}>
          <option>CDI</option><option>CDD</option><option>Stage</option><option>Freelance</option>
        </select>
        <input placeholder="Salaire" value={form.salaire}
          onChange={(e) => setForm({ ...form, salaire: e.target.value })} />
        <button type="submit">Publier</button>
      </form>

      <h3>Mes offres</h3>
      {offres.length === 0 && <p>Aucune offre publiée.</p>}
      {offres.map((o) => (
        <div className="card" key={o._id}>
          <strong>{o.titre}</strong> · {o.lieu} · {o.typeContrat}
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => voirCandidats(o._id)}>
              {ouverte === o._id ? 'Masquer' : 'Voir les candidats'}
            </button>
            <button className="btn" style={{ background: '#b00020' }} onClick={() => supprimer(o._id)}>Supprimer</button>
          </div>

          {ouverte === o._id && (
            <div style={{ marginTop: 12 }}>
              {candidatures.length === 0 && <p>Aucune candidature reçue.</p>}
              {candidatures.map((c) => (
                <div key={c._id} style={{ borderTop: '1px solid #eee', padding: '8px 0' }}>
                  <strong>{c.candidat?.nom}</strong> ({c.candidat?.email})
                  {c.candidat?.profil?.titre && <> · {c.candidat.profil.titre}</>}
                  <p style={{ margin: '4px 0' }}>{c.lettreMotivation}</p>
                  <button type="button" className="lien" onClick={() => ouvrirCV(c.cv)}>Voir le CV</button>
                  {' · '}
                  <select value={c.statut} onChange={(e) => changerStatut(c._id, e.target.value)}>
                    {STATUTS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
