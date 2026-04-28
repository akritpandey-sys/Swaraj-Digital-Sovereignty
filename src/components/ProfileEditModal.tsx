import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Briefcase, GraduationCap, Mail, Save, Plus, Trash2, Camera, Info, Smile } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { UserProfile, Experience, Education } from '../types';
import { cn } from '../lib/utils';
import { v4 as uuidv4 } from 'uuid';

export default function ProfileEditModal({ profile, onClose }: { profile: UserProfile, onClose: () => void }) {
  const [formData, setFormData] = useState({
    name: profile.name || '',
    headline: profile.headline || '',
    about: profile.about || '',
    profilePic: profile.profilePic || '',
    linkedinUrl: profile.linkedinUrl || '',
    workExperience: profile.workExperience || [],
    education: profile.education || [],
    skills: profile.skills || [],
    skillGenome: profile.skillGenome || []
  });
  const [newSkill, setNewSkill] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Skill Genome handlers
  const addGenomeNode = () => setFormData(p => ({
    ...p,
    skillGenome: [...(p.skillGenome || []), { name: '', level: 50, category: 'Tech' }]
  }));
  const updateGenomeNode = (index: number, updates: any) => setFormData(p => ({
    ...p,
    skillGenome: (p.skillGenome || []).map((n, i) => i === index ? { ...n, ...updates } : n)
  }));
  const removeGenomeNode = (index: number) => setFormData(p => ({
    ...p,
    skillGenome: (p.skillGenome || []).filter((_, i) => i !== index)
  }));

  // Experience handlers
  const addExp = () => setFormData(p => ({
    ...p,
    workExperience: [...p.workExperience, { id: uuidv4(), role: '', company: '', duration: '', description: '' }]
  }));
  const updateExp = (id: string, updates: Partial<Experience>) => setFormData(p => ({
    ...p,
    workExperience: p.workExperience.map(e => e.id === id ? { ...e, ...updates } : e)
  }));
  const removeExp = (id: string) => setFormData(p => ({
    ...p,
    workExperience: p.workExperience.filter(e => e.id !== id)
  }));

  // Education handlers
  const addEdu = () => setFormData(p => ({
    ...p,
    education: [...p.education, { id: uuidv4(), school: '', course: '', year: '' }]
  }));
  const updateEdu = (id: string, updates: Partial<Education>) => setFormData(p => ({
    ...p,
    education: p.education.map(e => e.id === id ? { ...e, ...updates } : e)
  }));
  const removeEdu = (id: string) => setFormData(p => ({
    ...p,
    education: p.education.filter(e => e.id !== id)
  }));

  const handleSave = async () => {
    setIsSaving(true);
    try {
       await updateDoc(doc(db, 'users', profile.uid), {
         ...formData,
         activityStats: profile.activityStats || { jobsApplied: 0, projectsCompleted: 0 }
       });
       onClose();
    } catch (e) {
       console.error(e);
    } finally {
       setIsSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-brand-bg/98 backdrop-blur-2xl">
       <motion.div initial={{ y: 50, scale: 0.95 }} animate={{ y: 0, scale: 1 }} className="glass w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[4rem] border-white/20 relative shadow-2xl scrollbar-hide">
          <div className="sticky top-0 z-10 px-12 py-8 bg-brand-bg/50 backdrop-blur-3xl border-b border-white/10 flex items-center justify-between">
             <div>
                <h2 className="text-3xl font-black tracking-tighter">REWRITE IDENTITY</h2>
                <p className="text-[10px] uppercase font-black tracking-[0.4em] text-white/20 mt-1">Core Sovereignty Manifest</p>
             </div>
             <button onClick={onClose} className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-red-500/20 hover:text-red-400 transition-all"><X /></button>
          </div>

          <div className="p-12 space-y-16">
             {/* General Info */}
             <section className="space-y-8">
                <h3 className="text-xl font-black flex items-center gap-4 text-brand-neon tracking-tighter"><User size={20} /> BASIC INTEL</h3>
                <div className="grid md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase text-white/20 tracking-widest pl-4">Full Identity</label>
                      <input value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold outline-none focus:border-brand-neon" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase text-white/20 tracking-widest pl-4">Professional Headline</label>
                      <input value={formData.headline} onChange={e => setFormData(p => ({ ...p, headline: e.target.value }))} placeholder="Sovereign AI Architect" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold outline-none focus:border-brand-neon" />
                   </div>
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase text-white/20 tracking-widest pl-4">Avatar Sync Link (URL)</label>
                      <input value={formData.profilePic} onChange={e => setFormData(p => ({ ...p, profilePic: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold outline-none focus:border-brand-neon" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase text-white/20 tracking-widest pl-4">LinkedIn Profile Loop</label>
                      <input value={formData.linkedinUrl} onChange={e => setFormData(p => ({ ...p, linkedinUrl: e.target.value }))} placeholder="https://linkedin.com/in/..." className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold outline-none focus:border-brand-neon" />
                   </div>
                </div>
                <div className="space-y-4">
                   <label className="text-[10px] font-black uppercase text-white/20 tracking-widest pl-4">About the Entity (Self-Description)</label>
                   <textarea value={formData.about} onChange={e => setFormData(p => ({ ...p, about: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-3xl p-8 font-medium outline-none focus:border-brand-neon min-h-[150px] resize-none" />
                </div>
             </section>

             {/* Experience Section */}
             <section className="space-y-8">
                <div className="flex items-center justify-between">
                   <h3 className="text-xl font-black flex items-center gap-4 text-brand-purple tracking-tighter"><Briefcase size={20} /> CHRONOLOGICAL SERVICE</h3>
                   <button onClick={addExp} className="px-5 py-2 bg-brand-purple text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform"><Plus size={14} /> New Record</button>
                </div>
                
                <div className="space-y-6">
                   {formData.workExperience.map((exp) => (
                      <div key={exp.id} className="p-8 bg-white/5 border border-white/5 rounded-[2.5rem] space-y-6 relative group">
                         <button onClick={() => removeExp(exp.id)} className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 p-2 text-white/20 hover:text-red-400 transition-all"><Trash2 size={16} /></button>
                         <div className="grid md:grid-cols-3 gap-6">
                            <input placeholder="Role" value={exp.role} onChange={e => updateExp(exp.id, { role: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold" />
                            <input placeholder="Project / Company" value={exp.company} onChange={e => updateExp(exp.id, { company: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold" />
                            <input placeholder="Duration (e.g. 2022 - 2024)" value={exp.duration} onChange={e => updateExp(exp.id, { duration: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold" />
                         </div>
                         <textarea placeholder="Contributions..." value={exp.description} onChange={e => updateExp(exp.id, { description: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-xs font-medium min-h-[80px] resize-none" />
                      </div>
                   ))}
                </div>
             </section>

             {/* Education Section */}
             <section className="space-y-8">
                <div className="flex items-center justify-between">
                   <h3 className="text-xl font-black flex items-center gap-4 text-brand-neon tracking-tighter"><GraduationCap size={20} /> ACADEMIC LOOPS</h3>
                   <button onClick={addEdu} className="px-5 py-2 bg-brand-neon text-black rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform"><Plus size={14} /> Link Node</button>
                </div>

                <div className="space-y-6">
                   {formData.education.map((edu) => (
                      <div key={edu.id} className="p-8 bg-white/5 border border-white/5 rounded-[2.5rem] space-y-6 relative group">
                         <button onClick={() => removeEdu(edu.id)} className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 p-2 text-white/20 hover:text-red-400 transition-all"><Trash2 size={16} /></button>
                         <div className="grid md:grid-cols-3 gap-6">
                            <input placeholder="Protocol / School" value={edu.school} onChange={e => updateEdu(edu.id, { school: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold" />
                            <input placeholder="Specialization / Course" value={edu.course} onChange={e => updateEdu(edu.id, { course: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold" />
                            <input placeholder="Year" value={edu.year} onChange={e => updateEdu(edu.id, { year: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold" />
                         </div>
                      </div>
                   ))}
                </div>
             </section>

             {/* Skills Section */}
             <section className="space-y-8">
                <div className="flex items-center justify-between">
                   <h3 className="text-xl font-black flex items-center gap-4 text-brand-neon tracking-tighter"><Trash2 size={20} className="text-brand-purple" /> APTITUDE TAGS</h3>
                   <div className="flex gap-4">
                      <input 
                        value={newSkill} 
                        onChange={e => setNewSkill(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === 'Enter' && newSkill.trim()) {
                                setFormData(p => ({ ...p, skills: [...p.skills, newSkill.trim()] }));
                                setNewSkill('');
                            }
                        }}
                        placeholder="Add skill tag..." 
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold w-40 outline-none focus:border-brand-neon" 
                      />
                      <button 
                        onClick={() => {
                            if (newSkill.trim()) {
                                setFormData(p => ({ ...p, skills: [...p.skills, newSkill.trim()] }));
                                setNewSkill('');
                            }
                        }}
                        className="p-2 bg-brand-neon text-black rounded-xl"
                      >
                        <Plus size={16} />
                      </button>
                   </div>
                </div>
                <div className="flex flex-wrap gap-3">
                   {formData.skills.map((skill, index) => (
                      <div key={index} className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl group hover:border-red-500/30 transition-all">
                         <span className="text-[10px] uppercase font-black tracking-widest">{skill}</span>
                         <button onClick={() => setFormData(p => ({ ...p, skills: p.skills.filter((_, i) => i !== index) }))} className="text-white/20 hover:text-red-400">
                            <X size={12} />
                         </button>
                      </div>
                   ))}
                </div>
             </section>

             {/* Skill Genome Section */}
             <section className="space-y-8">
                <div className="flex items-center justify-between">
                   <h3 className="text-xl font-black flex items-center gap-4 text-brand-purple tracking-tighter"><Save size={20} className="text-brand-neon" /> NEURAL GENOME</h3>
                   <button onClick={addGenomeNode} className="px-5 py-2 bg-brand-neon text-black rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform"><Plus size={14} /> Add Skill Vector</button>
                </div>
                <div className="grid gap-6">
                   {formData.skillGenome.map((node, i) => (
                      <div key={i} className="p-8 bg-white/5 border border-white/5 rounded-[2.5rem] flex flex-col md:flex-row gap-8 relative group">
                         <button onClick={() => removeGenomeNode(i)} className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 p-2 text-white/20 hover:text-red-400 transition-all"><Trash2 size={16} /></button>
                         <div className="flex-1 space-y-4">
                            <label className="text-[9px] font-black tracking-widest text-white/20 uppercase">Skill Identity</label>
                            <input value={node.name} onChange={e => updateGenomeNode(i, { name: e.target.value })} placeholder="v.0 - Skill Name" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:border-brand-neon" />
                         </div>
                         <div className="w-40 space-y-4">
                            <label className="text-[9px] font-black tracking-widest text-white/20 uppercase">Category</label>
                            <select value={node.category} onChange={e => updateGenomeNode(i, { category: e.target.value as any })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-black outline-none appearance-none">
                               <option value="Tech">Tech</option>
                               <option value="Business">Business</option>
                               <option value="Creative">Creative</option>
                               <option value="Special">Special</option>
                            </select>
                         </div>
                         <div className="flex-1 space-y-4">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-[9px] font-black tracking-widest text-white/20 uppercase">Aptitude level</label>
                                <span className="text-[10px] font-mono font-black text-brand-neon">{node.level}%</span>
                            </div>
                            <input type="range" value={node.level} onChange={e => updateGenomeNode(i, { level: parseInt(e.target.value) })} className="w-full accent-brand-neon bg-white/5 h-2 rounded-lg appearance-none cursor-pointer" />
                         </div>
                      </div>
                   ))}
                </div>
             </section>

             <div className="flex gap-4 pt-8">
                <button 
                  onClick={handleSave} 
                  disabled={isSaving}
                  className="flex-1 bg-white text-black py-6 rounded-[2rem] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-4 hover:scale-105 transition-all shadow-2xl active:scale-95"
                >
                   {isSaving ? 'SEQUENCING...' : <><Save size={18} /> COMMIT CHANGES</>}
                </button>
                <button onClick={onClose} className="px-10 bg-white/5 border border-white/10 rounded-[2rem] text-xs font-black uppercase tracking-widest hover:bg-white/10">ABORT</button>
             </div>
          </div>
       </motion.div>
    </motion.div>
  );
}
