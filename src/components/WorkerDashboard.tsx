import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, Search, Info, User, Briefcase, Zap, Star, MapPin, 
  ExternalLink, Filter, Globe, FileText, CheckCircle2, Clock, 
  Check, ChevronRight, Shield, Activity, X, Mail, 
  Image as ImageIcon, GraduationCap, Edit3, Grid, 
  List as ListIcon, Linkedin 
} from 'lucide-react';
import { collection, query, where, getDocs, doc, setDoc, onSnapshot, getDoc, addDoc, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import { Job, UserProfile, Application, Project, Post } from '../types';
import { cn } from '../lib/utils';
import SocialFeed from './SocialFeed';
import DigitalIdentityHub from './DigitalIdentityHub';
import Discover from './Discover';
import Channels from './Channels';
import MissionControl from './MissionControl';
import AIAssistantScreen from './AIAssistantScreen';
import PostCreationModal from './PostCreationModal';

export default function WorkerDashboard({ profile, activeTab, setActiveTab }: { 
  profile: UserProfile; 
  activeTab: string; 
  setActiveTab: (tab: string) => void;
}) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPostModal, setShowPostModal] = useState(false);

  useEffect(() => {
    if (activeTab === 'emit') {
      setShowPostModal(true);
      setActiveTab('home');
    }
  }, [activeTab, setActiveTab]);

  useEffect(() => {
    const unsubJobs = onSnapshot(query(collection(db, 'jobs'), orderBy('createdAt', 'desc')), (s) => {
      setJobs(s.docs.map(d => ({ id: d.id, ...d.data() } as Job)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'jobs'));

    const unsubProjects = onSnapshot(query(collection(db, 'projects'), where('adminStatus', '==', 'Accepted')), (s) => {
      setProjects(s.docs.map(d => ({ id: d.id, ...d.data() } as Project)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'projects'));

    const unsubApps = onSnapshot(query(collection(db, 'applications'), where('applicantId', '==', profile.uid)), (s) => {
      setApplications(s.docs.map(d => ({ id: d.id, ...d.data() } as Application)));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'applications'));

    return () => { unsubJobs(); unsubProjects(); unsubApps(); };
  }, [profile.uid]);

  const recommendedJobs = jobs.filter(j => 
    j.skillsRequired?.some(s => profile.skills?.includes(s))
  ).slice(0, 3);

  return (
    <>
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

        {activeTab === 'missions' && (
          <motion.div key="missions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-16">
             <MissionControl profile={profile} />
             
             {/* Recommended Section */}
             {recommendedJobs.length > 0 && (
               <section className="space-y-8">
                 <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-brand-neon/10 rounded-2xl flex items-center justify-center text-brand-neon border border-brand-neon/20 shadow-2xl">
                     <Star size={24} fill="currentColor" />
                   </div>
                   <h3 className="text-3xl font-black tracking-tighter uppercase">Sync Recommended</h3>
                 </div>
                 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                   {recommendedJobs.map(job => (
                     <JobCard key={job.id} job={job} recommended workerId={profile.uid} isApplied={applications.some(a => a.targetId === job.id)} />
                   ))}
                 </div>
               </section>
             )}

             {/* Marketplace */}
             <section className="space-y-8">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-brand-purple/10 rounded-2xl flex items-center justify-center text-brand-purple border border-brand-purple/20 shadow-2xl">
                      <Briefcase size={24} />
                   </div>
                   <h3 className="text-3xl font-black tracking-tighter uppercase">Project Marketplace</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                   {projects.map(project => (
                     <ProjectMarketCard key={project.id} project={project} workerId={profile.uid} isApplied={applications.some(a => a.targetId === project.id)} />
                   ))}
                </div>
             </section>

             {/* History */}
             <section className="space-y-8">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-white/20 border border-white/10 shadow-2xl">
                      <Clock size={24} />
                   </div>
                   <h3 className="text-3xl font-black tracking-tighter uppercase">Operational History</h3>
                </div>
                <div className="grid gap-6">
                   {applications.map(app => (
                     <ApplicationStatusCard key={app.id} app={app} jobs={jobs} projects={projects} />
                   ))}
                   {applications.length === 0 && <p className="text-white/20 text-center py-12 italic font-mono uppercase tracking-widest text-[10px]">No active operations detected.</p>}
                </div>
             </section>
          </motion.div>
        )}

        {activeTab === 'assistant' && (
          <motion.div key="assistant" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
             <AIAssistantScreen profile={profile} />
          </motion.div>
        )}
      </AnimatePresence>

      {showPostModal && <PostCreationModal profile={profile} onClose={() => setShowPostModal(false)} />}
    </>
  );
}

function JobCard({ job, recommended, workerId, isApplied }: { 
  job: Job; 
  recommended?: boolean; 
  workerId: string; 
  isApplied?: boolean;
  key?: string;
}) {
  const [applying, setApplying] = useState(false);
  const handleApply = async () => {
    if (isApplied) return;
    setApplying(true);
    try {
      await addDoc(collection(db, 'applications'), {
        targetId: job.id,
        targetType: 'job',
        applicantId: workerId,
        status: 'Pending',
        appliedAt: new Date().toISOString()
      });
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className={cn(
      "glass p-8 rounded-[3rem] group hover:border-white/20 transition-all border-white/5 flex flex-col",
      recommended && "bg-gradient-to-br from-brand-neon/5 to-transparent border-brand-neon/20 shadow-[0_0_50px_rgba(0,209,255,0.05)]"
    )}>
      <div className="flex items-start justify-between mb-6">
        <div className="p-4 bg-white/5 rounded-2xl group-hover:text-brand-neon group-hover:scale-110 transition-all">
          <Zap size={28} />
        </div>
        <div className="text-[10px] uppercase font-black tracking-widest text-white/20">{new Date(job.createdAt).toLocaleDateString()}</div>
      </div>
      
      <h4 className="text-2xl font-black mb-3 tracking-tight">{job.title}</h4>
      <p className="text-sm text-white/40 line-clamp-3 mb-8 font-medium leading-relaxed italic">"{job.description}"</p>
      
      <div className="flex flex-wrap gap-2 mb-8 mt-auto">
        {(job.skillsRequired || ['General']).map(skill => (
          <span key={skill} className="text-[9px] font-black uppercase py-1.5 px-4 bg-white/5 rounded-[1rem] border border-white/10 group-hover:border-brand-neon/20 transition-colors">{skill}</span>
        ))}
      </div>

      <button 
        onClick={handleApply}
        disabled={isApplied || applying}
        className={cn(
          "w-full py-5 rounded-[2rem] text-[10px] uppercase font-black tracking-[0.3em] transition-all flex items-center justify-center gap-3 shadow-xl",
          isApplied 
            ? "bg-green-500/10 text-green-400 border border-green-500/20" 
            : "bg-white text-black hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] active:scale-95"
        )}
      >
        {isApplied ? <><Check size={16} /> Mission Engaged</> : applying ? 'TRANSMITTING...' : 'INITIATE SYNC'}
      </button>
    </div>
  );
}

function ProjectMarketCard({ project, workerId, isApplied }: { 
  project: Project; 
  workerId: string; 
  isApplied?: boolean;
  key?: string;
}) {
  const [applying, setApplying] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const handleApply = async () => {
    if (isApplied) return;
    setApplying(true);
    try {
      await addDoc(collection(db, 'applications'), {
        targetId: project.id,
        targetType: 'project',
        applicantId: workerId,
        status: 'Pending',
        appliedAt: new Date().toISOString()
      });
    } catch (e) {
      console.error(e);
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="glass p-10 rounded-[4rem] border-white/5 hover:border-brand-purple/30 transition-all group bg-gradient-to-br from-brand-purple/5 to-transparent relative overflow-hidden">
       <div className="absolute top-0 right-0 w-40 h-40 bg-brand-purple/10 blur-[80px] -mr-20 -mt-20 group-hover:bg-brand-purple/20 transition-all" />
       
       <div className="flex justify-between items-start mb-10 relative z-10">
          <div className="p-5 bg-brand-purple/10 rounded-2xl border border-brand-purple/20 text-brand-purple shadow-[0_0_30px_rgba(157,78,221,0.2)] group-hover:scale-110 transition-transform">
             <Globe size={32} />
          </div>
          <div className="text-right">
             <p className="text-[9px] font-black uppercase text-white/20 tracking-widest mb-1">Resource Yield</p>
             <p className="text-3xl font-mono font-black text-brand-neon tracking-tighter">₹{project.budget.toLocaleString()}</p>
          </div>
       </div>

       <h4 className="text-3xl font-black tracking-tighter mb-4 relative z-10 leading-none uppercase">{project.title}</h4>
       <p className="text-sm text-white/40 mb-12 line-clamp-2 relative z-10 italic font-medium">"{project.description}"</p>

       <div className="grid grid-cols-2 gap-6 mb-12 relative z-10">
          <div className="bg-white/5 p-5 rounded-[2rem] border border-white/5 group-hover:bg-white/10 transition-all">
             <p className="text-[10px] font-black uppercase text-white/20 mb-2 tracking-widest">Time Horizon</p>
             <p className="text-lg font-black">{project.deadline} Days</p>
          </div>
          <div className="bg-white/5 p-5 rounded-[2rem] border border-white/5 group-hover:bg-white/10 transition-all">
             <p className="text-[10px] font-black uppercase text-white/20 mb-2 tracking-widest">Operation Type</p>
             <p className="text-lg font-black text-brand-purple uppercase">{project.type}</p>
          </div>
       </div>

       <div className="flex gap-6 relative z-10">
          <button 
            onClick={() => setShowDetails(true)}
            className="flex-1 py-5 bg-white/5 border border-white/10 rounded-[2rem] text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
          >
            Mission Profile
          </button>
          <button 
            onClick={handleApply}
            disabled={isApplied || applying}
            className={cn(
              "flex-1 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all shadow-xl",
              isApplied 
                ? "bg-green-500/20 text-green-400 border border-green-500/30" 
                : "bg-brand-neon text-black hover:shadow-[0_0_40px_rgba(0,209,255,0.4)]"
            )}
          >
            {isApplied ? 'ENGAGED' : applying ? 'SYNCING...' : 'INITIATE'}
          </button>
       </div>

       {showDetails && (
         <ProjectDetailsModal project={project} onClose={() => setShowDetails(false)} onApply={handleApply} applied={isApplied} />
       )}
    </div>
  );
}

function ProjectDetailsModal({ project, onClose, onApply, applied }: { project: Project; onClose: () => void, onApply: () => void, applied?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-brand-bg/95 backdrop-blur-3xl">
      <div className="absolute inset-0" onClick={onClose} />
      <motion.div 
        initial={{ scale: 0.9, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        className="glass p-16 rounded-[5rem] w-full max-w-4xl border-white/20 relative shadow-[0_40px_150px_rgba(0,0,0,0.9)] overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-neon/5 blur-[120px] rounded-full -mr-64 -mt-64" />
        <button onClick={onClose} className="absolute right-12 top-12 p-4 hover:bg-white/10 rounded-full transition-colors text-white/40 hover:text-white z-20"><X size={32} /></button>
        
        <div className="flex items-center gap-10 mb-16 relative z-10">
          <div className="p-8 bg-brand-neon/10 rounded-[3rem] border border-brand-neon/20 text-brand-neon shadow-[0_0_60px_rgba(0,209,255,0.3)]">
            <Shield size={56} />
          </div>
          <div>
            <h3 className="text-6xl font-black tracking-tighter uppercase leading-none">{project.title}</h3>
            <p className="text-white/40 text-[12px] uppercase tracking-[0.6em] font-black mt-4">Operational Briefing &bull; Matrix v0.69</p>
          </div>
        </div>

        <div className="space-y-12 relative z-10">
           <div className="space-y-6">
              <div className="flex items-center gap-4">
                 <div className="h-0.5 w-12 bg-brand-neon" />
                 <h5 className="text-sm uppercase tracking-[0.4em] font-black text-brand-neon">Instructional Payload</h5>
              </div>
              <p className="text-2xl text-white/80 leading-relaxed font-bold italic">"{project.description}"</p>
           </div>

           <div className="grid grid-cols-3 gap-12 py-12 border-y border-white/5">
              <div className="space-y-3 text-center md:text-left">
                 <p className="text-[12px] font-black uppercase text-white/20 tracking-[0.3em]">Resource yield</p>
                 <p className="text-5xl font-mono font-black text-white tracking-tighter">₹{project.budget.toLocaleString()}</p>
                 <p className="text-[10px] font-black text-brand-neon/60 tracking-widest">TRANSACTION SECURED</p>
              </div>
              <div className="space-y-3 text-center md:text-left">
                 <p className="text-[12px] font-black uppercase text-white/20 tracking-[0.3em]">Operational window</p>
                 <p className="text-5xl font-mono font-black text-white tracking-tighter">{project.deadline} Days</p>
                 <p className="text-[10px] font-black text-brand-purple/60 tracking-widest">STRATEGIC HORIZON</p>
              </div>
              <div className="space-y-3 text-center md:text-left">
                 <p className="text-[12px] font-black uppercase text-white/20 tracking-[0.3em]">Protocol Sector</p>
                 <p className="text-5xl font-mono font-black text-white tracking-tighter uppercase">{project.type}</p>
                 <p className="text-[10px] font-black text-brand-neon/60 tracking-widest">HIGH RESONANCE</p>
              </div>
           </div>

           <div className="pt-10 flex gap-8">
              <button 
                onClick={() => { onApply(); onClose(); }} 
                disabled={applied}
                className={cn(
                  "flex-1 py-8 rounded-[2.5rem] font-black uppercase text-lg tracking-[0.4em] shadow-2xl transition-all hover:scale-105 active:scale-95",
                  applied ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-white text-black hover:shadow-[0_0_50px_rgba(255,255,255,0.4)]"
                )}
              >
                {applied ? 'CONTINUUM ACTIVE' : 'INITIALIZE ENGAGEMENT'}
              </button>
              <button onClick={onClose} className="px-16 py-8 bg-white/5 border border-white/10 rounded-[2.5rem] font-black uppercase text-[10px] tracking-widest hover:bg-white/10 transition-all">Abort Briefing</button>
           </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ApplicationStatusCard({ app, jobs, projects }: { 
  app: Application; 
  jobs: Job[]; 
  projects: Project[];
  key?: string;
}) {
  const target = app.targetType === 'job' 
    ? jobs.find(j => j.id === app.targetId) 
    : projects.find(p => p.id === app.targetId);

  const statusColors = {
    'Pending': 'text-white/40 border-white/10 bg-white/5',
    'Reviewed': 'text-brand-purple border-brand-purple/20 bg-brand-purple/5',
    'Accepted': 'text-green-400 border-green-500/20 bg-green-500/5',
    'Rejected': 'text-red-400 border-red-500/20 bg-red-500/5'
  };

  if (!target) return null;

  return (
    <div className="glass p-10 rounded-[3.5rem] border-white/5 hover:border-white/10 transition-all group bg-gradient-to-br from-white/2 to-transparent">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10">
          <div className="flex items-center gap-8">
             <div className={cn(
               "w-20 h-20 rounded-[2.5rem] flex items-center justify-center shadow-2xl relative", 
               app.targetType === 'job' ? "bg-brand-neon/10 text-brand-neon border border-brand-neon/20" : "bg-brand-purple/10 text-brand-purple border border-brand-purple/20"
             )}>
                {app.targetType === 'job' ? <Zap size={32} /> : <Globe size={32} />}
                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-brand-bg border border-white/10 flex items-center justify-center">
                   <Activity size={12} className="text-white/40" />
                </div>
             </div>
             <div>
                <h5 className="font-black text-3xl tracking-tighter leading-none mb-3 uppercase">{target.title}</h5>
                <div className="flex items-center gap-4">
                   <span className="text-[10px] text-white/40 uppercase font-black tracking-widest px-3 py-1 bg-white/5 rounded-lg">{app.targetType} Protocol</span>
                   <div className="w-1.5 h-1.5 bg-white/10 rounded-full" />
                   <p className="text-[10px] text-white/20 uppercase font-black tracking-widest italic">Signal Comm: {new Date(app.appliedAt).toLocaleDateString()}</p>
                </div>
             </div>
          </div>

          <div className="flex items-center gap-6 self-end md:self-center">
             <div className={cn("px-10 py-4 rounded-2xl border text-[10px] uppercase font-black tracking-[0.4em] flex items-center gap-4 shadow-inner", statusColors[app.status])}>
                {app.status === 'Pending' && <Clock size={18} className="animate-pulse" />}
                {app.status === 'Accepted' && <CheckCircle2 size={18} />}
                {app.status}
             </div>
             <button className="p-5 bg-white/5 hover:bg-white text-white/20 hover:text-black rounded-2xl transition-all border border-white/10 active:scale-90 shadow-2xl">
                <ExternalLink size={24} />
             </button>
          </div>
       </div>

       {/* Neural Timeline */}
       <div className="grid md:grid-cols-4 gap-4 pt-10 border-t border-white/5 relative">
          <div className="absolute top-10 left-0 right-0 h-px bg-white/5 hidden md:block" />
          
          {[
            { label: 'Signal Sent', date: app.appliedAt, active: true },
            { label: 'Admin Review', date: app.status !== 'Pending' ? 'Complete' : 'Queued', active: app.status !== 'Pending' },
            { label: 'Nexus Match', date: app.status === 'Accepted' ? 'Success' : 'Pending', active: app.status === 'Accepted' },
            { label: 'Mission Start', date: 'Awaiting', active: false }
          ].map((step, i) => (
            <div key={step.label} className="relative pt-6">
               <div className={cn(
                 "absolute top-[-4px] left-0 w-2 h-2 rounded-full z-10 hidden md:block",
                 step.active ? "bg-brand-neon shadow-[0_0_10px_rgba(0,209,255,0.8)]" : "bg-white/10"
               )} />
               <p className={cn("text-[9px] font-black uppercase tracking-widest mb-1", step.active ? "text-brand-neon" : "text-white/20")}>{step.label}</p>
               <p className="text-[10px] font-mono text-white/40">{step.active ? step.date : '---'}</p>
            </div>
          ))}
       </div>
    </div>
  );
}
