
import React from 'react';
import { motion } from 'framer-motion';
import { Scale, ShieldCheck, Handshake, ArrowRight } from 'lucide-react';

const Landing: React.FC = () => {
  return (
    <div className="relative isolate px-6 pt-14 lg:px-8">
      {/* Background Decor */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
        <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#3b82f6] to-[#a855f7] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"></div>
      </div>

      <div className="mx-auto max-w-4xl py-24 sm:py-32 lg:py-48 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8 flex justify-center"
        >
          <div className="relative rounded-full px-3 py-1 text-sm leading-6 text-slate-400 ring-1 ring-white/10 hover:ring-white/20">
            AI-Driven Justice for Everyone.{' '}
            <a href="#" className="font-semibold text-blue-400 flex items-center gap-1 inline-flex">
              <span className="absolute inset-0" aria-hidden="true"></span>
              Read our whitepaper <ArrowRight size={14} />
            </a>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl font-extrabold tracking-tight text-white sm:text-7xl mb-6"
        >
          Democratizing <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400">Legal Power</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg leading-8 text-slate-400 max-w-2xl mx-auto"
        >
          Access instant legal clarity, report violations securely, and connect with professionals through our advanced neural legal network.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex items-center justify-center gap-x-6"
        >
          <button
            onClick={() => window.location.hash = '#/login'}
            className="rounded-md bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:scale-105 transition-transform"
          >
            Public Portal
          </button>
          <button
            onClick={() => window.location.hash = '#/lawyer-login'}
            className="rounded-md bg-white/5 px-6 py-3 text-sm font-semibold text-white border border-white/10 hover:bg-white/10 transition-colors"
          >
            Lawyer Access
          </button>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto pb-24"
      >
        {[
          { title: 'AI Legal Guidance', desc: 'Get simplified answers to complex legal questions instantly using Gemini 3.0.', icon: <Scale className="text-blue-400" /> },
          { title: 'Violation Tracking', desc: 'Securely upload evidence and track report status in real-time.', icon: <ShieldCheck className="text-purple-400" /> },
          { title: 'Lawyer Verified', desc: 'Direct escalation of serious matters to pre-verified legal professionals.', icon: <Handshake className="text-blue-400" /> },
        ].map((item, i) => (
          <div key={i} className="glass p-8 rounded-2xl hover:neon-blue transition-all border border-white/5 group">
            <div className="mb-4 p-3 bg-white/5 w-fit rounded-xl group-hover:bg-white/10 transition-colors">
              {item.icon}
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">{item.title}</h3>
            <p className="text-slate-400 text-sm">{item.desc}</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default Landing;
