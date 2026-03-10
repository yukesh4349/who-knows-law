
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FileText,
  Cpu,
  BookOpen,
  Gavel,
  Zap,
  Plus,
  MapPin,
  Camera,
  Mic,
  Upload,
  X,
  CheckCircle,
  ShieldCheck,
  AlertTriangle,
  Search,
  ChevronRight
} from 'lucide-react';
import { User, Report, LegalQuery, Severity, ReportStatus } from '../types';
import { askLegalDoubt, getLearningContent } from '../geminiService';

interface PublicDashboardProps {
  user: User; // User might be guest
  reports: Report[];
  queries: LegalQuery[];
  onAddReport: (report: Omit<Report, 'id' | 'createdAt' | 'status' | 'userId' | 'userName'>) => void;
  onAddQuery: (question: string, aiResponse: string) => void;
}

const PublicDashboard: React.FC<PublicDashboardProps> = ({ user, reports, queries, onAddReport, onAddQuery }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'reports' | 'ai' | 'learn'>('overview');
  const [isReporting, setIsReporting] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [reportForm, setReportForm] = useState({
    title: '',
    description: '',
    location: '',
    severity: Severity.LOW,
    image: '',
    audio: '',
    isEmergency: false,
    reporterName: user.name !== 'Public User' ? user.name : '',
    reporterEmail: '',
    reporterContact: '',
    evidenceType: 'none' as 'image' | 'audio' | 'none'
  });
  const [queryInput, setQueryInput] = useState('');
  const [learningTopic, setLearningTopic] = useState('');
  const [learningResult, setLearningResult] = useState('');

  // Media Capture State
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [mediaMode, setMediaMode] = useState<'camera' | 'audio' | null>(null);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      setMediaMode('camera');
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      alert('Camera access denied or unavailable.');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && stream) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setReportForm({ ...reportForm, image: dataUrl, evidenceType: 'image' });
      stopMedia();
    }
  };

  const startAudio = () => {
    alert("Audio recording starting... (Simulated)");
    setTimeout(() => {
      setReportForm({ ...reportForm, audio: 'mock-audio-blob', evidenceType: 'audio' });
      alert("Audio recorded successfully.");
    }, 2000);
  };

  const stopMedia = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setMediaMode(null);
  };

  const fetchLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setReportForm({ ...reportForm, location: `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}` });
        },
        () => alert('Location access denied.')
      );
    }
  };

  const submitReport = (e: React.FormEvent) => {
    e.preventDefault();

    if (!reportForm.reporterName || !reportForm.reporterEmail) {
      alert("You must provide your Name and Email Address to submit a report.");
      return;
    }

    onAddReport({
      title: reportForm.title,
      description: reportForm.description,
      location: reportForm.location,
      severity: reportForm.isEmergency ? Severity.SERIOUS : reportForm.severity,
      imageUrl: reportForm.image || 'https://picsum.photos/seed/legal/800/600',
      isEmergency: reportForm.isEmergency,
      reporterName: reportForm.reporterName,
      reporterEmail: reportForm.reporterEmail,
      reporterContact: reportForm.reporterContact,
      evidenceType: reportForm.evidenceType
    });
    setIsReporting(false);
    stopMedia();
    setReportForm({
      title: '', description: '', location: '', severity: Severity.LOW,
      image: '', audio: '', isEmergency: false, reporterName: '', reporterEmail: '', reporterContact: '', evidenceType: 'none'
    });
  };

  const handleAskAI = async () => {
    if (!queryInput.trim()) return;
    setLoading(true);
    const response = await askLegalDoubt(queryInput, 'public');
    onAddQuery(queryInput, response);
    setQueryInput('');
    setLoading(false);
  };

  const handleLearn = async (topic: string) => {
    setLoading(true);
    const result = await getLearningContent(topic);
    setLearningResult(result);
    setLoading(false);
  };

  const sidebarItems = [
    { id: 'overview', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'reports', name: 'My Reports', icon: FileText },
    { id: 'ai', name: 'Legal AI', icon: Cpu },
    { id: 'learn', name: 'Knowledge', icon: BookOpen },
  ];

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Sidebar */}
      <aside className="w-64 glass hidden md:flex flex-col p-6 gap-2 sticky top-16 h-[calc(100vh-64px)] border-r border-white/5">
        {sidebarItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as any)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${activeTab === item.id
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-slate-400 hover:bg-white/5'
              }`}
          >
            <item.icon size={18} /> {item.name}
          </button>
        ))}
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-8 max-w-6xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h1 className="text-3xl font-bold">Hello, {user.name}</h1>
                  <p className="text-slate-400">Decentralized Civilian Justice Interface</p>
                  <a href="#/lawyer-login" className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-400 font-bold mt-2 inline-block">
                    <Gavel size={12} /> Lawyer Access
                  </a>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => { setIsReporting(true); setReportForm(f => ({ ...f, isEmergency: true })); }}
                    className="flex items-center gap-2 bg-red-600 px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-widest shadow-lg shadow-red-500/40 hover:scale-105 transition-all border border-red-400"
                  >
                    <Zap size={14} fill="currentColor" /> SOS Emergency
                  </button>
                  <button
                    onClick={() => setIsReporting(true)}
                    className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-2.5 rounded-full font-bold shadow-lg hover:scale-105 transition-transform"
                  >
                    <Plus size={18} /> New Report
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: 'Total Reports', value: reports.length, color: 'text-blue-400', icon: FileText },
                  { label: 'Serious Issues', value: reports.filter(r => r.severity === Severity.SERIOUS).length, color: 'text-red-400', icon: AlertTriangle },
                  { label: 'AI Queries', value: queries.length, color: 'text-purple-400', icon: Cpu },
                ].map((stat, i) => (
                  <div key={i} className="glass p-6 rounded-2xl border border-white/10 group hover:border-white/20 transition-colors">
                    <div className="flex justify-between items-start">
                      <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">{stat.label}</span>
                      <stat.icon size={16} className="text-slate-500 group-hover:text-white transition-colors" />
                    </div>
                    <p className={`text-4xl font-black ${stat.color} mt-1`}>{stat.value}</p>
                  </div>
                ))}
              </div>

              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">Recent Activity</h2>
                  <button onClick={() => setActiveTab('reports')} className="text-xs text-slate-500 hover:text-white flex items-center gap-1">
                    View all <ChevronRight size={12} />
                  </button>
                </div>
                <div className="space-y-4">
                  {reports.slice(0, 5).map(r => (
                    <div key={r.id} className={`glass p-4 rounded-xl flex items-center justify-between border transition-all ${r.isEmergency ? 'border-red-500/50 bg-red-500/5' : 'border-white/5 hover:border-white/10'}`}>
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <img src={r.imageUrl} className="w-12 h-12 rounded-lg object-cover" alt="" />
                          {r.isEmergency && <span className="absolute -top-1 -right-1 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span></span>}
                        </div>
                        <div>
                          <h4 className={`font-bold text-sm ${r.isEmergency ? 'text-red-400' : ''}`}>{r.isEmergency ? 'SOS: ' : ''}{r.title}</h4>
                          <p className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-black uppercase px-2 py-1 rounded bg-white/5 border border-white/10 ${r.status === ReportStatus.RESOLVED ? 'text-green-400' : (r.isEmergency ? 'text-red-500' : 'text-blue-400')
                        }`}>
                        {r.isEmergency ? 'PRIORITY: ' : ''}{r.status}
                      </span>
                    </div>
                  ))}
                  {reports.length === 0 && (
                    <div className="text-center py-12 glass rounded-xl border border-dashed border-white/10">
                      <p className="text-slate-500 text-sm italic">No recent activity detected.</p>
                    </div>
                  )}
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'reports' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <h1 className="text-3xl font-bold">Incident Logs</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {reports.map(r => (
                  <div key={r.id} className={`glass rounded-2xl overflow-hidden border transition-all group ${r.isEmergency ? 'border-red-500/30' : 'border-white/10'}`}>
                    <div className="h-48 relative overflow-hidden">
                      <img src={r.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="" />
                      <div className="absolute top-4 left-4 flex gap-2">
                        <span className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase ${r.isEmergency ? 'bg-red-600 shadow-lg shadow-red-500/40' : (r.severity === Severity.SERIOUS ? 'bg-red-500/80' : 'bg-blue-500/80')
                          } backdrop-blur-md text-white`}>
                          {r.isEmergency && <Zap size={10} fill="currentColor" />} {r.isEmergency ? 'EMERGENCY' : r.severity}
                        </span>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className={`text-xl font-bold mb-2 ${r.isEmergency ? 'text-red-400' : ''}`}>{r.title}</h3>
                      <p className="text-slate-400 text-sm mb-4 line-clamp-2">{r.description}</p>
                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={12} /> {r.location}
                        </span>
                        <span className={`text-xs font-bold ${r.isEmergency ? 'text-red-500' : 'text-blue-400'}`}>{r.status}</span>
                      </div>
                      {r.assignedLawyerId && (
                        <div className="mt-3 p-2 bg-purple-500/10 border border-purple-500/20 rounded-lg text-xs text-purple-300 flex items-center gap-2">
                          <CheckCircle size={14} className="text-purple-400" /> Case accepted by Lawyer
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {reports.length === 0 && (
                  <div className="md:col-span-2 text-center py-20 glass rounded-3xl border border-dashed border-white/10">
                    <FileText size={48} className="mx-auto text-slate-700 mb-4" />
                    <h3 className="text-xl font-bold text-slate-400">No reports found</h3>
                    <p className="text-slate-500 max-w-xs mx-auto mt-2 text-sm">You haven't submitted any violation reports yet. Use the 'New Report' button to begin.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'ai' && (
            <motion.div
              key="ai"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-3xl mx-auto space-y-6"
            >
              <h1 className="text-3xl font-bold">Legal Neural AI</h1>
              <div className="glass p-6 rounded-2xl border border-blue-500/20">
                <textarea
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-4 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-200"
                  placeholder="Describe your legal doubt in plain language..."
                  value={queryInput}
                  onChange={e => setQueryInput(e.target.value)}
                />
                <div className="mt-4 flex justify-between items-center">
                  <span className="text-xs text-slate-500 flex items-center gap-1 italic">
                    <Cpu size={12} /> Powered by Legal AI
                  </span>
                  <button
                    disabled={loading || !queryInput}
                    onClick={handleAskAI}
                    className="flex items-center gap-2 bg-blue-600 px-6 py-2 rounded-lg font-bold disabled:opacity-50 hover:bg-blue-500 transition-colors"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Synthesizing...
                      </span>
                    ) : (
                      <>Analyze Case <ChevronRight size={16} /></>
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {queries.map(q => (
                  <div key={q.id} className="glass p-6 rounded-2xl border border-white/5">
                    <div className="flex items-start gap-2 mb-2">
                      <Search size={14} className="mt-1 text-slate-500" />
                      <p className="text-sm font-bold text-slate-300">{q.question}</p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-xl text-slate-400 text-sm leading-relaxed mb-4">
                      <span className="flex items-center gap-1 text-blue-400 font-bold text-[10px] mb-1 uppercase tracking-widest">
                        <Cpu size={10} /> AI Intelligence
                      </span>
                      {q.aiResponse}
                    </div>
                    {q.lawyerResponse && (
                      <div className="bg-purple-500/10 p-4 rounded-xl border border-purple-500/20 text-slate-200 text-sm italic">
                        <span className="flex items-center gap-1 text-purple-400 font-bold text-[10px] mb-1 uppercase tracking-widest">
                          <Gavel size={10} /> Lawyer Response
                        </span>
                        {q.lawyerResponse}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'learn' && (
            <motion.div
              key="learn"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <h1 className="text-3xl font-bold">Legal Knowledge Base</h1>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {['Consumer Rights', 'Privacy Laws', 'Tenant Protection', 'Criminal Defense', 'Labor Law', 'Cyber Security'].map(topic => (
                  <button
                    key={topic}
                    onClick={() => {
                      setLearningTopic(topic);
                      handleLearn(topic);
                    }}
                    className="glass p-4 rounded-xl text-center hover:bg-blue-600/20 hover:border-blue-500/50 transition-all border border-white/5"
                  >
                    <span className="text-sm font-semibold">{topic}</span>
                  </button>
                ))}
              </div>

              {learningTopic && (
                <div className="glass p-8 rounded-2xl border border-purple-500/20 mt-8">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-bold text-purple-400">Understanding {learningTopic}</h3>
                    <BookOpen className="text-purple-500/40" size={24} />
                  </div>
                  {loading ? (
                    <div className="h-40 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
                    </div>
                  ) : (
                    <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">{learningResult}</div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Report Modal */}
      <AnimatePresence>
        {isReporting && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`glass w-full max-w-3xl p-8 rounded-3xl border transition-all my-8 ${reportForm.isEmergency ? 'border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'border-white/20'}`}
            >
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  {reportForm.isEmergency ? <Zap className="text-red-500" fill="currentColor" /> : <Plus className="text-blue-500" />}
                  <h2 className={`text-2xl font-bold ${reportForm.isEmergency ? 'text-red-500' : ''}`}>
                    {reportForm.isEmergency ? 'EMERGENCY SOS SIGNAL' : 'New Violation Report'}
                  </h2>
                </div>
                <button onClick={() => { setIsReporting(false); stopMedia(); }} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <X className="text-slate-400 hover:text-white" size={20} />
                </button>
              </div>
              <form onSubmit={submitReport} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase font-bold text-slate-500 mb-1 ml-1">Incident Title</label>
                    <input required value={reportForm.title} onChange={e => setReportForm({ ...reportForm, title: e.target.value })} className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 focus:ring-1 focus:ring-blue-500 outline-none" placeholder="e.g. Critical Threat" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-bold text-slate-500 mb-1 ml-1">Precise Location</label>
                    <div className="flex gap-2">
                      <input required value={reportForm.location} onChange={e => setReportForm({ ...reportForm, location: e.target.value })} className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 focus:ring-1 focus:ring-blue-500 outline-none" placeholder="Street, Landmarks" />
                      <button type="button" onClick={fetchLocation} className="bg-blue-600/20 text-blue-400 p-3 rounded-lg border border-blue-500/30 hover:bg-blue-600 hover:text-white transition-all">
                        <MapPin size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Evidence Section */}
                  <div className="glass p-4 rounded-xl border border-white/10">
                    <label className="block text-xs uppercase font-bold text-slate-500 mb-3 ml-1">Live Evidence (Required for verification)</label>

                    {!mediaMode && !reportForm.image && !reportForm.audio && (
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-2">
                          <button type="button" onClick={startCamera} className="flex-1 bg-slate-800 hover:bg-slate-700 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors">
                            <Camera size={16} /> Camera
                          </button>
                          <button type="button" onClick={startAudio} className="flex-1 bg-slate-800 hover:bg-slate-700 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors">
                            <Mic size={16} /> Audio
                          </button>
                        </div>
                        <label className="flex-1 bg-blue-600/10 hover:bg-blue-600/20 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer border border-blue-500/30 text-blue-400 transition-colors">
                          <Upload size={16} /> Upload Files
                          <input
                            type="file"
                            accept="image/*,audio/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (ev) => {
                                  const dataUrl = ev.target?.result as string;
                                  if (file.type.startsWith('image/')) {
                                    setReportForm({ ...reportForm, image: dataUrl, evidenceType: 'image' });
                                  } else {
                                    setReportForm({ ...reportForm, audio: dataUrl, evidenceType: 'audio' });
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}

                    {mediaMode === 'camera' && (
                      <div className="relative rounded-lg overflow-hidden bg-black aspect-video">
                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
                        <button type="button" onClick={capturePhoto} className="absolute bottom-4 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-full border-4 border-slate-300 shadow-lg active:scale-90 transition-transform"></button>
                      </div>
                    )}

                    {reportForm.image && (
                      <div className="relative">
                        <img src={reportForm.image} className="w-full h-32 object-cover rounded-lg" alt="Evidence" />
                        <button
                          type="button"
                          onClick={() => setReportForm({ ...reportForm, image: '', evidenceType: 'none' })}
                          className="absolute top-2 right-2 bg-black/50 p-1 rounded-full text-white hover:bg-red-600 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}

                    {reportForm.audio && (
                      <div className="flex items-center gap-2 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                        <Mic size={16} className="text-green-400" />
                        <span className="text-xs font-bold text-green-400">Audio Recorded</span>
                        <button
                          type="button"
                          onClick={() => setReportForm({ ...reportForm, audio: '', evidenceType: 'none' })}
                          className="ml-auto bg-black/50 p-1 rounded-full text-white hover:bg-red-600 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  {!reportForm.isEmergency && (
                    <div>
                      <label className="block text-xs uppercase font-bold text-slate-500 mb-1 ml-1">Severity</label>
                      <select value={reportForm.severity} onChange={e => setReportForm({ ...reportForm, severity: e.target.value as Severity })} className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 appearance-none focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer">
                        <option value={Severity.LOW}>Low Intensity</option>
                        <option value={Severity.MEDIUM}>Medium Concern</option>
                        <option value={Severity.SERIOUS}>High Severity</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase font-bold text-slate-500 mb-1 ml-1">
                      Reporter Details {reportForm.evidenceType !== 'none' && <span className="text-red-500 text-[10px] ml-1">(REQUIRED)</span>}
                    </label>
                    <input
                      value={reportForm.reporterName}
                      onChange={e => setReportForm({ ...reportForm, reporterName: e.target.value })}
                      className={`w-full bg-slate-900 border ${reportForm.evidenceType !== 'none' && !reportForm.reporterName ? 'border-red-500/50' : 'border-white/10'} rounded-lg p-3 mb-2 focus:ring-1 focus:ring-blue-500 outline-none`}
                      placeholder="Full Name"
                    />
                    <input
                      type="email"
                      value={reportForm.reporterEmail}
                      onChange={e => setReportForm({ ...reportForm, reporterEmail: e.target.value })}
                      className={`w-full bg-slate-900 border ${reportForm.evidenceType !== 'none' && !reportForm.reporterEmail ? 'border-red-500/50' : 'border-white/10'} rounded-lg p-3 mb-2 focus:ring-1 focus:ring-blue-500 outline-none`}
                      placeholder="Email Address"
                    />
                    <input
                      value={reportForm.reporterContact}
                      onChange={e => setReportForm({ ...reportForm, reporterContact: e.target.value })}
                      className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 focus:ring-1 focus:ring-blue-500 outline-none"
                      placeholder="Phone Number (Optional)"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase font-bold text-slate-500 mb-1 ml-1">Details of Situation</label>
                    <textarea required value={reportForm.description} onChange={e => setReportForm({ ...reportForm, description: e.target.value })} className="w-full bg-slate-900 border border-white/10 rounded-lg p-3 h-28 focus:ring-1 focus:ring-blue-500 outline-none" placeholder="What is happening? Describe clearly." />
                  </div>
                  <div className="flex items-center gap-3 bg-white/5 p-4 rounded-xl border border-white/10">
                    <input
                      type="checkbox"
                      id="isEmergency"
                      checked={reportForm.isEmergency}
                      onChange={e => setReportForm({ ...reportForm, isEmergency: e.target.checked })}
                      className="w-5 h-5 accent-red-600 cursor-pointer"
                    />
                    <label htmlFor="isEmergency" className="text-sm font-bold text-slate-300 cursor-pointer">Signal SOS / High Priority</label>
                  </div>
                </div>
                <button
                  type="submit"
                  className={`md:col-span-2 py-4 rounded-xl font-black shadow-lg transition-all flex items-center justify-center gap-2 ${reportForm.isEmergency ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'}`}
                >
                  {reportForm.isEmergency ? <Zap size={18} fill="currentColor" /> : <ShieldCheck size={18} />}
                  {reportForm.isEmergency ? 'BROADCAST EMERGENCY SIGNAL' : 'Submit Evidence & Report'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PublicDashboard;
