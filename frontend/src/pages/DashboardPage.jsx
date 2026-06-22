import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const cards = [
  { to: '/carros', label: 'Carros', desc: 'Gerencie o cadastro de veículos', color: 'bg-blue-50 border-blue-200 text-blue-700' },
  { to: '/motos', label: 'Motos', desc: 'Gerencie o cadastro de motocicletas', color: 'bg-purple-50 border-purple-200 text-purple-700' },
  { to: '/marcas-roupa', label: 'Marcas de Roupa', desc: 'Gerencie marcas de moda e vestuário', color: 'bg-pink-50 border-pink-200 text-pink-700' },
  { to: '/usuarios', label: 'Usuários', desc: 'Gerencie usuários do sistema (requer login)', color: 'bg-green-50 border-green-200 text-green-700', auth: true },
];

export default function DashboardPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Bem-vindo ao Lab Full Stack</h1>
        <p className="text-slate-500 mt-2 text-sm">
          {isAuthenticated
            ? 'Você está autenticado. Acesse todas as funcionalidades abaixo.'
            : 'Faça login para acessar as operações de escrita e área de usuários.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(card => (
          <Link
            key={card.to}
            to={card.to}
            className={`border rounded-xl p-5 hover:shadow-md transition group ${card.color}`}
          >
            <div className="font-semibold text-base mb-1 group-hover:underline">{card.label}</div>
            <div className="text-xs opacity-70">{card.desc}</div>
            {card.auth && !isAuthenticated && (
              <div className="mt-3 text-xs font-medium opacity-60">🔒 Login necessário</div>
            )}
          </Link>
        ))}
      </div>

      {!isAuthenticated && (
        <div className="mt-8 p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-sm text-indigo-700">
          <strong>Dica:</strong> Faça{' '}
          <Link to="/login" className="underline font-medium">login</Link> ou{' '}
          <Link to="/register" className="underline font-medium">crie uma conta</Link>{' '}
          para cadastrar, editar e remover itens.
        </div>
      )}
    </div>
  );
}
