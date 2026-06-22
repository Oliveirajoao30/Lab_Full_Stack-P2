import { useState, useEffect } from 'react';
import { getMarcas, createMarca, updateMarca, deleteMarca } from '../services/marcaRoupa.service';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';

const empty = { nome: '', pais: '', segmento: 'casual', ativa: true };

const SEGMENTOS = ['luxo', 'casual', 'esportivo', 'outro'];

export default function MarcasRoupaPage() {
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [marcas, setMarcas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(empty);

  useEffect(() => { fetchMarcas(); }, []);

  async function fetchMarcas() {
    try {
      const res = await getMarcas();
      setMarcas(res.data);
    } catch {
      addToast('Erro ao carregar marcas', 'error');
    } finally {
      setLoading(false);
    }
  }

  function openCreate() { setEditId(null); setForm(empty); setModal(true); }

  function openEdit(m) {
    setEditId(m._id);
    setForm({ nome: m.nome, pais: m.pais, segmento: m.segmento, ativa: m.ativa });
    setModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editId) {
        await updateMarca(editId, form);
        addToast('Marca atualizada com sucesso');
      } else {
        await createMarca(form);
        addToast('Marca cadastrada com sucesso');
      }
      setModal(false);
      fetchMarcas();
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao salvar', 'error');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Deseja excluir esta marca?')) return;
    try {
      await deleteMarca(id);
      addToast('Marca excluída com sucesso');
      setMarcas(prev => prev.filter(m => m._id !== id));
    } catch {
      addToast('Erro ao excluir marca', 'error');
    }
  }

  const handle = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(f => ({ ...f, [e.target.name]: val }));
  };

  const badgeColor = (seg) => ({
    luxo: 'bg-yellow-100 text-yellow-800',
    casual: 'bg-blue-100 text-blue-800',
    esportivo: 'bg-green-100 text-green-800',
    outro: 'bg-slate-100 text-slate-700',
  }[seg] ?? 'bg-slate-100 text-slate-700');

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Marcas de Roupa</h1>
        {isAuthenticated && (
          <button onClick={openCreate} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
            + Nova marca
          </button>
        )}
      </div>

      {loading ? <Spinner /> : marcas.length === 0 ? (
        <p className="text-slate-400 text-center py-16">Nenhuma marca cadastrada.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {['Nome', 'País', 'Segmento', 'Status', 'Ações'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {marcas.map(m => (
                <tr key={m._id} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-3 text-sm text-slate-800 font-medium">{m.nome}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{m.pais}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${badgeColor(m.segmento)}`}>{m.segmento}</span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${m.ativa ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                      {m.ativa ? 'Ativa' : 'Inativa'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {isAuthenticated && (
                      <div className="flex gap-3">
                        <button onClick={() => openEdit(m)} className="text-indigo-600 hover:text-indigo-800 text-xs font-medium">Editar</button>
                        <button onClick={() => handleDelete(m._id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Excluir</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-40 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">{editId ? 'Editar Marca' : 'Nova Marca'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome</label>
                <input name="nome" value={form.nome} onChange={handle} required placeholder="Ex: Zara"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">País de origem</label>
                <input name="pais" value={form.pais} onChange={handle} required placeholder="Ex: Espanha"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Segmento</label>
                <select name="segmento" value={form.segmento} onChange={handle}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
                  {SEGMENTOS.map(s => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="ativa" name="ativa" checked={form.ativa} onChange={handle}
                  className="w-4 h-4 accent-indigo-600" />
                <label htmlFor="ativa" className="text-sm font-medium text-slate-700">Marca ativa</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
                  {editId ? 'Salvar' : 'Criar'}
                </button>
                <button type="button" onClick={() => setModal(false)} className="flex-1 border border-slate-300 text-slate-600 py-2 rounded-lg hover:bg-slate-50 transition text-sm">
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
