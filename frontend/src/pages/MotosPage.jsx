import { useState, useEffect } from 'react';
import { getMotos, createMoto, updateMoto, deleteMoto } from '../services/moto.service';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';

const empty = { marca: '', modelo: '', ano: '', cilindrada: '', preco: '' };

export default function MotosPage() {
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [motos, setMotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(empty);

  useEffect(() => { fetchMotos(); }, []);

  async function fetchMotos() {
    try {
      const res = await getMotos();
      setMotos(res.data);
    } catch {
      addToast('Erro ao carregar motos', 'error');
    } finally {
      setLoading(false);
    }
  }

  function openCreate() { setEditId(null); setForm(empty); setModal(true); }

  function openEdit(m) {
    setEditId(m._id);
    setForm({ marca: m.marca, modelo: m.modelo, ano: m.ano, cilindrada: m.cilindrada, preco: m.preco });
    setModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editId) {
        await updateMoto(editId, form);
        addToast('Moto atualizada com sucesso');
      } else {
        await createMoto(form);
        addToast('Moto cadastrada com sucesso');
      }
      setModal(false);
      fetchMotos();
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao salvar', 'error');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Deseja excluir esta moto?')) return;
    try {
      await deleteMoto(id);
      addToast('Moto excluída com sucesso');
      setMotos(prev => prev.filter(m => m._id !== id));
    } catch {
      addToast('Erro ao excluir moto', 'error');
    }
  }

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Motos</h1>
        {isAuthenticated && (
          <button onClick={openCreate} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
            + Nova moto
          </button>
        )}
      </div>

      {loading ? <Spinner /> : motos.length === 0 ? (
        <p className="text-slate-400 text-center py-16">Nenhuma moto cadastrada.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {['Marca', 'Modelo', 'Ano', 'Cilindrada', 'Preço (R$)', 'Ações'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {motos.map(m => (
                <tr key={m._id} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-3 text-sm text-slate-800 font-medium">{m.marca}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{m.modelo}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{m.ano}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{m.cilindrada} cc</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{Number(m.preco).toLocaleString('pt-BR')}</td>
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
            <h2 className="text-lg font-semibold text-slate-800 mb-4">{editId ? 'Editar Moto' : 'Nova Moto'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              {[
                { name: 'marca', label: 'Marca', placeholder: 'Ex: Honda' },
                { name: 'modelo', label: 'Modelo', placeholder: 'Ex: CB 500' },
              ].map(f => (
                <div key={f.name}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{f.label}</label>
                  <input name={f.name} value={form[f.name]} onChange={handle} required placeholder={f.placeholder}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
              ))}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { name: 'ano', label: 'Ano', min: 1900, max: 2100, placeholder: '2024' },
                  { name: 'cilindrada', label: 'Cilindrada', min: 50, placeholder: '500' },
                  { name: 'preco', label: 'Preço (R$)', min: 0, placeholder: '0' },
                ].map(f => (
                  <div key={f.name}>
                    <label className="block text-sm font-medium text-slate-700 mb-1">{f.label}</label>
                    <input type="number" name={f.name} value={form[f.name]} onChange={handle} required
                      min={f.min} max={f.max} placeholder={f.placeholder}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                  </div>
                ))}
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
