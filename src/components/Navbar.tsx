import { auth, db } from '../lib/firebase';
import { UserProfile } from '../App';
import { LogOut, Map, Package, Shield, User, Bell } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

export default function Navbar({ profile }: { profile: UserProfile | null }) {
  const navigate = useNavigate();
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    if (!profile) return;
    const q = query(collection(db, 'notifications'), where('userId', '==', profile.uid), where('read', '==', false));
    return onSnapshot(q, (snapshot) => {
      setNotifCount(snapshot.size);
    });
  }, [profile]);

  const handleLogout = () => {
    auth.signOut();
    navigate('/login');
  };

  return (
    <nav className="glass border-none mx-4 mt-4 text-white sticky top-4 z-50 shadow-2xl">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold">L</div>
            <span>LogiFlow <span className="text-indigo-400 font-normal">Pro</span></span>
          </Link>
          
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <Link to="/" className="hover:text-white transition-colors">Entregas</Link>
            {profile?.role === 'admin' && (
              <Link to="/admin" className="hover:text-white transition-colors flex items-center gap-1">
                <Shield className="w-4 h-4" /> Admin
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 hover:bg-white/10 rounded-full transition-colors">
            <Bell className="w-5 h-5 text-slate-300" />
            {notifCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-slate-900">
                {notifCount}
              </span>
            )}
          </button>
          
          <div className="flex items-center gap-3 border-l border-white/10 pl-4">
            <div className="text-right">
              <p className="text-xs font-semibold">{profile?.name || profile?.email}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">{profile?.role}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
              title="Sair"
            >
              <LogOut className="w-5 h-5 text-slate-400 hover:text-white transition-colors" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
