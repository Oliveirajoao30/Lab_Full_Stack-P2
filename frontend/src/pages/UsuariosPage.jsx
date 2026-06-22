import { useState, useEffect } from 'react';
import { getUsuarios, createUsuario, updateUsuario, deleteUsuario } from '../services/usuario.service';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';

const emptyCreate = { nome: '', email: '', senha: '' };
const emptyEdit = { nome: '', email: '' };

export default function UsuariosPage() {
  const { addToast } = useToast();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyCreate);

  useEffect(() => { fetchUsuarios(); }, []);

  async function fetchUsuarios() {
    try {
      const res = await getUsuarios();
      setUsuarios(res.data);
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao carregar usuários', 'error');
    } finally {
      setLoading(false);
    }
  }

  function openCreate() { setEditId(null); setForm(emptyCreate); setModal(true); }

  function openEdit(u) {
    setEditId(u.id);
    setForm({ nome: u.nome, email: u.email });
    setModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editId) {
        await updateUsuario(editId, { nome: form.nome, email: form.email });
        addToast('Usuário atualizado com sucesso');
      } else {
        await createUsuario(form);
        addToast('Usuário cadastrado com sucesso');
      }
      setModal(false);
      fetchUsuarios();
    } catch (err) {
      addToast(err.response?.data?.error || 'Erro ao salvar', 'error');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Deseja excluir este usuário?')) return;
    try {
      await deleteUsuario(id);
      addToast('Usuário excluído com sucesso');
      setUsuarios(prev => prev.filter(u => u.id !== id));
    } catch {
      addToast('Erro ao excluir usuário', 'error');
    }
  }

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Usuários</h1>
          <p className="text-xs text-slate-400 mt-0.5">Área restrita — requer autenticação JWT</p>
        </div>
        <button onClick={openCreate} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-medium">
          + Novo usuário
        </button>
      </div>

      {loading ? <Spinner /> : usuarios.length === 0 ? (
        <p className="text-slate-400 text-center py-16">Nenhum usuário cadastrado.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                {['ID', 'Nome', 'Email', 'Perfil', 'Ações'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {usuarios.map(u => (
                <tr key={u.id} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-3 text-xs text-slate-400">{u.id}</td>
                  <td className="px-4 py-3 text-sm text-slate-800 font-medium">{u.nome}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-3">
                      <button onClick={() => openEdit(u)} className="text-indigo-600 hover:text-indigo-800 text-xs font-medium">Editar</button>
                      <button onClick={() => handleDelete(u.id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Excluir</button>
                    </div>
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
            <h2 className="text-lg font-semibold text-slate-800 mb-4">{editId ? 'Editar Usuário' : 'Novo Usuário'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome</label>
                <input name="nome" value={form.nome} onChange={handle} required placeholder="Nome completo"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input type="email" name="email" value={form.email} onChange={handle} required placeholder="email@exemplo.com"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              {!editId && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
                  <input type="password" name="senha" value={form.senha} onChange={handle} required minLength={6}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                </div>
              )}
              {editId && (
                <p className="text-xs text-slate-400">A senha não é alterada por esta tela.</p>
              )}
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
