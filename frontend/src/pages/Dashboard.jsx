import { useAuth } from '../context/AuthContext';
import CandidatDashboard from './CandidatDashboard';
import RecruteurDashboard from './RecruteurDashboard';

export default function Dashboard() {
  const { user } = useAuth();
  return user.role === 'recruteur' ? <RecruteurDashboard /> : <CandidatDashboard />;
}
