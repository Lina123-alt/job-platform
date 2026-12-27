import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [filtres, setFiltres] = useState({ q: '', lieu: '', typeContrat: '' });

  const charger = async () => {
    const params = Object.fromEntries(Object.entries(filtres).filter(([, v]) => v));
    const { data } = await api.get('/jobs', { params });
    setJobs(data.jobs);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { charger(); }, []);

  return (
    <div>
      <h1>Offres d'emploi</h1>
      <form className="filtres" onSubmit={(e) => { e.preventDefault(); charger(); }}>
        <input placeholder="Mot-clé" onChange={(e) => setFiltres({ ...filtres, q: e.target.value })} />
        <input placeholder="Ville" onChange={(e) => setFiltres({ ...filtres, lieu: e.target.value })} />
        <select onChange={(e) => setFiltres({ ...filtres, typeContrat: e.target.value })}>
          <option value="">Tous contrats</option>
          <option>CDI</option><option>CDD</option><option>Stage</option><option>Freelance</option>
        </select>
        <button type="submit">Rechercher</button>
      </form>

      {jobs.length === 0 && <p>Aucune offre trouvée.</p>}
      {jobs.map((j) => (
        <div className="card" key={j._id}>
          <h3><Link to={`/jobs/${j._id}`}>{j.titre}</Link></h3>
          <p>{j.entreprise} · {j.lieu} · {j.typeContrat} {j.salaire && `· ${j.salaire}`}</p>
        </div>
      ))}
    </div>
  );
}
