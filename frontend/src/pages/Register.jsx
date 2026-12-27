import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nom: '', email: '', password: '', role: 'candidat', entreprise: '' });
  const [erreur, setErreur] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setErreur(err.response?.data?.message || "Erreur d'inscription");
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Inscription</h2>
      {erreur && <p className="erreur">{erreur}</p>}
      <input name="nom" placeholder="Nom" required onChange={change} />
      <input name="email" type="email" placeholder="Email" required onChange={change} />
      <input name="password" type="password" placeholder="Mot de passe (6 caractères min.)" minLength={6} required onChange={change} />
      <select name="role" value={form.role} onChange={change}>
        <option value="candidat">Candidat</option>
        <option value="recruteur">Recruteur</option>
      </select>
      {form.role === 'recruteur' && (
        <input name="entreprise" placeholder="Nom de l'entreprise" required onChange={change} />
      )}
      <button type="submit">Créer mon compte</button>
    </form>
  );
}
