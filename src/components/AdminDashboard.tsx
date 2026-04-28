import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Users, Briefcase, FileText, Check, X, Plus, Trash2, 
  User, Activity, ExternalLink, Search, Globe, MessageSquare, Zap,
  Calendar, Link as LinkIcon, DollarSign, Clock, LayoutGrid, List as ListIcon,
  Filter, Star, Upload, Send
} from 'lucide-react';
import { collection, query, onSnapshot, updateDoc, doc, deleteDoc, addDoc, getDocs, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import { Project, UserProfile, Job, Application, Post, ScreeningQuestion } from '../types';
import { cn } from '../lib/utils';
import SocialFeed from './SocialFeed';
import DigitalIdentityHub from './DigitalIdentityHub';
import Discover from './Discover';
import Channels from './Channels';
import AIAssistantScreen from './AIAssistantScreen';
import PostCreationModal from './PostCreationModal';

export default function AdminDashboard({ profile, activeTab, setActiveTab }: { 
  profile: UserProfile; 
  activeTab: string; 
  setActiveTab: (tab: string) => void;
}) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [adminTab, setAdminTab] = useState<'overview' | 'projects' | 'jobs' | 'users' | 'posts' | 'applications'>('overview');
  const [showPostModal, setShowPostModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [showInterviewModal, setShowInterviewModal] = useState(false);

  useEffect(() => {
    if (activeTab === 'emit') {
      setShowPostModal(true);
      setActiveTab('home');
    }
  }, [activeTab, setActiveTab]);

  useEffect(() => {
    const unsubProjects = onSnapshot(collection(db, 'projects'), (s) => {
      setProjects(s.docs.map(d => ({ id: d.id, ...d.data() } as Project)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'projects'));

    const unsubUsers = onSnapshot(collection(db, 'users'), (s) => {
      setUsers(s.docs.map(d => ({ ...d.data() } as UserProfile)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'users'));

    const unsubJobs = onSnapshot(collection(db, 'jobs'), (s) => {
      setJobs(s.docs.map(d => ({ id: d.id, ...d.data() } as Job)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'jobs'));

    const unsubApps = onSnapshot(collection(db, 'applications'), (s) => {
      setApplications(s.docs.map(d => ({ id: d.id, ...d.data() } as Application)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'applications'));

    const unsubPosts = onSnapshot(query(collection(db, 'posts'), orderBy('createdAt', 'desc')), (s) => {
      setPosts(s.docs.map(d => ({ id: d.id, ...d.data() } as Post)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'posts'));

    return () => { unsubProjects(); unsubUsers(); unsubJobs(); unsubApps(); unsubPosts(); };
  }, []);

  const metrics = [
    { title: "Total Users", value: users.length, icon: <Users size={20} />, trend: "Human Capital" },
    { title: "Active Projects", value: projects.filter(p => ['In Progress', 'Pending'].includes(p.status)).length, icon: <FileText size={20} />, trend: "Operations" },
    { title: "Global Signals", value: posts.length, icon: <Globe size={20} />, trend: "Signals" },
    { title: "Queue Size", value: applications.filter(a => a.status === 'Pending').length, icon: <Shield size={20} />, trend: "Applications" },
  ];

  return (
    <AnimatePresence mode="wait">
      {activeTab === 'home' && (
        <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
           <SocialFeed profile={profile} />
        </motion.div>
      )}

      {activeTab === 'discover' && (
        <motion.div key="discover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
           <Discover />
        </motion.div>
      )}

      {activeTab === 'channels' && (
        <motion.div key="channels" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
           <Channels />
        </motion.div>
      )}

      {activeTab === 'profile' && (
        <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
           <DigitalIdentityHub profile={profile} />
        </motion.div>
      )}

      {(activeTab === 'missions' || activeTab === 'assistant') && (
        <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/5">
                <div className="flex items-center gap-5">
                <motion.div 
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                    className="w-16 h-16 bg-brand-neon/10 border border-brand-neon/30 rounded-2xl flex items-center justify-center text-brand-neon shadow-[0_0_40px_rgba(0,209,255,0.2)]"
                >
                    <Shield size={32} />
                </motion.div>
                <div>
                    <h2 className="text-5xl font-black tracking-tighter uppercase">Command Peak</h2>
                    <p className="text-white/40 text-xs font-black uppercase tracking-[0.4em] italic mt-2">Executive Overview &bull; Matrix Control</p>
                </div>
                </div>
                
                <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 self-start overflow-x-auto max-w-full">
                {['overview', 'projects', 'jobs', 'users', 'posts', 'applications'].map((tab) => (
                    <button 
                    key={tab}
                    onClick={() => setAdminTab(tab as any)}
                    className={cn(
                        "px-6 py-3 rounded-xl text-[10px] uppercase font-black tracking-[0.15em] transition-all whitespace-nowrap",
                        adminTab === tab ? "bg-white text-black shadow-2xl" : "text-white/40 hover:text-white"
                    )}
                    >
                    {tab}
                    </button>
                ))}
                </div>
            </div>

            {adminTab === 'overview' && (
                <div className="space-y-12">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {metrics.map((m, i) => (
                            <div key={m.title} className="glass p-10 rounded-[4rem] border-white/5 group hover:border-brand-neon/20 transition-all bg-gradient-to-br from-white/5 to-transparent">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="p-4 bg-white/5 rounded-2xl text-white/20 group-hover:text-brand-neon transition-colors">{m.icon}</div>
                                </div>
                                <p className="text-white/20 text-[10px] uppercase font-black tracking-widest mb-2">{m.title}</p>
                                <p className="text-5xl font-mono font-black tracking-tighter">{m.value}</p>
                            </div>
                        ))}
                    </div>

                    <div className="grid lg:grid-cols-2 gap-12">
                        <div className="glass p-10 rounded-[4rem] space-y-10">
                            <h3 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-4">
                                <Activity className="text-brand-purple" size={24} />
                                Pending Items
                            </h3>
                            <div className="space-y-6">
                                {applications.filter(a => a.status === 'Pending').slice(0, 5).map(app => {
                                    const user = users.find(u => u.uid === app.applicantId);
                                    return (
                                        <div key={app.id} className="flex items-center justify-between py-6 border-b border-white/5 last:border-0 group">
                                            <div className="flex items-center gap-6">
                                                <div className="w-12 h-12 rounded-2xl bg-brand-neon/10 border border-brand-neon/20 flex items-center justify-center text-[10px] font-black text-brand-neon">{app.targetType.toUpperCase()}</div>
                                                <div>
                                                    <p className="text-sm font-black uppercase tracking-tight">{user?.name || 'Anon Node'}</p>
                                                    <p className="text-[10px] text-white/20 font-black uppercase tracking-widest">{new Date(app.appliedAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <button onClick={() => setAdminTab('applications')} className="px-6 py-2 bg-white/5 border border-white/5 rounded-xl text-[8px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">Review</button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {activeTab === 'assistant' ? (
                            <AIAssistantScreen profile={profile} />
                        ) : (
                            <div className="glass p-10 rounded-[4rem] space-y-10 bg-gradient-to-br from-brand-purple/5 to-transparent">
                                <h3 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-4">
                                    <Shield className="text-brand-neon" size={24} />
                                    Executive Directive
                                </h3>
                                <div className="p-10 bg-white/5 border border-white/10 rounded-[3rem] relative overflow-hidden">
                                    <div className="absolute inset-0 bg-brand-neon/2 pointer-events-none" />
                                    <p className="text-xl italic text-white/60 mb-10 font-medium leading-relaxed">"Scale the sovereignty of our nodes. Use the command peak to deploy new high-value opportunities."</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {adminTab === 'applications' && (
                <div className="grid gap-6">
                    {applications.sort((a,b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime()).map(app => {
                        const target = app.targetType === 'job' ? jobs.find(j => j.id === app.targetId) : projects.find(p => p.id === app.targetId);
                        const user = users.find(u => u.uid === app.applicantId);
                        
                        // Simple skill match score
                        const userSkills = user?.skills || [];
                        const targetSkills = target?.skillsRequired || [];
                        const matches = targetSkills.filter(s => userSkills.map(us => us.toLowerCase()).includes(s.toLowerCase()));
                        const matchScore = targetSkills.length > 0 ? Math.round((matches.length / targetSkills.length) * 100) : 0;

                        return (
                            <div key={app.id} className="glass p-8 rounded-[3.5rem] border-white/5 flex flex-col gap-8">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center font-black text-xl text-brand-neon overflow-hidden">
                                            {user?.profilePic ? <img referrerPolicy="no-referrer" src={user.profilePic} className="w-full h-full object-cover" /> : <User />}
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                                                {user?.name || 'Anonymous Node'}
                                                <span className="px-3 py-1 bg-brand-neon/10 border border-brand-neon/20 rounded-full text-[8px] text-brand-neon">{matchScore}% MATCH</span>
                                            </h4>
                                            <p className="text-[10px] text-white/20 font-black uppercase tracking-widest leading-none mt-2">Targeting: {target?.title || 'Unknown Entity'}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex flex-wrap items-center gap-3">
                                        <button 
                                          onClick={() => { setSelectedApp(app); setShowInterviewModal(true); }}
                                          className="px-6 py-3 bg-brand-purple/10 text-brand-purple border border-brand-purple/20 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-brand-purple/20 transition-all flex items-center gap-2"
                                        >
                                          <Calendar size={14} /> Schedule Interview
                                        </button>
                                        <button 
                                          onClick={() => updateDoc(doc(db, 'applications', app.id), { status: 'Accepted' })}
                                          className="px-6 py-3 bg-green-500/10 text-green-400 border border-green-500/20 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-green-500/20 transition-all"
                                        >
                                          Accept
                                        </button>
                                        <button 
                                          onClick={() => updateDoc(doc(db, 'applications', app.id), { status: 'Rejected' })}
                                          className="px-6 py-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-red-500/20 transition-all"
                                        >
                                          Reject
                                        </button>
                                    </div>
                                </div>

                                {app.answers && Object.keys(app.answers).length > 0 && (
                                    <div className="p-8 bg-white/5 rounded-3xl border border-white/10 grid md:grid-cols-2 gap-8">
                                        {Object.entries(app.answers).map(([qid, val]) => {
                                            const question = (target as any)?.screeningQuestions?.find((q: any) => q.id === qid);
                                            return (
                                                <div key={qid}>
                                                    <p className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-2">{question?.question || 'Question'}</p>
                                                    <p className="text-sm font-medium italic text-white/80 leading-relaxed">"{val}"</p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {adminTab === 'projects' && (
                <div className="space-y-8">
                     <button onClick={() => setShowProjectForm(true)} className="glass w-full p-8 rounded-[3rem] border border-dashed border-white/10 flex items-center justify-center gap-4 group hover:border-brand-neon hover:text-brand-neon transition-all">
                         <Plus size={24} />
                         <span className="text-[10px] font-black uppercase tracking-[0.3em]">Launch New Project</span>
                    </button>

                    <div className="grid gap-6">
                        {projects.map(p => (
                            <div key={p.id} className="glass p-8 rounded-[3rem] border-white/5 flex flex-col md:flex-row md:items-center justify-between hover:border-brand-neon/20 transition-all gap-8">
                                <div className="flex gap-6 items-center">
                                    <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center font-black text-white/20">
                                        {p.projectImage ? <img referrerPolicy="no-referrer" src={p.projectImage} className="w-full h-full object-cover" /> : <LayoutGrid />}
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-4">
                                            <h4 className="text-2xl font-black uppercase tracking-tight">{p.title}</h4>
                                            <span className={cn("px-3 py-1 rounded-full border border-white/10 text-[8px] font-black uppercase", p.adminStatus === 'Accepted' ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-white/40')}>ADMIN: {p.adminStatus}</span>
                                        </div>
                                        <div className="flex items-center gap-4 text-white/40 text-[10px] font-black uppercase tracking-widest">
                                            <span className="flex items-center gap-1"><DollarSign size={10} /> ₹{p.budget}</span>
                                            <span className="flex items-center gap-1"><Clock size={10} /> {p.deadline} Days</span>
                                            <span className="flex items-center gap-1"><Users size={10} /> {p.maxParticipants || '∞'} Max</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <button onClick={() => updateDoc(doc(db, 'projects', p.id), { adminStatus: 'Accepted' })} className="px-6 py-3 bg-green-500/10 text-green-400 border border-green-500/20 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-green-500/20 transition-all">Approve</button>
                                    <button onClick={() => updateDoc(doc(db, 'projects', p.id), { adminStatus: 'Rejected' })} className="px-6 py-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-red-500/20 transition-all">Reject</button>
                                    <button onClick={() => deleteDoc(doc(db, 'projects', p.id))} className="p-3 text-white/10 hover:text-red-400 transition-all"><Trash2 size={20} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {adminTab === 'jobs' && (
                <div className="space-y-8">
                    <button onClick={() => setShowJobForm(true)} className="glass w-full p-8 rounded-[3rem] border border-dashed border-white/10 flex items-center justify-center gap-4 group hover:border-brand-neon hover:text-brand-neon transition-all">
                         <Plus size={24} />
                         <span className="text-[10px] font-black uppercase tracking-[0.3em]">Post New Career Asset</span>
                    </button>

                    <div className="grid md:grid-cols-2 gap-8">
                        {jobs.map(j => (
                            <div key={j.id} className="glass p-10 rounded-[3.5rem] border-white/5 space-y-6 relative group overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 flex gap-2 translate-x-12 group-hover:translate-x-0 transition-transform">
                                    <button onClick={() => deleteDoc(doc(db, 'jobs', j.id))} className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500 rounded-xl transition-all"><Trash2 size={18} /></button>
                                </div>
                                
                                <div className="space-y-3">
                                    <span className="bg-brand-neon text-black px-3 py-1 rounded-full text-[8px] font-black uppercase">{j.category}</span>
                                    <h4 className="text-3xl font-black uppercase tracking-tighter leading-tight">{j.title}</h4>
                                    <div className="flex gap-4 text-white/40 text-[10px] font-black uppercase tracking-widest">
                                        <span>{j.salary}</span>
                                        <span>&bull;</span>
                                        <span>{j.openings} OPENINGS</span>
                                    </div>
                                </div>

                                <p className="text-sm text-white/40 font-medium italic">"{j.description.slice(0, 150)}..."</p>
                                
                                <div className="space-y-4">
                                    <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">Required Skills</p>
                                    <div className="flex flex-wrap gap-2">
                                        {j.skillsRequired.map(s => <span key={s} className="px-4 py-1.5 bg-white/5 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest">{s}</span>)}
                                    </div>
                                </div>

                                {j.screeningQuestions && j.screeningQuestions.length > 0 && (
                                    <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                                        <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">{j.screeningQuestions.length} SCREENING PROTOCOLS</span>
                                        <div className="flex -space-x-2">
                                            {applications.filter(a => a.targetId === j.id).slice(0, 3).map(a => (
                                                <div key={a.id} className="w-8 h-8 rounded-full border-2 border-brand-bg bg-white/10" />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {adminTab === 'users' && (
                <div className="grid gap-6">
                    {users.map(u => (
                        <div key={u.uid} className="glass p-8 rounded-[3rem] border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center font-black text-2xl text-brand-purple uppercase overflow-hidden">
                                     {u.profilePic ? <img referrerPolicy="no-referrer" src={u.profilePic} className="w-full h-full object-cover" /> : (u.name?.[0] || 'U')}
                                </div>
                                <div>
                                    <h4 className="text-xl font-black uppercase tracking-tight">{u.name || 'Anonymous Intelligence'}</h4>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-[10px] font-black text-brand-neon uppercase tracking-widest">{u.role}</span>
                                        <span className="text-white/20 text-xs">|</span>
                                        <span className="text-[10px] text-white/30 font-medium italic">{u.headline || 'No Signal Descriptor'}</span>
                                    </div>
                                </div>
                            </div>
                            <button className="px-8 py-3 bg-white/5 hover:bg-white text-white/20 hover:text-black rounded-2xl transition-all border border-white/5 text-[9px] font-black uppercase tracking-widest">Profile Matrix</button>
                        </div>
                    ))}
                </div>
            )}
        </motion.div>
      )}

      {showJobForm && <JobForm onClose={() => setShowJobForm(false)} />}
      {showProjectForm && <ProjectForm onClose={() => setShowProjectForm(false)} />}
      {showInterviewModal && selectedApp && (
          <InterviewModal app={selectedApp} onClose={() => setShowInterviewModal(false)} />
      )}
      {showPostModal && <PostCreationModal profile={profile} onClose={() => setShowPostModal(false)} />}
    </AnimatePresence>
  );
}

function JobForm({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState({ 
    title: '', description: '', category: 'Development', skills: '', 
    salary: '₹15,000/month', openings: 5, deadline: '' 
  });
  const [questions, setQuestions] = useState<ScreeningQuestion[]>([]);
  const [loading, setLoading] = useState(false);

  const addQuestion = () => {
    setQuestions([...questions, { id: Math.random().toString(36).substr(2, 9), question: '', type: 'text' }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'jobs'), {
        ...formData,
        skillsRequired: formData.skills.split(',').map(s => s.trim()),
        screeningQuestions: questions,
        createdAt: new Date().toISOString()
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
     <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-brand-bg/95 backdrop-blur-2xl overflow-y-auto">
       <div className="absolute inset-0" onClick={onClose} />
       <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="glass p-12 rounded-[4.5rem] w-full max-w-2xl border-white/20 shadow-2xl relative my-auto">
          <h3 className="text-4xl font-black mb-10 uppercase tracking-tighter">Deploy Career Asset</h3>
          <form onSubmit={handleSubmit} className="space-y-8">
             <div className="grid md:grid-cols-2 gap-8">
                <Input label="Job Title" value={formData.title} onChange={v => setFormData({...formData, title: v})} />
                <Input label="Category" value={formData.category} onChange={v => setFormData({...formData, category: v})} />
                <Input label="Skills (CSV)" value={formData.skills} onChange={v => setFormData({...formData, skills: v})} />
                <Input label="Salary / Stipend" value={formData.salary} onChange={v => setFormData({...formData, salary: v})} />
                <Input label="Openings" type="number" value={formData.openings.toString()} onChange={v => setFormData({...formData, openings: parseInt(v)})} />
                <Input label="Deadline" type="date" value={formData.deadline} onChange={v => setFormData({...formData, deadline: v})} />
             </div>
             <div>
                <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Protocol Description</label>
                <textarea required rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="mt-2 w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-sm font-black outline-none focus:border-brand-neon transition-all resize-none" />
             </div>

             <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <p className="text-[10px] uppercase font-black tracking-widest text-white/20">Screening Questions</p>
                    <button type="button" onClick={addQuestion} className="text-[10px] font-black text-brand-neon uppercase tracking-widest flex items-center gap-2"><Plus size={14} /> Add Protocol</button>
                </div>
                <div className="space-y-4 max-h-40 overflow-y-auto pr-2">
                    {questions.map((q, idx) => (
                        <div key={q.id} className="flex gap-4">
                            <input 
                              placeholder={`Protocol ${idx+1}`} 
                              value={q.question} 
                              onChange={(e) => {
                                const newQ = [...questions];
                                newQ[idx].question = e.target.value;
                                setQuestions(newQ);
                              }}
                              className="flex-1 bg-white/5 border border-white/10 rounded-xl p-4 text-xs font-bold outline-none focus:border-brand-neon transition-all"
                            />
                            <button type="button" onClick={() => setQuestions(questions.filter((_, i) => i !== idx))} className="text-red-500 hover:bg-red-500/10 p-4 rounded-xl transition-all"><X size={16} /></button>
                        </div>
                    ))}
                </div>
             </div>

             <div className="flex gap-6 pt-6">
                <button type="button" onClick={onClose} className="flex-1 py-5 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest">Abort</button>
                <button disabled={loading} type="submit" className="flex-1 py-5 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">
                   {loading ? 'SEQUENCING...' : 'CONFIRM ENTRY'}
                </button>
             </div>
          </form>
       </motion.div>
     </motion.div>
  );
}

function ProjectForm({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState({ 
    title: '', description: '', budget: 50000, deadline: 30, skills: '', maxParticipants: 3, projectImage: '' 
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'projects'), {
        ...formData,
        skillsRequired: formData.skills.split(',').map(s => s.trim()),
        status: 'Pending',
        adminStatus: 'Accepted', // Admin direct posting is pre-accepted
        clientId: 'admin', // System project
        createdAt: new Date().toISOString()
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
     <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-brand-bg/95 backdrop-blur-2xl overflow-y-auto">
       <div className="absolute inset-0" onClick={onClose} />
       <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="glass p-12 rounded-[4.5rem] w-full max-w-2xl border-white/20 shadow-2xl relative my-auto">
          <h3 className="text-4xl font-black mb-10 uppercase tracking-tighter">Deploy Project Node</h3>
          <form onSubmit={handleSubmit} className="space-y-8">
             <div className="grid md:grid-cols-2 gap-8">
                <Input label="Project Title" value={formData.title} onChange={v => setFormData({...formData, title: v})} />
                <Input label="Budget (₹)" type="number" value={formData.budget.toString()} onChange={v => setFormData({...formData, budget: parseInt(v)})} />
                <Input label="Deadline (Days)" type="number" value={formData.deadline.toString()} onChange={v => setFormData({...formData, deadline: parseInt(v)})} />
                <Input label="Max Team Size" type="number" value={formData.maxParticipants.toString()} onChange={v => setFormData({...formData, maxParticipants: parseInt(v)})} />
                <Input label="Required Skills" value={formData.skills} onChange={v => setFormData({...formData, skills: v})} />
                <Input label="Asset Image URL" value={formData.projectImage} onChange={v => setFormData({...formData, projectImage: v})} />
             </div>
             <div>
                <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Mission Specs</label>
                <textarea required rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="mt-2 w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-sm font-black outline-none focus:border-brand-neon transition-all resize-none" />
             </div>
             <div className="flex gap-6 pt-6">
                <button type="button" onClick={onClose} className="flex-1 py-5 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest">Abort</button>
                <button disabled={loading} type="submit" className="flex-1 py-5 bg-brand-purple text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl">
                   {loading ? 'INITIALIZING...' : 'UPLOAD ARCHIVE'}
                </button>
             </div>
          </form>
       </motion.div>
     </motion.div>
  );
}

function InterviewModal({ app, onClose }: { app: Application; onClose: () => void }) {
    const [formData, setFormData] = useState({ date: '', time: '', link: 'https://meet.google.com/new' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await updateDoc(doc(db, 'applications', app.id), {
                status: 'Interview Scheduled',
                interview: { ...formData, status: 'Proposed' }
            });
            onClose();
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[160] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl">
             <div className="absolute inset-0" onClick={onClose} />
             <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="glass p-12 rounded-[4rem] w-full max-w-lg border-white/20 relative">
                <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">Schedule Sync</h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Input label="Proposed Date" type="date" value={formData.date} onChange={v => setFormData({...formData, date: v})} />
                    <Input label="Proposed Time" type="time" value={formData.time} onChange={v => setFormData({...formData, time: v})} />
                    <Input label="Sync Room (Link)" value={formData.link} onChange={v => setFormData({...formData, link: v})} />
                    <div className="flex gap-4 pt-4">
                        <button type="submit" disabled={loading} className="flex-1 py-4 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-widest">Transmit Invite</button>
                    </div>
                </form>
             </motion.div>
        </motion.div>
    );
}

function Input({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void, type?: string }) {
    return (
        <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">{label}</label>
            <input 
              required 
              type={type}
              value={value} 
              onChange={e => onChange(e.target.value)} 
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm font-bold outline-none focus:border-brand-neon transition-all" 
            />
        </div>
    );
}
