import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-700 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-bold text-lg tracking-tight hover:text-indigo-200 transition">
          Lab Full Stack
        </Link>
        <div className="flex items-center gap-1 sm:gap-4 text-sm">
          <Link to="/carros" className="px-2 py-1 rounded hover:bg-indigo-600 transition">Carros</Link>
          <Link to="/motos" className="px-2 py-1 rounded hover:bg-indigo-600 transition">Motos</Link>
          <Link to="/marcas-roupa" className="px-2 py-1 rounded hover:bg-indigo-600 transition hidden sm:block">Marcas</Link>
          {isAuthenticated && (
            <Link to="/usuarios" className="px-2 py-1 rounded hover:bg-indigo-600 transition hidden sm:block">Usuários</Link>
          )}
          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              className="ml-2 bg-white text-indigo-700 px-3 py-1 rounded-lg font-medium hover:bg-indigo-50 transition text-xs"
            >
              Sair
            </button>
          ) : (
            <Link
              to="/login"
              className="ml-2 bg-white text-indigo-700 px-3 py-1 rounded-lg font-medium hover:bg-indigo-50 transition text-xs"
            >
              Entrar
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
