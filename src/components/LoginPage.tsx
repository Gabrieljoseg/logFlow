import { useState } from 'react';
import { auth, db } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Package, Shield, Truck, User, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user exists in Firestore, if not create as 'client' by default
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          role: 'client', // Default role
          status: 'active', // Added to comply with new rules
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full glass-card border-white/10"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-2xl rotate-3 group hover:rotate-0 transition-transform">
            <Package className="text-white w-8 h-8" />
          </div>
          <h1 className="text-4xl font-black tracking-extratight mb-2 text-white">LogiFlow <span className="text-indigo-400">Pro</span></h1>
          <p className="text-slate-400 text-center text-sm font-medium">Controle logístico de próxima geração com inteligência Python.</p>
        </div>

        <div className="space-y-6">
          <button 
            onClick={loginWithGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-4 py-4 px-6 glass hover:bg-white/10 text-white font-bold rounded-2xl transition-all group border-white/20 active:scale-95"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-6 h-6" referrerPolicy="no-referrer" />
            {loading ? 'Processando...' : 'Acessar com Google'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-indigo-400" />
          </button>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-4 text-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 glass flex-center rounded-xl bg-white/5">
              <Shield className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Admin</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 glass flex-center rounded-xl bg-white/5">
              <Truck className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Logística</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 glass flex-center rounded-xl bg-white/5">
              <User className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Cliente</span>
          </div>
        </div>
        
        <p className="mt-10 text-center text-[10px] text-slate-500 font-mono uppercase tracking-[0.3em]">
          SECURITY PROTOCOL v2.0.1
        </p>
      </motion.div>
    </div>
  );
}
