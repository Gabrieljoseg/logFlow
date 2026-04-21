import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { useState, useEffect } from 'react';
import { auth, db } from './lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

import Dashboard from './components/Dashboard';
import TrackingPage from './components/TrackingPage';
import LoginPage from './components/LoginPage';
import AdminPanel from './components/AdminPanel';
import Navbar from './components/Navbar';

export interface UserProfile {
  uid: string;
  email: string;
  role: 'admin' | 'driver' | 'client';
  name: string;
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      try {
        setUser(u);
        if (u) {
          const docRef = doc(db, 'users', u.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          }
        } else {
          setProfile(null);
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      } finally {
        setLoading(false);
      }
    });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0F172A]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
          <p className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.3em]">Iniciando Protocolos...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
       <div className="min-h-screen relative">
        <div className="mesh-bg"></div>
        {user && <Navbar profile={profile} />}
        <Routes>
          <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" />} />
          <Route path="/" element={user ? <Dashboard profile={profile} /> : <Navigate to="/login" />} />
          <Route path="/tracking/:deliveryId" element={<TrackingPage />} />
          <Route path="/admin" element={profile?.role === 'admin' ? <AdminPanel /> : <Navigate to="/" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
