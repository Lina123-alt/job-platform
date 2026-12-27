import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [erreur, setErreur] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur de connexion');
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Connexion</h2>
      {erreur && <p className="erreur">{erreur}</p>}
      <input type="email" placeholder="Email" required
        onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input type="password" placeholder="Mot de passe" required
        onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <button type="submit">Se connecter</button>
    </form>
  );
}
