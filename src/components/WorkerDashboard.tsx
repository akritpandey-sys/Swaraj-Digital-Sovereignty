import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, Search, Info, User, Briefcase, Zap, Star, MapPin, 
  ExternalLink, Filter, Globe, FileText, CheckCircle2, Clock, 
  Check, ChevronRight, Shield, Activity, X, Mail, 
  Image as ImageIcon, GraduationCap, Edit3, Grid, 
  List as ListIcon, Linkedin, Calendar, Send, Link as LinkIcon, Upload
} from 'lucide-react';
import { collection, query, where, getDocs, doc, setDoc, onSnapshot, getDoc, addDoc, orderBy, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import { Job, UserProfile, Application, Project, Post, ScreeningQuestion, Submission } from '../types';
import { cn } from '../lib/utils';
import SocialFeed from './SocialFeed';
import DigitalIdentityHub from './DigitalIdentityHub';
import Discover from './Discover';
import Channels from './Channels';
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
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPostModal, setShowPostModal] = useState(false);
  const [applyingTo, setApplyingTo] = useState<{ type: 'job' | 'project', data: Job | Project } | null>(null);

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

    const unsubSubmissions = onSnapshot(query(collection(db, 'submissions'), where('userId', '==', profile.uid)), (s) => {
      setSubmissions(s.docs.map(d => ({ id: d.id, ...d.data() } as Submission)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'submissions'));

    return () => { unsubJobs(); unsubProjects(); unsubApps(); unsubSubmissions(); };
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
             {/* Identity Progress Header */}
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
                <div className="space-y-2">
                    <h2 className="text-4xl font-black uppercase tracking-tighter">Sector Horizon</h2>
                    <p className="text-[10px] text-white/40 uppercase font-black tracking-[0.4em]">Operations &bull; Marketplace &bull; Syncs</p>
                </div>
                <div className="flex gap-4">
                    <div className="glass px-10 py-6 rounded-3xl border-white/5 flex flex-col items-center">
                        <span className="text-[10px] uppercase font-black text-white/20 tracking-widest mb-1">Engagements</span>
                        <span className="text-3xl font-mono font-black">{applications.length}</span>
                    </div>
                    <div className="glass px-10 py-6 rounded-3xl border-white/5 flex flex-col items-center">
                        <span className="text-[10px] uppercase font-black text-white/20 tracking-widest mb-1">Reputation</span>
                        <span className="text-3xl font-mono font-black text-brand-neon">{profile.reputation?.executionScore || 0}</span>
                    </div>
                </div>
             </div>

             {/* Recommended Section */}
             {recommendedJobs.length > 0 && (
               <section className="space-y-8">
                 <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-brand-neon/10 rounded-2xl flex items-center justify-center text-brand-neon border border-brand-neon/20 shadow-2xl">
                     <Star size={24} fill="currentColor" />
                   </div>
                   <h3 className="text-3xl font-black tracking-tighter uppercase font-mono">NEURAL RECOMMS</h3>
                 </div>
                 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                   {recommendedJobs.map(job => (
                     <JobCard 
                       key={job.id} 
                       job={job} 
                       recommended 
                       workerId={profile.uid} 
                       isApplied={applications.some(a => a.targetId === job.id)}
                       onApply={() => setApplyingTo({ type: 'job', data: job })}
                     />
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
                   <h3 className="text-3xl font-black tracking-tighter uppercase font-mono">MISSION HUB</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                   {projects.filter(p => p.status === 'Pending').map(project => (
                     <ProjectMarketCard 
                        key={project.id} 
                        project={project} 
                        workerId={profile.uid} 
                        isApplied={applications.some(a => a.targetId === project.id)}
                        onApply={() => setApplyingTo({ type: 'project', data: project })}
                     />
                   ))}
                </div>
             </section>

             {/* History */}
             <section className="space-y-8">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-white/20 border border-white/10 shadow-2xl">
                      <Clock size={24} />
                   </div>
                   <h3 className="text-3xl font-black tracking-tighter uppercase font-mono">SYNC STATUS</h3>
                </div>
                <div className="grid gap-6">
                   {applications.map(app => (
                     <ApplicationStatusCard 
                        key={app.id} 
                        app={app} 
                        jobs={jobs} 
                        projects={projects} 
                        submissions={submissions.filter(s => s.projectId === app.targetId)}
                     />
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

      {applyingTo && (
          <ApplyModal 
            target={applyingTo.data} 
            type={applyingTo.type} 
            workerId={profile.uid} 
            onClose={() => setApplyingTo(null)} 
          />
      )}

      {showPostModal && <PostCreationModal profile={profile} onClose={() => setShowPostModal(false)} />}
    </>
  );
}

function ApplyModal({ target, type, workerId, onClose }: { 
    target: Job | Project; 
    type: 'job' | 'project'; 
    workerId: string;
    onClose: () => void;
}) {
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const questions: ScreeningQuestion[] = (target as any).screeningQuestions || [];

    const handleApply = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await addDoc(collection(db, 'applications'), {
                targetId: target.id,
                targetType: type,
                applicantId: workerId,
                status: 'Pending',
                answers: answers,
                appliedAt: new Date().toISOString()
            });
            onClose();
        } catch (err) { console.error(err); }
        finally { setSubmitting(false); }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-brand-bg/95 backdrop-blur-3xl overflow-y-auto">
             <div className="absolute inset-0" onClick={onClose} />
             <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="glass p-12 rounded-[4rem] w-full max-w-2xl border-white/20 relative my-auto">
                <h3 className="text-4xl font-black mb-12 uppercase tracking-tighter leading-none">INITIALIZE SYNC: <span className="text-brand-neon">{target.title}</span></h3>
                
                <form onSubmit={handleApply} className="space-y-10">
                    {questions.length > 0 ? (
                        <div className="space-y-8">
                            <h4 className="text-[10px] uppercase font-black text-white/20 tracking-widest border-b border-white/5 pb-4">Screening Protocols</h4>
                            {questions.map((q) => (
                                <div key={q.id} className="space-y-4">
                                    <label className="text-sm font-black text-white/60 block">{q.question}</label>
                                    {q.type === 'rating' ? (
                                        <div className="flex gap-4">
                                            {[1,2,3,4,5,6,7,8,9,10].map(val => (
                                                <button 
                                                  key={val}
                                                  type="button"
                                                  onClick={() => setAnswers({...answers, [q.id]: val.toString()})}
                                                  className={cn(
                                                      "w-10 h-10 rounded-xl border flex items-center justify-center text-[10px] font-black transition-all",
                                                      answers[q.id] === val.toString() ? "bg-brand-neon text-black border-brand-neon" : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                                                  )}
                                                >
                                                    {val}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <textarea 
                                          required
                                          rows={3}
                                          value={answers[q.id] || ''}
                                          onChange={e => setAnswers({...answers, [q.id]: e.target.value})}
                                          className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-sm font-medium outline-none focus:border-brand-neon transition-all resize-none"
                                          placeholder="Enter protocol response..."
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 bg-brand-neon/5 border border-brand-neon/20 rounded-3xl">
                            <p className="text-lg text-white/60 italic font-medium">"No specific screening protocols required for this mission. Confirm engagement to proceed."</p>
                        </div>
                    )}

                    <div className="flex gap-6 pt-6">
                        <button type="button" onClick={onClose} className="flex-1 py-6 bg-white/5 hover:bg-white/10 rounded-3xl text-[10px] font-black uppercase tracking-widest">Abort</button>
                        <button disabled={submitting} type="submit" className="flex-1 py-6 bg-brand-neon text-black rounded-3xl text-[10px] font-black uppercase tracking-widest shadow-2xl">
                            {submitting ? 'TRANSMITTING...' : 'CONFIRM SYNC'}
                        </button>
                    </div>
                </form>
             </motion.div>
        </motion.div>
    );
}

interface JobCardProps {
  key?: any;
  job: Job;
  recommended?: boolean;
  workerId: string;
  isApplied?: boolean;
  onApply: () => void;
}

function JobCard({ job, recommended, workerId, isApplied, onApply }: JobCardProps) {
  return (
    <div className={cn(
      "glass p-8 rounded-[3rem] group hover:border-white/20 transition-all border-white/5 flex flex-col",
      recommended && "bg-gradient-to-br from-brand-neon/5 to-transparent border-brand-neon/20 shadow-[0_0_50px_rgba(0,209,255,0.05)]"
    )}>
      <div className="flex items-start justify-between mb-8">
        <div className="p-4 bg-white/5 rounded-2xl group-hover:text-brand-neon group-hover:scale-110 transition-all border border-white/10">
          <Zap size={28} />
        </div>
        <div className="text-right">
            <span className="text-[10px] uppercase font-black tracking-widest text-white/20 block mb-1">{job.salary || 'Sync Ready'}</span>
            <span className="text-[10px] text-brand-neon font-black">{job.openings} Openings</span>
        </div>
      </div>
      
      <h4 className="text-2xl font-black mb-3 tracking-tighter uppercase">{job.title}</h4>
      <p className="text-sm text-white/40 line-clamp-3 mb-8 font-medium leading-relaxed italic">"{job.description}"</p>
      
      <div className="flex flex-wrap gap-2 mb-8 mt-auto">
        {(job.skillsRequired || []).map(skill => (
          <span key={skill} className="text-[9px] font-black uppercase py-1.5 px-4 bg-white/5 rounded-[1rem] border border-white/10 group-hover:border-brand-neon/20 transition-colors">{skill}</span>
        ))}
      </div>

      <button 
        onClick={onApply}
        disabled={isApplied}
        className={cn(
          "w-full py-5 rounded-[2rem] text-[10px] uppercase font-black tracking-[0.3em] transition-all flex items-center justify-center gap-3 shadow-xl",
          isApplied 
            ? "bg-green-500/10 text-green-400 border border-green-500/20" 
            : "bg-white text-black hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] active:scale-95"
        )}
      >
        {isApplied ? <><Check size={16} /> Mission Engaged</> : 'INITIATE SYNC'}
      </button>
    </div>
  );
}

interface ProjectMarketCardProps {
  key?: any;
  project: Project;
  workerId: string;
  isApplied?: boolean;
  onApply: () => void;
}

function ProjectMarketCard({ project, workerId, isApplied, onApply }: ProjectMarketCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="glass p-10 rounded-[4rem] border-white/5 hover:border-brand-purple/30 transition-all group bg-gradient-to-br from-brand-purple/5 to-transparent relative overflow-hidden">
       <div className="absolute top-0 right-0 w-40 h-40 bg-brand-purple/10 blur-[80px] -mr-20 -mt-20 group-hover:bg-brand-purple/20 transition-all" />
       
       <div className="flex justify-between items-start mb-10 relative z-10">
          <div className="p-5 bg-brand-purple/10 rounded-2xl border border-brand-purple/20 text-brand-purple shadow-[0_0_30px_rgba(157,78,221,0.2)] group-hover:scale-110 transition-transform overflow-hidden">
             {project.projectImage ? <img referrerPolicy="no-referrer" src={project.projectImage} className="w-full h-full object-cover" /> : <Globe size={32} />}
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
            onClick={onApply}
            disabled={isApplied}
            className={cn(
              "flex-1 py-5 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all shadow-xl",
              isApplied 
                ? "bg-green-500/20 text-green-400 border border-green-500/30" 
                : "bg-brand-neon text-black hover:shadow-[0_0_40px_rgba(0,209,255,0.4)]"
            )}
          >
            {isApplied ? 'ENGAGED' : 'INITIATE'}
          </button>
       </div>

       {showDetails && (
         <ProjectDetailsModal project={project} onClose={() => setShowDetails(false)} onApply={onApply} applied={isApplied} />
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
            <p className="text-white/40 text-[12px] uppercase tracking-[0.6em] font-black mt-4">Operational Briefing &bull; Skill Matrix Req</p>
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
              <div className="space-y-3">
                 <p className="text-[12px] font-black uppercase text-white/20 tracking-[0.3em]">Resource yield</p>
                 <p className="text-5xl font-mono font-black text-white tracking-tighter">₹{project.budget.toLocaleString()}</p>
              </div>
              <div className="space-y-3">
                 <p className="text-[12px] font-black uppercase text-white/20 tracking-[0.3em]">Operational window</p>
                 <p className="text-5xl font-mono font-black text-white tracking-tighter">{project.deadline} Days</p>
              </div>
              <div className="space-y-3">
                 <p className="text-[12px] font-black uppercase text-white/20 tracking-[0.3em]">Team Quota</p>
                 <p className="text-5xl font-mono font-black text-white tracking-tighter">{project.maxParticipants || '∞'}</p>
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
           </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface ApplicationStatusCardProps {
  key?: any;
  app: Application;
  jobs: Job[];
  projects: Project[];
  submissions: Submission[];
}

function ApplicationStatusCard({ app, jobs, projects, submissions }: ApplicationStatusCardProps) {
  const target = app.targetType === 'job' 
    ? jobs.find(j => j.id === app.targetId) 
    : projects.find(p => p.id === app.targetId);

  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const statusColors = {
    'Pending': 'text-white/40 border-white/10 bg-white/5',
    'Reviewed': 'text-brand-purple border-brand-purple/20 bg-brand-purple/5',
    'Accepted': 'text-green-400 border-green-500/20 bg-green-500/5',
    'Rejected': 'text-red-400 border-red-500/20 bg-red-500/5',
    'Interview Scheduled': 'text-brand-neon border-brand-neon/20 bg-brand-neon/5'
  };

  if (!target) return null;

  return (
    <div className="glass p-10 rounded-[3.5rem] border-white/5 hover:border-white/10 transition-all group bg-gradient-to-br from-white/2 to-transparent">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex items-center gap-8">
             <div className={cn(
               "w-20 h-20 rounded-[2.5rem] flex items-center justify-center shadow-2xl relative", 
               app.targetType === 'job' ? "bg-brand-neon/10 text-brand-neon border border-brand-neon/20" : "bg-brand-purple/10 text-brand-purple border border-brand-purple/20"
             )}>
                {app.targetType === 'job' ? <Zap size={32} /> : <Globe size={32} />}
             </div>
             <div>
                <h5 className="font-black text-3xl tracking-tighter leading-none mb-3 uppercase">{target.title}</h5>
                <p className="text-[10px] text-white/20 uppercase font-black tracking-widest italic">{new Date(app.appliedAt).toLocaleDateString()}</p>
             </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
             {app.interview && app.status === 'Interview Scheduled' && (
                 <div className="px-6 py-4 bg-brand-purple/10 border border-brand-purple/20 rounded-2xl flex items-center gap-4">
                    <Calendar size={16} className="text-brand-purple" />
                    <div>
                        <p className="text-[8px] font-black uppercase text-white/40 tracking-widest">Interview Hub</p>
                        <p className="text-xs font-bold">{app.interview.date} @ {app.interview.time}</p>
                    </div>
                    <a href={app.interview.link} target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg hover:bg-brand-neon hover:text-black transition-all">
                        <ExternalLink size={14} />
                    </a>
                 </div>
             )}
             
             {app.status === 'Accepted' && app.targetType === 'project' && (
                 <button 
                   onClick={() => setShowSubmitModal(true)}
                   className="px-8 py-4 bg-brand-neon text-black rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2"
                 >
                    <Upload size={14} /> {submissions.length > 0 ? 'Submit Revision' : 'Submit Artifact'}
                 </button>
             )}

             <div className={cn("px-10 py-4 rounded-2xl border text-[10px] uppercase font-black tracking-[0.4em] flex items-center gap-4 shadow-inner", statusColors[app.status])}>
                {app.status}
             </div>
          </div>
       </div>

       {showSubmitModal && (
           <SubmissionModal 
             project={target as Project} 
             workerId={app.applicantId} 
             onClose={() => setShowSubmitModal(false)} 
           />
       )}
    </div>
  );
}

function SubmissionModal({ project, workerId, onClose }: { project: Project; workerId: string; onClose: () => void }) {
    const [formData, setFormData] = useState({ message: '', link: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await addDoc(collection(db, 'submissions'), {
                projectId: project.id,
                userId: workerId,
                message: formData.message,
                links: formData.link ? [{ name: 'Project Link', url: formData.link }] : [],
                files: [],
                status: 'Pending',
                submittedAt: new Date().toISOString()
            });
            onClose();
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/90 backdrop-blur-3xl">
             <div className="absolute inset-0" onClick={onClose} />
             <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="glass p-12 rounded-[4rem] w-full max-w-xl border-white/20 relative">
                <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">Submit Operation Artifacts</h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Archive Message</label>
                        <textarea required value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-sm font-medium outline-none focus:border-brand-neon transition-all resize-none" rows={4} />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase font-black tracking-widest text-white/20 ml-1">Asset Link (GitHub/Drive)</label>
                        <input value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-sm font-bold outline-none focus:border-brand-neon transition-all" />
                    </div>
                    <div className="flex gap-4 pt-4">
                        <button type="submit" disabled={loading} className="flex-1 py-5 bg-brand-neon text-black rounded-3xl text-[10px] font-black uppercase tracking-widest shadow-2xl flex items-center justify-center gap-2">
                            <Send size={16} /> {loading ? 'TRANSMITTING...' : 'SYNC ARTIFACTS'}
                        </button>
                    </div>
                </form>
             </motion.div>
        </motion.div>
    );
}
