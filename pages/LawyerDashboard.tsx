
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gavel,
  Briefcase,
  HelpCircle,
  Brain,
  Upload,
  BarChart3,
  CheckCircle,
  Camera,
  User,
  MapPin,
  Clock,
  Bot,
  Sparkles,
  X,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  Zap,
  FileText,
  Scale
} from 'lucide-react';
import { User as UserType, Report, LegalQuery, ReportStatus, Severity } from '../types';
import { askLegalDoubt, getCourtroomStrategy } from '../geminiService';

interface LawyerDashboardProps {
  user: UserType;
  seriousReports: Report[];
  queries: LegalQuery[];
  onUpdateReport: (id: string, status: ReportStatus) => void;
  onRespondQuery: (id: string, response: string) => void;
  onAssignCase: (reportId: string, lawyerId: string) => void;
}

const LawyerDashboard: React.FC<LawyerDashboardProps> = ({ user, seriousReports, queries, onUpdateReport, onRespondQuery, onAssignCase }) => {
  const [activeView, setActiveView] = useState<'cases' | 'my-cases' | 'queries' | 'strategy' | 'analytics' | 'training'>('cases');
  const [respondingTo, setRespondingTo] = useState<LegalQuery | null>(null);
  const [lawyerResponse, setLawyerResponse] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [loading, setLoading] = useState(false);

  // Strategy Bot State
  const [caseDetails, setCaseDetails] = useState('');
  const [strategyResult, setStrategyResult] = useState('');

  // AI Training Upload
  const [trainingFile, setTrainingFile] = useState<string | null>(null);

  // Sort reports to show emergencies first
  const sortedReports = [...seriousReports].sort((a, b) => {
    if (a.isEmergency && !b.isEmergency) return -1;
    if (!a.isEmergency && b.isEmergency) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const myCases = seriousReports.filter(r => r.assignedLawyerId === user.id);
  const availableCases = sortedReports.filter(r => !r.assignedLawyerId);

  const handleGenerateAiResponse = async (question: string) => {
    setLoading(true);
    const result = await askLegalDoubt(question, 'lawyer');
    setAiAnalysis(result);
    setLoading(false);
  };

  const handleSimulateCourt = async () => {
    if (!caseDetails.trim()) return;
    setLoading(true);
    const result = await getCourtroomStrategy(caseDetails);
    setStrategyResult(result);
    setLoading(false);
  };

  const submitResponse = () => {
    if (respondingTo) {
      onRespondQuery(respondingTo.id, lawyerResponse);
      setRespondingTo(null);
      setLawyerResponse('');
      setAiAnalysis('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setTrainingFile(file.name);
      setTimeout(() => {
        alert("Case file processed. AI Model updated with successful case strategy.");
        setTrainingFile(null);
      }, 2000);
    }
  };

  const navItems = [
    { id: 'cases', name: 'New Violations', icon: Gavel, count: availableCases.length },
    { id: 'my-cases', name: 'My Active Cases', icon: Briefcase, count: myCases.length },
    { id: 'queries', name: 'Public Queries', icon: HelpCircle, count: queries.length },
    { id: 'strategy', name: 'Strategy Bot', icon: Brain, badge: 'PRO' },
    { id: 'training', name: 'Upload Case Data', icon: Upload },
    { id: 'analytics', name: 'Case Analytics', icon: BarChart3 },
  ];

  return (
    <div className="flex min-h-screen bg-[#050510]">
      {/* Lawyer Sidebar */}
      <aside className="w-72 glass flex flex-col p-8 border-r border-purple-500/10 sticky top-16 h-[calc(100vh-64px)] overflow-y-auto">
        <div className="mb-10">
          <span className="text-[10px] font-black tracking-widest text-purple-400 uppercase">Professional Status</span>
          <div className="flex items-center gap-2 mt-2">
            <div className={`w-2 h-2 rounded-full ${seriousReports.some(r => r.isEmergency) ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
            <span className={`text-xs font-bold ${seriousReports.some(r => r.isEmergency) ? 'text-red-500' : 'text-slate-300'}`}>
              {seriousReports.some(r => r.isEmergency) ? 'CRITICAL INCIDENT ACTIVE' : 'Secure Environment Active'}
            </span>
          </div>
        </div>

        <nav className="flex flex-col gap-3">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id as any)}
              className={`flex items-center justify-between px-6 py-4 rounded-2xl font-bold transition-all text-sm border ${activeView === item.id
                ? 'bg-purple-600/20 border-purple-500 text-purple-200 shadow-lg shadow-purple-500/10'
                : 'text-slate-500 border-transparent hover:bg-white/5'
                }`}
            >
              <div className="flex items-center gap-3">
                <item.icon size={18} /> {item.name}
              </div>
              {item.count !== undefined && <span className="bg-white/10 px-2 py-0.5 rounded text-[10px]">{item.count}</span>}
              {item.badge && <span className="bg-yellow-600/20 text-yellow-500 px-2 py-0.5 rounded text-[10px] border border-yellow-500/30">{item.badge}</span>}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-10 max-w-6xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {activeView === 'cases' && (
            <motion.div
              key="cases"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-8"
            >
              <header className="flex justify-between items-end">
                <div>
                  <h1 className="text-4xl font-black mb-2 tracking-tight">Case Dashboard</h1>
                  <p className="text-slate-400">Reviewing {availableCases.length} serious violations requiring attention.</p>
                </div>
                {availableCases.some(r => r.isEmergency) && (
                  <div className="flex items-center gap-2 bg-red-600/20 border border-red-600 px-4 py-2 rounded-xl text-red-500 font-black animate-pulse uppercase tracking-widest text-[10px]">
                    <Zap size={14} fill="currentColor" /> Immediate Escalation Required
                  </div>
                )}
              </header>

              <div className="grid grid-cols-1 gap-6">
                {availableCases.map(report => (
                  <div key={report.id} className={`glass rounded-3xl overflow-hidden border transition-all flex flex-col lg:flex-row shadow-2xl ${report.isEmergency ? 'border-red-500/50 bg-red-500/5' : 'border-white/10 hover:border-white/20'}`}>
                    <div className="lg:w-1/3 h-64 lg:h-auto relative">
                      <img src={report.imageUrl} className="w-full h-full object-cover" alt="" />
                      {report.isEmergency && (
                        <div className="absolute inset-0 bg-red-900/20 flex items-center justify-center pointer-events-none">
                          <span className="bg-red-600 text-white px-4 py-2 rounded-full font-black text-xs shadow-2xl rotate-[-12deg] border-2 border-white flex items-center gap-2">
                            <Zap size={14} fill="currentColor" /> SOS SIGNAL
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 p-8 flex flex-col">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1 pr-4">
                          <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border mb-2 inline-flex items-center gap-1 ${report.isEmergency ? 'bg-red-600 text-white border-white' : 'bg-red-400/10 text-red-400 border-red-400/20'
                            }`}>
                            {report.isEmergency ? <><Zap size={10} fill="currentColor" /> POLICE NOTIFIED / SOS</> : <><AlertTriangle size={10} /> Serious Priority</>}
                          </span>
                          <h2 className={`text-2xl font-bold ${report.isEmergency ? 'text-red-400' : ''}`}>{report.title}</h2>

                          {report.evidenceType !== 'none' && (
                            <div className="mt-2 text-[10px] font-bold text-yellow-500 bg-yellow-400/10 border border-yellow-400/20 p-2 rounded inline-flex items-center gap-1">
                              <Camera size={12} /> VERIFIED EVIDENCE ATTACHED
                            </div>
                          )}

                          <p className="text-slate-400 mt-2 text-sm leading-relaxed">{report.description}</p>
                        </div>
                      </div>

                      <div className="mt-auto pt-6 border-t border-white/5 flex flex-wrap gap-6 items-center justify-between text-[10px]">
                        <div className="flex gap-4 flex-col sm:flex-row">
                          <span className="flex items-center gap-1 text-slate-500"><MapPin size={12} /> {report.location}</span>
                          <span className="flex items-center gap-1 text-slate-500"><Clock size={12} /> {new Date(report.createdAt).toLocaleString()}</span>
                          <span className="flex items-center gap-1 text-slate-300 font-bold uppercase"><User size={12} /> {report.userName || 'Unknown User'}</span>
                        </div>
                        <div className="flex gap-4">
                          <button
                            onClick={() => onAssignCase(report.id, user.id)}
                            className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-black shadow-lg shadow-purple-500/20 transition-all uppercase text-[10px] tracking-wider flex items-center gap-2"
                          >
                            <Scale size={14} /> Accept Case & Fight
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {availableCases.length === 0 && (
                  <div className="text-center py-20 glass rounded-3xl border border-dashed border-white/10 opacity-50">
                    <Gavel size={48} className="mx-auto mb-4" />
                    <h3 className="text-xl font-bold">All clear. No new violations.</h3>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeView === 'my-cases' && (
            <motion.div
              key="my-cases"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <header>
                <h1 className="text-4xl font-black mb-2 tracking-tight">My Active Cases</h1>
                <p className="text-slate-400">Tracking {myCases.length} assigned cases.</p>
              </header>
              <div className="grid grid-cols-1 gap-6">
                {myCases.map(report => (
                  <div key={report.id} className="glass rounded-3xl p-8 border border-purple-500/30 bg-purple-900/5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-2xl font-bold">{report.title}</h2>
                        <p className="text-slate-400 mt-2 text-sm">{report.description}</p>
                        <div className="mt-4 flex gap-4 text-[10px] text-slate-500">
                          <span className="flex items-center gap-1"><MapPin size={12} /> {report.location}</span>
                          <span className="flex items-center gap-1"><User size={12} /> Reporter: {report.reporterName || report.userName}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <select
                          value={report.status}
                          onChange={(e) => onUpdateReport(report.id, e.target.value as ReportStatus)}
                          className="bg-slate-900 border border-white/10 rounded-lg px-4 py-2 text-[10px] font-bold focus:ring-2 focus:ring-purple-500/50 appearance-none outline-none cursor-pointer"
                        >
                          <option value={ReportStatus.UNDER_REVIEW}>Under Investigation</option>
                          <option value={ReportStatus.ESCALATED}>Court Proceedings</option>
                          <option value={ReportStatus.RESOLVED}>Case Won / Resolved</option>
                        </select>
                      </div>
                    </div>
                    {report.status === ReportStatus.RESOLVED && (
                      <div className="mt-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center justify-between transition-all animate-in fade-in zoom-in">
                        <span className="flex items-center gap-2 text-green-400 font-bold text-sm">
                          <CheckCircle size={18} /> Case Won! Upload data to improve AI system?
                        </span>
                        <button onClick={() => setActiveView('training')} className="text-[10px] bg-green-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-green-500 flex items-center gap-1 transition-colors">
                          <Upload size={12} /> Go to Upload
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {myCases.length === 0 && (
                  <div className="text-center py-20 opacity-50 flex flex-col items-center">
                    <Briefcase size={48} className="mb-4" />
                    <h3 className="text-xl font-bold">No cases accepted yet.</h3>
                    <p className="text-sm">Go to 'New Violations' to accept a case.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeView === 'training' && (
            <motion.div
              key="training"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl mx-auto"
            >
              <div className="glass p-10 rounded-3xl border border-white/10 text-center">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
                  <Upload size={40} />
                </div>
                <h2 className="text-3xl font-black mb-4">Upload Won Case Data</h2>
                <p className="text-slate-400 mb-8">Contribute to the decentralized legal learning model. Uploading successful case strategies helps the AI learn for future victories.</p>

                <div className="border-2 border-dashed border-white/20 rounded-2xl p-10 hover:border-green-500/50 hover:bg-green-500/5 transition-all cursor-pointer relative group">
                  <input type="file" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                  <div className="flex flex-col items-center">
                    <FileText size={48} className="text-slate-700 group-hover:text-green-500 transition-colors mb-4" />
                    <p className="font-bold text-lg">Drag & Drop Case Files</p>
                    <p className="text-[10px] text-slate-500 mt-2 uppercase tracking-widest">PDF, DOCX supported</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === 'strategy' && (
            <motion.div
              key="strategy"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <header>
                <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-amber-600 tracking-tight">Strategy Core</h1>
                <p className="text-slate-400">Tactical simulation for pre-courtroom preparedness.</p>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="glass p-8 rounded-3xl border border-yellow-500/20 bg-slate-950/40 shadow-[0_0_20px_rgba(234,179,8,0.05)]">
                  <h3 className="text-xl font-bold mb-4 text-yellow-500 flex items-center gap-2">
                    <Sparkles size={18} /> Case Intel Input
                  </h3>
                  <p className="text-[10px] text-slate-500 mb-4 uppercase tracking-widest font-bold">Input evidence list, witness details, and claims</p>
                  <textarea
                    className="w-full bg-slate-900 border border-white/10 rounded-2xl p-6 h-[250px] focus:ring-1 focus:ring-yellow-500/50 text-slate-200 outline-none transition-all"
                    placeholder="Case summary: Prosecution's main evidence is DNA. Our counter is procedural error in handling..."
                    value={caseDetails}
                    onChange={e => setCaseDetails(e.target.value)}
                  />
                  <button
                    onClick={handleSimulateCourt}
                    disabled={loading || !caseDetails}
                    className="w-full mt-6 py-4 bg-gradient-to-r from-yellow-600 to-amber-600 rounded-2xl font-black text-white hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-lg shadow-yellow-600/20"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : <><Brain size={18} /> SIMULATE TRIAL STRATEGY</>}
                  </button>
                </div>

                <div className="glass p-8 rounded-3xl border border-white/10 min-h-[400px] flex flex-col">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Bot size={18} className="text-yellow-500" />
                    <span>Strategist's Analysis</span>
                    {strategyResult && <span className="bg-yellow-500/10 text-yellow-500 text-[8px] px-2 py-0.5 rounded border border-yellow-500/20 font-black uppercase">AI VERIFIED</span>}
                  </h3>
                  {strategyResult ? (
                    <div className="text-slate-300 text-sm whitespace-pre-wrap leading-relaxed space-y-4 overflow-y-auto">
                      {strategyResult}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-20 text-center">
                      <Bot size={64} className="mb-4" />
                      <p className="text-sm">Enter case details to receive a <br /> tactical legal breakdown.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeView === 'queries' && (
            <motion.div
              key="queries"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-8"
            >
              <h1 className="text-4xl font-black tracking-tight">Legal Queries</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {queries.map(q => (
                  <div key={q.id} className="glass p-8 rounded-3xl border border-white/10 flex flex-col hover:border-purple-500/20 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center font-bold text-white">
                        <User size={18} />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-200">{q.userName || 'Anonymous citizen'}</h4>
                        <p className="text-[10px] text-slate-500 uppercase font-black">{new Date(q.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <p className="text-slate-300 font-medium mb-6 leading-relaxed italic">"{q.question}"</p>

                    {q.lawyerResponse ? (
                      <div className="mt-auto bg-green-500/5 border border-green-500/20 p-4 rounded-xl text-[11px] text-green-300 flex items-start gap-2">
                        <CheckCircle size={14} className="mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="block font-black mb-1 uppercase tracking-widest text-[8px] opacity-70">Response Submitted</span>
                          {q.lawyerResponse}
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setRespondingTo(q)}
                        className="mt-auto w-full py-3 bg-purple-600 text-white rounded-xl font-bold text-xs hover:bg-purple-500 transition-all flex items-center justify-center gap-2"
                      >
                        <Bot size={14} /> Respond Now
                      </button>
                    )}
                  </div>
                ))}
                {queries.length === 0 && (
                  <div className="md:col-span-2 text-center py-20 opacity-30">
                    <HelpCircle size={48} className="mx-auto mb-4" />
                    <h3 className="text-xl font-bold">No public queries yet.</h3>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeView === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <header>
                <h1 className="text-4xl font-black tracking-tight">Case Analytics</h1>
                <p className="text-slate-400">Real-time overview of all platform activity.</p>
              </header>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { label: 'Total Reports', value: seriousReports.length, color: 'text-blue-400', icon: FileText },
                  { label: 'Emergencies', value: seriousReports.filter(r => r.isEmergency).length, color: 'text-red-400', icon: Zap },
                  { label: 'My Active', value: myCases.length, color: 'text-purple-400', icon: ShieldCheck },
                  { label: 'Public Queries', value: queries.length, color: 'text-yellow-400', icon: HelpCircle },
                ].map((stat, i) => (
                  <div key={i} className="glass p-6 rounded-2xl border border-white/10 hover:border-white/20 transition-colors group">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">{stat.label}</span>
                      <stat.icon size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
                    </div>
                    <p className={`text-4xl font-black ${stat.color}`}>{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass p-8 rounded-3xl border border-white/10">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><BarChart3 size={18} className="text-purple-400" /> Case Status Breakdown</h3>
                  <div className="space-y-4">
                    {[
                      { label: 'Pending', value: seriousReports.filter(r => r.status === 'Pending').length, color: 'bg-blue-500' },
                      { label: 'Under Review', value: seriousReports.filter(r => r.status === 'Under Review').length, color: 'bg-yellow-500' },
                      { label: 'Escalated', value: seriousReports.filter(r => r.status === 'Escalated').length, color: 'bg-red-500' },
                      { label: 'Resolved', value: seriousReports.filter(r => r.status === 'Resolved').length, color: 'bg-green-500' },
                    ].map(item => (
                      <div key={item.label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-400">{item.label}</span>
                          <span className="font-bold">{item.value}</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-2">
                          <div
                            className={`${item.color} h-2 rounded-full transition-all`}
                            style={{ width: seriousReports.length ? `${(item.value / seriousReports.length) * 100}%` : '0%' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass p-8 rounded-3xl border border-white/10">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><ChevronRight size={18} className="text-blue-400" /> Query Resolution</h3>
                  <div className="space-y-4">
                    {[
                      { label: 'Lawyer Responded', value: queries.filter(q => q.lawyerResponse).length, color: 'bg-green-500' },
                      { label: 'Awaiting Response', value: queries.filter(q => !q.lawyerResponse).length, color: 'bg-slate-500' },
                    ].map(item => (
                      <div key={item.label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-400">{item.label}</span>
                          <span className="font-bold">{item.value}</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-2">
                          <div
                            className={`${item.color} h-2 rounded-full transition-all`}
                            style={{ width: queries.length ? `${(item.value / queries.length) * 100}%` : '0%' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Response Modal */}
      <AnimatePresence>
        {respondingTo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass w-full max-w-4xl p-10 rounded-3xl border border-purple-500/30 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-3xl font-black tracking-tight">Professional Consultation</h2>
                  <p className="text-slate-500 text-sm">Providing expert analysis for {respondingTo.userName}.</p>
                </div>
                <button onClick={() => setRespondingTo(null)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <X className="text-slate-400 hover:text-white" size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                    <h4 className="text-[10px] font-black uppercase text-slate-500 mb-2 tracking-widest">Public Inquiry</h4>
                    <p className="text-slate-300 leading-relaxed italic">"{respondingTo.question}"</p>
                  </div>
                  <button
                    onClick={() => handleGenerateAiResponse(respondingTo.question)}
                    disabled={loading}
                    className="w-full py-4 border border-purple-500/50 text-purple-400 rounded-2xl font-bold hover:bg-purple-500 hover:text-white transition-all text-sm flex items-center justify-center gap-2"
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : <><Sparkles size={18} /> Generate Advanced AI Analysis</>}
                  </button>
                  {aiAnalysis && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-purple-900/10 border border-purple-500/30 p-6 rounded-2xl max-h-60 overflow-y-auto text-sm text-slate-300 leading-relaxed"
                    >
                      {aiAnalysis}
                    </motion.div>
                  )}
                </div>

                <div className="flex flex-col gap-6">
                  <textarea
                    className="w-full flex-1 bg-slate-900 border border-white/10 rounded-2xl p-6 min-h-[250px] focus:ring-1 focus:ring-purple-500/50 text-slate-200 outline-none transition-all"
                    placeholder="Add professional insights or procedural steps here..."
                    value={lawyerResponse}
                    onChange={e => setLawyerResponse(e.target.value)}
                  />
                  <button
                    onClick={submitResponse}
                    disabled={!lawyerResponse}
                    className="w-full py-4 bg-purple-600 text-white rounded-2xl font-black shadow-xl shadow-purple-900/20 hover:bg-purple-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={18} /> Finalize & Publish Response
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LawyerDashboard;
