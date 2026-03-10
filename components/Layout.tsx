
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Scale } from 'lucide-react';
import { User, UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#020617] text-slate-100 selection:bg-purple-500/30">
      {/* Top Nav */}
      <nav className="h-16 glass sticky top-0 z-50 flex items-center justify-between px-6 border-b border-white/5">
        <div
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => window.location.hash = '/'}
        >
          <div className="w-8 h-8 rounded bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-bold text-white group-hover:scale-110 transition-transform">
            <Scale size={18} />
          </div>
          <span className="font-bold text-xl tracking-tight hidden sm:block bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            WHO KNOWS LAW
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-medium">{user.name}</span>
              <span className="text-[10px] uppercase tracking-widest text-blue-400 font-bold">{user.role}</span>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-white/5 hover:bg-red-500/20 hover:text-red-400 transition-all border border-white/10"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </div>
        )}
      </nav>

      <main className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={window.location.hash}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="py-8 border-t border-white/5 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 opacity-40 text-sm">
          <p>© 2024 Who Knows Law. Futuristic Legal Intelligence.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-blue-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-blue-400 transition-colors">Compliance</a>
            <a href="#" className="hover:text-blue-400 transition-colors">Ethics</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
