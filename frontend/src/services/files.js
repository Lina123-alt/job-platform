import api from './api';

// Récupère le CV avec le token JWT puis l'ouvre dans un nouvel onglet
export async function ouvrirCV(chemin) {
  const fenetre = window.open('', '_blank');
  try {
    const nom = chemin.split('/').pop();
    const { data } = await api.get(`/files/cv/${nom}`, { responseType: 'blob' });
    fenetre.location = URL.createObjectURL(data);
  } catch {
    fenetre.close();
    alert('Accès au CV impossible.');
  }
}
