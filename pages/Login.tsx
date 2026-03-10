import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  User as UserIcon,
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { User, UserRole } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

interface SimulatedUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>(UserRole.PUBLIC);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLawyerMode, setIsLawyerMode] = useState(window.location.hash === '#/lawyer-login');

  useEffect(() => {
    const updateMode = () => {
      const lawyerMode = window.location.hash === '#/lawyer-login';
      setIsLawyerMode(lawyerMode);
      if (lawyerMode) {
        setRole(UserRole.LAWYER);
        setIsLogin(true);
      } else {
        setRole(UserRole.PUBLIC);
      }
      setError('');
    };
    window.addEventListener('hashchange', updateMode);
    return () => window.removeEventListener('hashchange', updateMode);
  }, []);

  const getSimulatedDB = (): SimulatedUser[] => {
    const db = localStorage.getItem('wkl_user_registry');
    return db ? JSON.parse(db) : [];
  };

  const saveToSimulatedDB = (newUser: SimulatedUser) => {
    const db = getSimulatedDB();
    db.push(newUser);
    localStorage.setItem('wkl_user_registry', JSON.stringify(db));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLawyerMode) {
      if (email !== 'lawyer@wkl.com') {
        setError('Unauthorized professional ID. No account found.');
      } else if (password !== 'admin123') {
        setError('Verification failed. Incorrect credentials.');
      } else {
        onLogin({
          id: 'l1',
          name: 'Adv. Sarah Connor',
          email,
          role: UserRole.LAWYER,
          createdAt: new Date().toISOString()
        });
      }
      return;
    }

    if (isLogin) {
      const db = getSimulatedDB();
      const user = db.find(u => u.email === email && u.password === password);
      if (user) {
        onLogin({
          id: 'u-' + Date.now(),
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: new Date().toISOString()
        });
      } else {
        setError('Invalid credentials. Access restricted.');
      }
    } else {
      if (!name || !email || !password) {
        setError('Please fill in all fields.');
        return;
      }
      const db = getSimulatedDB();
      if (db.some(u => u.email === email)) {
        setError('Account already exists with this email.');
        return;
      }
      const newUser: SimulatedUser = { name, email, password, role };
      saveToSimulatedDB(newUser);
      onLogin({
        id: 'u-' + Date.now(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        createdAt: new Date().toISOString()
      });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="glass w-full max-w-md p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden"
      >
        {/* Background Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl"></div>

        <div className="relative">
          <header className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-blue-500/20 rotate-3">
              <ShieldCheck size={32} className="text-white" />
            </div>
            <h1 className="text-3xl font-black tracking-tight">
              {isLawyerMode ? 'Lawyer Gateway' : (isLogin ? 'Welcome Back' : 'Create Account')}
            </h1>
            <p className="text-slate-400 text-sm mt-2">
              {isLawyerMode ? 'Secured professional portal' : (isLogin ? 'Access your legal dashboard' : 'Join the futuristic legal platform')}
            </p>
          </header>

          {!isLawyerMode && (
            <div className="flex bg-white/5 p-1 rounded-2xl mb-8 border border-white/5">
              <button
                onClick={() => { setIsLogin(true); setError(''); }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${isLogin ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500'}`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setIsLogin(false); setError(''); }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${!isLogin ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500'}`}
              >
                Register
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? 'login-fields' : 'register-fields'}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {!isLogin && !isLawyerMode && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Full Name</label>
                    <div className="relative group">
                      <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={18} />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-1 focus:ring-blue-500/50 outline-none transition-all placeholder:text-slate-600"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">
                    {isLawyerMode ? 'Professional Email' : 'Email Address'}
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={18} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-1 focus:ring-blue-500/50 outline-none transition-all placeholder:text-slate-600"
                      placeholder={isLawyerMode ? 'lawyer@wkl.com' : 'name@example.com'}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">
                    {isLawyerMode ? 'Access Key' : 'Password'}
                  </label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={18} />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-1 focus:ring-blue-500/50 outline-none transition-all placeholder:text-slate-600"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {!isLogin && !isLawyerMode && (
                  <div className="pt-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1 mb-2 block">Account Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRole(UserRole.PUBLIC)}
                        className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider border transition-all ${role === UserRole.PUBLIC ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'bg-white/5 border-transparent text-slate-500 hover:bg-white/10'}`}
                      >
                        Citizen
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole(UserRole.LAWYER)}
                        className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider border transition-all ${role === UserRole.LAWYER ? 'bg-purple-600/20 border-purple-500 text-purple-400' : 'bg-white/5 border-transparent text-slate-500 hover:bg-white/10'}`}
                      >
                        Legal Pro
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs items-center"
              >
                <AlertCircle size={18} className="flex-shrink-0" />
                <p className="flex-1 font-medium leading-tight">{error}</p>
              </motion.div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-tr from-blue-600 to-purple-600 hover:scale-[1.02] active:scale-95 text-white py-4 rounded-2xl font-black text-sm transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 mt-4 uppercase tracking-widest"
            >
              {isLawyerMode ? 'Unseal Portal' : (isLogin ? 'Sign In' : 'Create Account')}
              <ArrowRight size={18} />
            </button>
          </form>

          {isLawyerMode && (
            <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
              <p className="text-[10px] text-slate-500 text-center uppercase tracking-widest leading-relaxed font-bold">
                Strict professional protocols apply.
              </p>
              <div className="bg-blue-900/10 p-4 rounded-2xl border border-blue-500/20 text-[10px] text-slate-400">
                <p className="font-black text-blue-400 mb-2 tracking-tighter uppercase">Demo Credentials</p>
                <div className="flex justify-between items-center opacity-80">
                  <span>Professional Email</span>
                  <span className="font-mono text-blue-200">lawyer@wkl.com</span>
                </div>
                <div className="flex justify-between items-center opacity-80 mt-1">
                  <span>Access Key</span>
                  <span className="font-mono text-blue-200">admin123</span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
              Secure biometric-ready platform &copy; 2024
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
