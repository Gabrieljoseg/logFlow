import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Package, Truck, MessageSquare, Building2, ChevronLeft, MapPin, Navigation, Bike, Car, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Custom Vehicle Icons for Map
const truckIcon = L.divIcon({
  className: 'vehicle-marker',
  html: `<div class="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center border-4 border-white shadow-2xl text-white">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a2 2 0 0 0-.663-1.488l-2.66-2.433A2 2 0 0 0 17.363 9H14"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const carIcon = L.divIcon({
  className: 'vehicle-marker',
  html: `<div class="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center border-4 border-white shadow-2xl text-white">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const bikeIcon = L.divIcon({
  className: 'vehicle-marker',
  html: `<div class="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center border-4 border-white shadow-2xl text-white">
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const destinationIcon = L.divIcon({
  className: 'dest-marker',
  html: `<div class="w-8 h-8 bg-black rounded-full flex items-center justify-center border-2 border-white shadow-lg text-white">
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

// Corrigir ícones do Leaflet
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function TrackingPage() {
  const { deliveryId } = useParams();
  const [delivery, setDelivery] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!deliveryId) return;

    const q = query(collection(db, 'deliveries'), where('hexId', '==', deliveryId.toUpperCase()));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setDelivery({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
      } else {
        setDelivery(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [deliveryId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
        <div className="animate-pulse flex flex-col items-center">
          <Truck className="w-12 h-12 text-neutral-300 mb-2" />
          <p className="text-neutral-400 text-sm">Localizando entrega...</p>
        </div>
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-64px)] px-4 text-center">
        <Package className="w-16 h-16 text-neutral-200 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Entrega Não Encontrada</h2>
        <p className="text-neutral-500 mb-6 max-w-md">O código HEX ID {deliveryId} não corresponde a nenhuma entrega ativa em nosso sistema.</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-primary text-white px-6 py-2 rounded-lg font-bold"
        >
          Voltar ao Dashboard
        </button>
      </div>
    );
  }

  const vehiclePos: [number, number] = [delivery.currentPos.lat, delivery.currentPos.lng];

  return (
    <div className="h-[calc(100vh-84px)] lg:m-4 flex flex-col lg:flex-row overflow-hidden rounded-2xl shadow-2xl">
      {/* Sidebar de Status */}
      <div className="w-full lg:w-[400px] glass border-none overflow-y-auto p-8 z-10">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-white mb-8 uppercase tracking-widest transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Voltar ao Painel
        </button>

        <div className="mb-10">
          <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-500 mb-2">Monitoramento Ativo</div>
          <h2 className="text-4xl font-black tracking-extratight text-white flex items-center gap-3">
            #{delivery.hexId}
          </h2>
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-lg text-[10px] font-black uppercase tracking-wider">
            <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
            {delivery.status === 'in_transit' ? 'Em Transito' : 'Concluido'}
          </div>
        </div>

        <div className="space-y-8">
          <section>
            <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-500 mb-4 border-b border-white/5 pb-2">Conteúdo da Carga</h3>
            <div className="flex gap-4 items-center">
              <div className="w-12 h-12 glass flex-center rounded-xl bg-white/5">
                <Package className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <p className="font-bold text-lg text-white leading-none mb-1">{delivery.productName}</p>
                <p className="text-xs text-slate-500 uppercase tracking-wider">{delivery.category} • {delivery.weight}kg</p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-500 mb-4 border-b border-white/5 pb-2">Itinerário</h3>
            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 glass flex-center rounded-lg bg-white/5 text-slate-400 shrink-0">
                  <div className="w-2 h-2 rounded-full border border-slate-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Origem</p>
                  <p className="font-bold text-sm text-white leading-tight">{delivery.streetName}</p>
                </div>
              </div>

              <div className="ml-4 h-6 border-l border-dashed border-white/10" />

              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 glass flex-center rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0 border border-indigo-500/30">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-indigo-400 uppercase tracking-widest mb-1">Destino Final</p>
                  <p className="font-bold text-sm text-white leading-tight">{delivery.destinationAddress || 'Endereço não disponível'}</p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-500 mb-4 border-b border-white/5 pb-2">Logística Responsável</h3>
            <div className="flex gap-4 items-center mb-6">
              <div className="w-12 h-12 glass flex-center rounded-full bg-white/5">
                <Truck className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <p className="font-bold text-white text-lg leading-none mb-1">{delivery.driverName}</p>
                <p className="text-xs text-indigo-400 uppercase font-black tracking-widest">{delivery.vehicleType}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <button className="glass-button-secondary flex items-center justify-center gap-2 py-3">
                <MessageSquare className="w-4 h-4" /> Entregador
              </button>
              <button className="glass-button-secondary flex items-center justify-center gap-2 py-3">
                <Building2 className="w-4 h-4" /> Empresa
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Mapa */}
      <div className="flex-1 relative">
        <MapContainer 
          center={vehiclePos} 
          zoom={14} 
          style={{ height: '100%', width: '100%', filter: 'invert(90%) hue-rotate(180deg) brightness(95%) contrast(90%)' }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {delivery.originPos && delivery.destinationPos && (
            <>
              <Polyline 
                positions={[
                  [delivery.originPos.lat, delivery.originPos.lng],
                  [delivery.destinationPos.lat, delivery.destinationPos.lng]
                ]}
                color="#6366f1"
                weight={3}
                opacity={0.3}
                dashArray="10, 10"
              />
              <Marker position={[delivery.destinationPos.lat, delivery.destinationPos.lng]} icon={destinationIcon}>
                <Popup>Destino: {delivery.destinationAddress}</Popup>
              </Marker>
            </>
          )}
          <Marker 
            position={vehiclePos}
            icon={
              delivery.vehicleType === 'truck' ? truckIcon :
              delivery.vehicleType === 'car' ? carIcon : bikeIcon
            }
          >
            <Popup>
              <div className="font-bold uppercase tracking-tight text-indigo-400">
                {delivery.vehicleType === 'motorcycle' ? 'Moto' : 
                 delivery.vehicleType === 'truck' ? 'Caminhão' : 'Carro'} • #{delivery.hexId}
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {delivery.driverName}
              </div>
            </Popup>
          </Marker>
          <MapRecenter center={vehiclePos} />
        </MapContainer>

        {/* Overlay de Coordenadas (Estilo Técnico) */}
        <div className="absolute top-4 right-4 z-[1000] bg-primary text-white p-4 rounded-lg font-mono text-[10px] shadow-2xl space-y-1">
          <div className="flex justify-between gap-8">
            <span className="opacity-50 uppercase">LAT</span>
            <span>{delivery.currentPos.lat.toFixed(6)}</span>
          </div>
          <div className="flex justify-between gap-8">
            <span className="opacity-50 uppercase">LNG</span>
            <span>{delivery.currentPos.lng.toFixed(6)}</span>
          </div>
          <div className="flex justify-between gap-8 border-t border-white/20 pt-1 mt-1">
            <span className="opacity-50 uppercase">UPDATE</span>
            <span>{new Date(delivery.updatedAt).toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
