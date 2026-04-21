import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { Users, Shield, AlertCircle, TrendingUp, Filter, Trash2, Edit2, Play, Pause } from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminPanel() {
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalDeliveries: 0, activeDrivers: 0 });
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    const q = query(collection(db, 'deliveries'));
    return onSnapshot(q, (snapshot) => {
      setDeliveries(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const delQ = query(collection(db, 'deliveries'));
    const unsubscribeDel = onSnapshot(delQ, (snapshot) => {
      setStats({
        totalDeliveries: snapshot.size,
        activeDrivers: users.filter(u => u.role === 'driver').length
      });
    });

    return () => {
      unsubscribe();
      unsubscribeDel();
    };
  }, [users]);

  const toggleRole = async (userId: string, currentRole: string) => {
    const roles: ('admin' | 'driver' | 'client')[] = ['admin', 'driver', 'client'];
    const nextRole = roles[(roles.indexOf(currentRole as any) + 1) % roles.length];
    await updateDoc(doc(db, 'users', userId), { role: nextRole });
  };

  const toggleStatus = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
    await updateDoc(doc(db, 'users', userId), { status: nextStatus });
  };

  const deleteDelivery = async (id: string) => {
    await deleteDoc(doc(db, 'deliveries', id));
  };

  const filteredUsers = users.filter(user => {
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || (user.status || 'active') === statusFilter;
    return matchesRole && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="glass-card">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 glass flex-center bg-indigo-500/10 text-indigo-400 rounded-xl"><TrendingUp className="w-6 h-6"/></div>
            <h3 className="font-bold text-slate-500 text-[10px] uppercase tracking-[0.2em]">Fluxo Total</h3>
          </div>
          <p className="text-5xl font-black text-white">{stats.totalDeliveries}</p>
          <div className="mt-4 text-[10px] font-mono text-slate-500 tracking-widest uppercase">Unidades Processadas</div>
        </div>
        
        <div className="glass-card">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 glass flex-center bg-emerald-500/10 text-emerald-400 rounded-xl"><Users className="w-6 h-6"/></div>
            <h3 className="font-bold text-slate-500 text-[10px] uppercase tracking-[0.2em]">Recursos Humanos</h3>
          </div>
          <p className="text-5xl font-black text-white">{users.filter(u => u.role === 'driver').length}</p>
          <div className="mt-4 text-[10px] font-mono text-slate-500 tracking-widest uppercase">Operadores em Rota</div>
        </div>

        <div className="glass-card">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 glass flex-center bg-orange-500/10 text-orange-400 rounded-xl"><Shield className="w-6 h-6"/></div>
            <h3 className="font-bold text-slate-500 text-[10px] uppercase tracking-[0.2em]">Automação Python</h3>
          </div>
          <div className="space-y-3">
             <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>STATUS DO GERADOR</span>
                <span className="text-emerald-400 animate-pulse">ATIVA</span>
             </div>
             <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>CICLO DE MOVIMENTO</span>
                <span className="text-indigo-400">10S</span>
             </div>
             <div className="h-1 bg-white/5 rounded-full overflow-hidden mt-4">
                <motion.div 
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="h-full bg-indigo-500" 
                />
             </div>
          </div>
        </div>
      </div>

      <section className="glass overflow-hidden shadow-2xl">
        <header className="p-8 border-b border-white/5 bg-white/5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <h2 className="text-2xl font-black flex items-center gap-4 text-white">
              <div className="w-10 h-10 glass flex-center bg-white/10"><Users className="w-5 h-5 text-indigo-400" /></div>
              Controle de Operadores
            </h2>
            
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 glass px-4 py-2 rounded-xl">
                <Filter className="w-4 h-4 text-slate-500" />
                <select 
                  value={roleFilter} 
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-transparent text-[10px] font-mono text-slate-300 border-none focus:ring-0 uppercase tracking-widest cursor-pointer"
                >
                  <option value="all" className="bg-slate-900">Todos os Cargos</option>
                  <option value="admin" className="bg-slate-900">Admin</option>
                  <option value="driver" className="bg-slate-900">Entregador</option>
                  <option value="client" className="bg-slate-900">Cliente</option>
                </select>
              </div>

              <div className="flex items-center gap-2 glass px-4 py-2 rounded-xl">
                <Shield className="w-4 h-4 text-slate-500" />
                <select 
                  value={statusFilter} 
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-transparent text-[10px] font-mono text-slate-300 border-none focus:ring-0 uppercase tracking-widest cursor-pointer"
                >
                  <option value="all" className="bg-slate-900">Todos os Status</option>
                  <option value="active" className="bg-slate-900">Ativo</option>
                  <option value="inactive" className="bg-slate-900">Inativo</option>
                </select>
              </div>

              <div className="h-8 w-px bg-white/10 hidden md:block"></div>
              
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                 <span className="text-[10px] font-mono uppercase text-slate-400 tracking-widest">Sistema Ativo</span>
              </div>
            </div>
          </div>
        </header>
        
        <table className="glass-table">
          <thead>
            <tr>
              <th>OPERADOR</th>
              <th>PROTOCOLO / EMAIL</th>
              <th>AUTORIDADE</th>
              <th>STATUS</th>
              <th className="text-right">AÇÕES</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                <td className="font-bold text-white text-lg">{user.name}</td>
                <td className="hex-id">{user.email}</td>
                <td>
                  <span className={`status-badge ${
                    user.role === 'admin' ? 'bg-purple-500/20 text-purple-300' :
                    user.role === 'driver' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-500/20 text-slate-400'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${
                    (user.status || 'active') === 'active' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                  }`}>
                    {user.status || 'active'}
                  </span>
                </td>
                <td className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => toggleStatus(user.id, user.status || 'active')}
                      className={`p-3 glass hover:bg-white/10 rounded-xl transition-all ${
                        (user.status || 'active') === 'active' ? 'text-red-400' : 'text-emerald-400'
                      }`}
                      title={(user.status || 'active') === 'active' ? "Desativar Usuário" : "Ativar Usuário"}
                    >
                      {(user.status || 'active') === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={() => toggleRole(user.id, user.role)}
                      className="p-3 glass hover:bg-white/10 rounded-xl transition-all"
                      title="Alternar Cargo"
                    >
                      <Edit2 className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
