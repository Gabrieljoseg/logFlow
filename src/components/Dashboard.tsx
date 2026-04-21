import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../App';
import { Package, Search, Plus, MapPin, ArrowRight, Truck, Bike, Car } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

export default function Dashboard({ profile }: { profile: UserProfile | null }) {
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, 'deliveries'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDeliveries(data as any[]);
    });
    return () => unsubscribe();
  }, []);

  const filteredDeliveries = deliveries.filter(d => 
    d.hexId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.productName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tight text-white">Fluxo de Entregas</h1>
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Sistema Live</span>
             </div>
             <p className="text-slate-400 font-medium">Logística autônoma processada por Python.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
            <input 
              type="text" 
              placeholder="Buscar por HEX ID ou Produto..."
              className="glass-input pl-12 w-[350px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </header>

      <div className="glass overflow-hidden shadow-2xl">
        <table className="glass-table">
          <thead>
            <tr>
              <th>ID HEX</th>
              <th>PRODUTO</th>
              <th>ENTREGADOR</th>
              <th>LOCALIDADE</th>
              <th>STATUS</th>
              <th className="text-right">AÇÕES</th>
            </tr>
          </thead>
          <tbody>
            {filteredDeliveries.length > 0 ? filteredDeliveries.map((delivery) => (
              <motion.tr 
                layout
                key={delivery.id}
                onClick={() => navigate(`/tracking/${delivery.hexId}`)}
                className="hover:bg-white/5 cursor-pointer transition-colors"
              >
                <td>
                  <span className="hex-id text-indigo-400 font-bold">#{delivery.hexId}</span>
                </td>
                <td>
                  <div className="font-semibold text-white">{delivery.productName}</div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider">{delivery.category} • {delivery.weight}kg</div>
                </td>
                <td>
                  <div className="flex items-center gap-2 text-slate-300">
                    {delivery.vehicleType === 'motorcycle' ? <Bike className="w-3 h-3 text-orange-500" /> :
                     delivery.vehicleType === 'truck' ? <Truck className="w-3 h-3 text-indigo-500" /> :
                     <Car className="w-3 h-3 text-emerald-500" />}
                    {delivery.driverName}
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-2 text-slate-300">
                    <MapPin className="w-3 h-3 text-red-500" />
                    <span className="truncate max-w-[200px]">{delivery.streetName}</span>
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${
                    delivery.status === 'in_transit' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-emerald-500/20 text-emerald-300'
                  }`}>
                    {delivery.status === 'in_transit' ? 'Em Rota' : 'Entregue'}
                  </span>
                </td>
                <td className="text-right">
                  <button className="p-2 glass hover:bg-white/10 rounded-lg transition-all">
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </button>
                </td>
              </motion.tr>
            )) : (
              <tr>
                <td colSpan={6} className="py-32 text-center text-slate-500">
                  <Package className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p className="text-lg font-medium tracking-tight">Aguardando novas ordens...</p>
                  <p className="text-xs uppercase tracking-widest mt-2 opacity-50">O sistema está processando logística em tempo real</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
