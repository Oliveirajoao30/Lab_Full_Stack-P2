import { useState, useEffect } from 'react';
import { getCarros, createCarro, updateCarro, deleteCarro } from '../services/carro.service';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';

const empty = { marca: '', modelo: '', ano: '', preco: '', cor: '' };

export default function CarrosPage() {
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [carros, setCarros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(empty);

  useEffect(() => { fetchCarros(); }, []);

  async function fetchCarros() {
    try {
      const res = await getCarros();
      setCarros(res.data);
    } catch {
      addToast('Erro ao carregar carros', 'error');
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditId(null);
    setForm(empty);
    setModal(true);
  }

  function openEdit(c) {
    setEditId(c._id);
    setForm({ marca: c.marca, modelo: c.modelo, ano: c.ano, preco: c.preco, cor: c.cor ?? '' });
    setModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editId) {
        await updateCarro(editId, form);
        addToast('Carro atualizado com sucesso');
      } else {
        await createCarro(form);
        addToast('Carro cadastrado com sucesso');
      }
      setModal(false);
      fetchCarros();
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao salvar', 'error');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Deseja excluir este carro?')) return;
    try {
      await deleteCarro(id);
      addToast('Carro excluído com sucesso');
      setCarros(prev => prev.filter(c => c._id !== id));
    } catch {
      addToast('Erro ao excluir carro', 'error');
    }
  }

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Carros</h1>
        {isAuthenticated && (
          <button onClick={openCreate} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
            + Novo carro
          </button>
        )}
      </div>

      {loading ? <Spinner /> : carros.length === 0 ? (
        <p className="text-slate-400 text-center py-16">Nenhum carro cadastrado.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {['Marca', 'Modelo', 'Ano', 'Preço (R$)', 'Cor', 'Ações'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {carros.map(c => (
                <tr key={c._id} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-3 text-sm text-slate-800 font-medium">{c.marca}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{c.modelo}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{c.ano}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{Number(c.preco).toLocaleString('pt-BR')}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{c.cor || '—'}</td>
                  <td className="px-4 py-3 text-sm">
                    {isAuthenticated && (
                      <div className="flex gap-3">
                        <button onClick={() => openEdit(c)} className="text-indigo-600 hover:text-indigo-800 text-xs font-medium">Editar</button>
                        <button onClick={() => handleDelete(c._id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Excluir</button>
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
            <h2 className="text-lg font-semibold text-slate-800 mb-4">{editId ? 'Editar Carro' : 'Novo Carro'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              {[
                { name: 'marca', label: 'Marca', placeholder: 'Ex: Toyota' },
                { name: 'modelo', label: 'Modelo', placeholder: 'Ex: Corolla' },
                { name: 'cor', label: 'Cor', placeholder: 'Ex: Prata', required: false },
              ].map(f => (
                <div key={f.name}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{f.label}{f.required === false ? ' (opcional)' : ''}</label>
                  <input name={f.name} value={form[f.name]} onChange={handle} required={f.required !== false}
                    placeholder={f.placeholder}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Ano</label>
                  <input type="number" name="ano" value={form.ano} onChange={handle} required min={1900} max={2100}
                    placeholder="2024"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Preço (R$)</label>
                  <input type="number" name="preco" value={form.preco} onChange={handle} required min={0}
                    placeholder="0"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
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
