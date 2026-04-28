import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Image as ImageIcon, FileText, Globe, Hash, Zap, PlusCircle, Paperclip, 
  Upload, Cloud, Video, Monitor, ChevronRight, ChevronLeft, Send, Save, Eye, EyeOff, 
  Settings, Calendar, Layout, Trash2, Brain, Target, Lightbulb, TrendingUp, Sparkles, Type, Quote
} from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { UserProfile, Post, PostType } from '../types';
import { cn } from '../lib/utils';
import { enhancePost, fixGrammar, addEngagementHooks } from '../services/geminiService';

type PostStatus = 'Published' | 'Draft' | 'Archived';
type Visibility = 'Public' | 'Private';
type MediaType = 'image' | 'video' | 'file';

export default function PostCreationModal({ profile, onClose }: { profile: UserProfile, onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState<string | null>(null);
  
  // Form State
  const [postType, setPostType] = useState<PostType>('Insight');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [category, setCategory] = useState('AI / Machine Learning');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<MediaType>('image');
  
  const [visibility, setVisibility] = useState<Visibility>('Public');
  const [status, setStatus] = useState<PostStatus>('Published');
  const [coverImage, setCoverImage] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');

  // Action specific
  const [actionType, setActionType] = useState<'Hiring' | 'Collaboration' | 'Launch'>('Collaboration');
  const [ctaLabel, setCtaLabel] = useState('SYNC NOW');
  const [ctaLink, setCtaLink] = useState('');

  // Knowledge specific
  const [knowledgeTopic, setKnowledgeTopic] = useState('');
  const [knowledgePoints, setKnowledgePoints] = useState(['']);
  const [knowledgeSummary, setKnowledgeSummary] = useState('');

  // Opportunity specific
  const [oppTitle, setOppTitle] = useState('');
  const [oppEarning, setOppEarning] = useState('');
  const [oppSteps, setOppSteps] = useState(['']);

  const nextStep = () => setStep(s => Math.min(s + 1, 4));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleAIAction = async (action: 'enhance' | 'fix' | 'hooks') => {
    if (!caption.trim() || isEnhancing) return;
    setIsEnhancing(action);
    try {
      let result = '';
      if (action === 'enhance') result = await enhancePost(caption, postType);
      else if (action === 'fix') result = await fixGrammar(caption);
      else if (action === 'hooks') result = await addEngagementHooks(caption);
      
      if (result) setCaption(result);
    } finally {
      setIsEnhancing(null);
    }
  };

  const handlePublish = async (finalStatus: PostStatus = 'Published') => {
    if (!caption.trim()) {
      setStep(2);
      return;
    }
    
    setIsSubmitting(true);
    try {
      const postData: any = {
        userId: profile.uid,
        authorName: profile.name || 'Anonymous Intelligence',
        authorPhoto: profile.profilePic || null,
        type: postType,
        title: title.trim() || null,
        caption: caption.trim(),
        hashtags: hashtags.split(/[,\s]+/).filter(t => t.length > 0).map(t => t.replace('#', '')),
        category: category || 'General',
        tags: tags || [],
        visibility: visibility || 'Public',
        status: finalStatus,
        scheduledAt: scheduledAt || null,
        mediaUrl: mediaUrl ? (mediaUrl.trim() || null) : null,
        mediaType: mediaType || 'image',
        coverImage: coverImage ? (coverImage.trim() || null) : null,
        likes: [],
        views: 0,
        createdAt: new Date().toISOString(),
        // Extra data
        actionType: postType === 'Action' ? (actionType || 'Collaboration') : null,
        ctaLabel: postType === 'Action' ? (ctaLabel || null) : null,
        ctaLink: postType === 'Action' ? (ctaLink || null) : null,
        knowledgeData: postType === 'Knowledge' ? {
          topic: knowledgeTopic || '',
          keyPoints: (knowledgePoints || []).filter(p => p && p.trim()),
          summary: knowledgeSummary || ''
        } : null,
        opportunityData: postType === 'Opportunity' ? {
          title: oppTitle || '',
          earningPotential: oppEarning || '',
          steps: (oppSteps || []).filter(s => s && s.trim())
        } : null
      };

      // Sanitize: ensure no undefined values reach Firestore
      Object.keys(postData).forEach(key => {
        if (postData[key] === undefined) {
          postData[key] = null;
        }
      });

      await addDoc(collection(db, 'posts'), postData);
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const signalTypes = [
    { id: 'Insight', icon: <Brain size={24} />, label: 'Insight Signal', desc: 'Text-based thoughts & philosophy' },
    { id: 'Media', icon: <ImageIcon size={24} />, label: 'Media Drop', desc: 'Visual storytelling and assets' },
    { id: 'Action', icon: <Zap size={24} />, label: 'Action Signal', desc: 'Launches, collaborations, hiring' },
    { id: 'Knowledge', icon: <Lightbulb size={24} />, label: 'Knowledge Card', desc: 'Educational framework & notes' },
    { id: 'Opportunity', icon: <TrendingUp size={24} />, label: 'Opportunity Drop', desc: 'Income & growth missions' },
  ];

  const categories = [
    'AI / Machine Learning',
    'Self Sovereignty',
    'Wealth Systems',
    'Future Tech',
    'Digital Identity'
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-brand-bg/95 backdrop-blur-3xl overflow-y-auto"
    >
       <motion.div 
         initial={{ scale: 0.9, y: 30 }}
         animate={{ scale: 1, y: 0 }}
         className="glass p-1 rounded-[4rem] w-full max-w-4xl border-white/20 relative shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden my-auto"
       >
          <div className="bg-brand-bg/40 backdrop-blur-3xl rounded-[3.8rem] p-10 md:p-14">
            <div className="absolute top-0 right-0 w-96 h-96 bg-brand-neon/5 blur-[120px] -mr-48 -mt-48" />
            
            {/* Header */}
            <div className="flex items-center justify-between mb-8 relative z-10">
               <div className="flex items-center gap-6">
                  <div className="p-5 bg-brand-neon/10 rounded-3xl border border-brand-neon/20 shadow-[0_0_40px_rgba(0,209,255,0.15)] text-brand-neon">
                     <PlusCircle size={32} />
                  </div>
                  <div>
                     <h3 className="text-4xl font-black tracking-tighter">EMIT SIGNAL</h3>
                     <p className="text-[10px] uppercase font-black text-white/20 tracking-[0.5em] mt-1">Sovereign Protocol • Step {step} of 4</p>
                  </div>
               </div>
               <button onClick={onClose} className="p-4 text-white/20 hover:text-white transition-all bg-white/5 rounded-2xl border border-white/10 hover:bg-red-500/10 hover:text-red-400 group">
                  <X size={24} className="group-hover:rotate-90 transition-transform" />
               </button>
            </div>

            {/* Step Indicators */}
            <div className="flex items-center gap-4 mb-8 relative z-10 overflow-x-auto pb-4 scrollbar-hide">
               {[
                 { id: 1, label: 'Signal Type', icon: <Hash size={14} /> },
                 { id: 2, label: 'Core Intel', icon: <FileText size={14} /> },
                 { id: 3, label: 'Enhancement', icon: <Sparkles size={14} /> },
                 { id: 4, label: 'Broadcast', icon: <Send size={14} /> }
               ].map((s) => (
                 <div key={s.id} className="flex items-center shrink-0">
                    <button 
                      onClick={() => s.id < step && setStep(s.id)}
                      className={cn(
                        "flex items-center gap-3 px-6 py-3 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                        step === s.id ? "bg-brand-neon text-black border-brand-neon shadow-[0_0_20px_rgba(0,209,255,0.4)]" : 
                        step > s.id ? "bg-brand-neon/10 text-brand-neon border-brand-neon/20" : "bg-white/5 text-white/20 border-white/10"
                      )}
                    >
                       {s.icon} {s.label}
                    </button>
                    {s.id < 4 && <div className="w-8 h-px bg-white/10 mx-2" />}
                 </div>
               ))}
            </div>

            {/* Steps Content */}
            <div className="min-h-[400px] relative z-10">
               <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                       <h4 className="text-xl font-bold tracking-tight text-white/50 px-4">Select Transmission Protocol</h4>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {signalTypes.map(type => (
                            <button 
                              key={type.id}
                              onClick={() => { setPostType(type.id as PostType); nextStep(); }}
                              className={cn(
                                "flex items-center gap-6 p-6 rounded-[2.5rem] border text-left transition-all group",
                                postType === type.id ? "bg-brand-neon/10 border-brand-neon shadow-[0_0_30px_rgba(0,209,255,0.1)]" : "bg-white/5 border-white/10 hover:bg-white/10"
                              )}
                            >
                               <div className={cn(
                                 "p-5 rounded-2xl transition-all",
                                 postType === type.id ? "bg-brand-neon text-black shadow-[0_0_20px_rgba(0,209,255,0.4)]" : "bg-white/5 text-white/40 group-hover:text-white"
                               )}>
                                  {type.icon}
                               </div>
                               <div>
                                  <h5 className="text-lg font-black tracking-tight">{type.label}</h5>
                                  <p className="text-[10px] uppercase font-bold text-white/30 tracking-widest mt-1">{type.desc}</p>
                               </div>
                            </button>
                          ))}
                       </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                       {/* Context Input based on PostType */}
                       <div className="space-y-6">
                          {postType === 'Insight' && (
                            <div className="space-y-4">
                               <label className="text-[10px] uppercase font-black text-brand-neon tracking-widest pl-4">Raw Thought</label>
                               <textarea 
                                 value={caption}
                                 onChange={(e) => setCaption(e.target.value)}
                                 placeholder="What neural pathways are firing? Drop your insight..."
                                 className="w-full bg-white/5 border border-white/10 rounded-[2.5rem] p-8 text-lg font-bold focus:border-brand-neon outline-none min-h-[250px] resize-none"
                                 autoFocus
                               />
                            </div>
                          )}

                          {postType === 'Media' && (
                            <div className="grid md:grid-cols-2 gap-8">
                               <div className="space-y-6">
                                  <div className="space-y-4">
                                     <label className="text-[10px] uppercase font-black text-white/30 tracking-widest pl-4">Asset Matrix Source (URL)</label>
                                     <input 
                                       value={mediaUrl}
                                       onChange={(e) => setMediaUrl(e.target.value)}
                                       placeholder="Cloud Storage / Unsplash URL"
                                       className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold focus:border-brand-neon outline-none"
                                     />
                                  </div>
                                  <div className="space-y-4">
                                     <label className="text-[10px] uppercase font-black text-white/30 tracking-widest pl-4">Caption</label>
                                     <textarea 
                                       value={caption}
                                       onChange={(e) => setCaption(e.target.value)}
                                       placeholder="The story behind this asset..."
                                       className="w-full bg-white/5 border border-white/10 rounded-[2rem] p-6 text-sm font-medium focus:border-brand-neon outline-none min-h-[120px] resize-none"
                                     />
                                  </div>
                               </div>
                               <div className="aspect-square bg-white/5 border-2 border-dashed border-white/10 rounded-[3rem] overflow-hidden flex items-center justify-center">
                                  {mediaUrl ? <img src={mediaUrl} alt="" className="w-full h-full object-cover" /> : <ImageIcon size={48} className="text-white/10" />}
                               </div>
                            </div>
                          )}

                          {postType === 'Action' && (
                            <div className="space-y-8">
                               <div className="grid grid-cols-3 gap-4">
                                  {['Hiring', 'Collaboration', 'Launch'].map(t => (
                                    <button 
                                      key={t}
                                      onClick={() => setActionType(t as any)}
                                      className={cn(
                                        "p-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all",
                                        actionType === t ? "bg-brand-neon text-black" : "bg-white/5 border-white/10 text-white/30"
                                      )}
                                    >
                                       {t}
                                    </button>
                                  ))}
                               </div>
                               <div className="space-y-4">
                                  <label className="text-[10px] uppercase font-black text-white/30 tracking-widest pl-4">Action Intel</label>
                                  <textarea 
                                    value={caption}
                                    onChange={(e) => setCaption(e.target.value)}
                                    placeholder="Brief the network on this action..."
                                    className="w-full bg-white/5 border border-white/10 rounded-[2rem] p-6 text-sm font-medium focus:border-brand-neon outline-none min-h-[120px] resize-none"
                                  />
                               </div>
                               <div className="grid md:grid-cols-2 gap-4">
                                  <input value={ctaLabel} onChange={e => setCtaLabel(e.target.value)} placeholder="Button Label (e.g. APPLY)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold" />
                                  <input value={ctaLink} onChange={e => setCtaLink(e.target.value)} placeholder="Node URL (Link)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-bold" />
                                </div>
                            </div>
                          )}

                          {postType === 'Knowledge' && (
                            <div className="space-y-6">
                               <input value={knowledgeTopic} onChange={e => setKnowledgeTopic(e.target.value)} placeholder="Intel Topic..." className="w-full bg-white/5 border-white/10 rounded-2xl p-6 text-xl font-black" />
                               <textarea 
                                 value={caption}
                                 onChange={(e) => setCaption(e.target.value)}
                                 placeholder="Framework context..."
                                 className="w-full bg-white/5 border border-white/10 rounded-[2rem] p-6 text-sm font-medium focus:border-brand-neon outline-none min-h-[100px] resize-none"
                               />
                               <div className="space-y-2">
                                  <p className="text-[10px] uppercase font-black text-white/20 tracking-widest px-4">Key Data Points</p>
                                  {knowledgePoints.map((p, i) => (
                                    <input 
                                      key={i} value={p} 
                                      onChange={e => {
                                        const newPoints = [...knowledgePoints];
                                        newPoints[i] = e.target.value;
                                        setKnowledgePoints(newPoints);
                                      }}
                                      onKeyDown={e => e.key === 'Enter' && setKnowledgePoints([...knowledgePoints, ''])}
                                      placeholder={`Node ${i+1}`}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-3 text-xs font-bold"
                                    />
                                  ))}
                                  <button onClick={() => setKnowledgePoints([...knowledgePoints, ''])} className="text-brand-neon text-[10px] font-black uppercase tracking-widest mt-2 px-4">+ Add Data Node</button>
                               </div>
                            </div>
                          )}

                          {postType === 'Opportunity' && (
                            <div className="space-y-6">
                               <div className="grid grid-cols-2 gap-4">
                                  <input value={oppTitle} onChange={e => setOppTitle(e.target.value)} placeholder="Opportunity Title" className="bg-white/5 border-white/10 rounded-2xl p-4 text-xs font-bold" />
                                  <input value={oppEarning} onChange={e => setOppEarning(e.target.value)} placeholder="Earnings Potential (e.g. $500/mo)" className="bg-white/5 border-white/10 rounded-2xl p-4 text-xs font-bold" />
                               </div>
                               <textarea 
                                 value={caption}
                                 onChange={(e) => setCaption(e.target.value)}
                                 placeholder="Overview of the mission..."
                                 className="w-full bg-white/5 border border-white/10 rounded-[2rem] p-6 text-sm font-medium focus:border-brand-neon outline-none min-h-[100px] resize-none"
                               />
                               <div className="space-y-2">
                                  <p className="text-[10px] uppercase font-black text-white/20 tracking-widest px-4">Execution Steps</p>
                                  {oppSteps.map((s, i) => (
                                    <input 
                                      key={i} value={s} 
                                      onChange={e => {
                                        const newSteps = [...oppSteps];
                                        newSteps[i] = e.target.value;
                                        setOppSteps(newSteps);
                                      }}
                                      placeholder={`Step ${i+1}`}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-3 text-xs font-bold"
                                    />
                                  ))}
                                  <button onClick={() => setOppSteps([...oppSteps, ''])} className="text-brand-neon text-[10px] font-black uppercase tracking-widest mt-2 px-4">+ Add Ops Step</button>
                               </div>
                            </div>
                          )}
                       </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                       <div className="grid md:grid-cols-2 gap-8">
                          <div className="space-y-8">
                             <div className="p-8 bg-brand-neon/5 border border-brand-neon/20 rounded-[3.5rem] space-y-8 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 text-brand-neon/10 pointer-events-none">
                                   <Sparkles size={120} />
                                </div>
                                <h4 className="text-2xl font-black tracking-tight flex items-center gap-3">Neural Refinement</h4>
                                <p className="text-xs text-white/50 font-medium">Use the AI Co-Creator to enhance your signal strength. Improves clarity, impact, and engagement weighting.</p>
                                
                                <div className="space-y-3">
                                  <button 
                                    onClick={() => handleAIAction('enhance')}
                                    type="button"
                                    disabled={!!isEnhancing || !caption}
                                    className="w-full py-4 bg-brand-neon text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all disabled:opacity-20"
                                  >
                                    {isEnhancing === 'enhance' ? (
                                      <>Processing Neural Pathways...</>
                                    ) : (
                                      <><Sparkles size={18} fill="currentColor" /> Enhance Signal Strength</>
                                    )}
                                  </button>
                                  
                                  <div className="grid grid-cols-2 gap-3">
                                    <button 
                                      onClick={() => handleAIAction('fix')}
                                      type="button"
                                      disabled={!!isEnhancing || !caption}
                                      className="py-4 bg-white/5 border border-white/10 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/10 transition-all disabled:opacity-20"
                                    >
                                      {isEnhancing === 'fix' ? 'Fixing...' : <><Type size={14} /> Fix Grammar</>}
                                    </button>
                                    <button 
                                      onClick={() => handleAIAction('hooks')}
                                      type="button"
                                      disabled={!!isEnhancing || !caption}
                                      className="py-4 bg-brand-purple/10 border border-brand-purple/20 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-brand-purple/20 text-brand-purple transition-all disabled:opacity-20"
                                    >
                                      {isEnhancing === 'hooks' ? 'Hooking...' : <><Quote size={14} /> Add Hooks</>}
                                    </button>
                                  </div>
                                </div>
                             </div>

                             <div className="space-y-4">
                                <label className="text-[10px] uppercase font-black text-white/30 tracking-widest pl-4">Sector Categorization</label>
                                <div className="flex flex-wrap gap-2">
                                   {categories.map(cat => (
                                     <button 
                                       key={cat}
                                       onClick={() => setCategory(cat)}
                                       className={cn(
                                         "px-4 py-2 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all",
                                         category === cat ? "bg-brand-purple text-white border-brand-purple" : "bg-white/5 border-white/10 text-white/30 hover:bg-white/10"
                                       )}
                                     >
                                        {cat}
                                     </button>
                                   ))}
                                </div>
                             </div>
                          </div>

                          <div className="space-y-8">
                             <div className="space-y-4">
                                <label className="text-[10px] uppercase font-black text-white/30 tracking-widest pl-4">Matrix Tags & Hashtags</label>
                                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-6 space-y-4">
                                   <div className="flex items-center gap-2 border-b border-white/5 pb-4">
                                      <Hash size={16} className="text-brand-neon" />
                                      <input value={hashtags} onChange={e => setHashtags(e.target.value)} placeholder="#Future #AI #Wealth" className="bg-transparent border-none outline-none text-xs font-bold text-white w-full" />
                                   </div>
                                   <div className="flex flex-wrap gap-2">
                                      {tags.map(t => (
                                        <span key={t} className="px-2 py-1 bg-white/5 border border-white/10 rounded-lg text-[9px] font-bold text-white/40 flex items-center gap-2">
                                           {t} <button onClick={() => removeTag(t)}><X size={10} /></button>
                                        </span>
                                      ))}
                                      <div className="relative flex-1 min-w-[100px]">
                                         <input 
                                           value={tagInput}
                                           onChange={e => setTagInput(e.target.value)}
                                           onKeyDown={e => e.key === 'Enter' && addTag()}
                                           placeholder="Add node tag..."
                                           className="w-full bg-transparent border-none outline-none text-[10px] font-bold text-white"
                                         />
                                      </div>
                                   </div>
                                </div>
                             </div>

                             <div className="space-y-4">
                                <label className="text-[10px] uppercase font-black text-white/30 tracking-widest pl-4">Visibility Protocol</label>
                                <div className="grid grid-cols-2 gap-2">
                                   <button onClick={() => setVisibility('Public')} className={cn("py-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all", visibility === 'Public' ? "bg-white text-black border-white" : "bg-white/5 border-white/10 text-white/30")}>
                                      <Eye size={14} /> Public
                                   </button>
                                   <button onClick={() => setVisibility('Private')} className={cn("py-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all", visibility === 'Private' ? "bg-white text-black border-white" : "bg-white/5 border-white/10 text-white/30")}>
                                      <EyeOff size={14} /> Private
                                   </button>
                                </div>
                             </div>
                          </div>
                       </div>
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div key="step4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="flex flex-col items-center justify-center text-center space-y-12">
                       <div className="w-24 h-24 bg-brand-neon/10 rounded-full flex items-center justify-center text-brand-neon border border-brand-neon/30 animate-bounce">
                          <Zap size={40} />
                       </div>
                       
                       <div className="space-y-4">
                          <h3 className="text-5xl font-black tracking-tighter uppercase leading-none">Signal Locked</h3>
                          <p className="text-white/40 text-xs uppercase font-black tracking-[0.5em]">Neural transmission manifest initialized</p>
                       </div>

                       <div className="glass p-10 rounded-[3rem] w-full max-w-lg border-brand-neon/20 bg-brand-neon/5 space-y-6">
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest border-b border-white/5 pb-4">
                             <span className="text-white/20">Protocol</span>
                             <span className="text-brand-neon">{postType} Signal</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest border-b border-white/5 pb-4">
                             <span className="text-white/20">Node Category</span>
                             <span className="text-brand-purple">{category}</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest border-b border-white/5 pb-4">
                             <span className="text-white/20">Security</span>
                             <span className="text-white">{visibility} Protocol</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest border-b border-white/5 pb-4">
                             <span className="text-white/20">Draft Mode</span>
                             <span className="text-white">{status === 'Draft' ? 'ENABLED' : 'DISABLED'}</span>
                          </div>
                       </div>
                    </motion.div>
                  )}
               </AnimatePresence>
            </div>

            {/* Footer Navigation */}
            <div className="flex items-center justify-between mt-12 pt-8 border-t border-white/5 relative z-10">
               <div className="flex items-center gap-4">
                  {step > 1 ? (
                    <button 
                      onClick={prevStep}
                      className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/10 transition-all active:scale-95"
                    >
                       <ChevronLeft size={16} /> Re-Align
                    </button>
                  ) : (
                    <button 
                      onClick={onClose}
                      className="px-8 py-4 text-[10px] font-black uppercase tracking-[0.3em] text-white/20 hover:text-red-400 transition-colors"
                    >
                       ABORT
                    </button>
                  )}
               </div>

               <div className="flex items-center gap-6">
                  {step < 4 ? (
                    <button 
                      onClick={nextStep}
                      className="flex items-center gap-4 px-10 py-5 bg-white text-black rounded-3xl text-[11px] font-black uppercase tracking-[0.3em] shadow-[0_0_50px_rgba(255,255,255,0.15)] hover:scale-105 active:scale-95 transition-all disabled:opacity-20"
                    >
                       Proceed to Step {step + 1} <ChevronRight size={18} />
                    </button>
                  ) : (
                    <div className="flex items-center gap-4">
                       <button 
                         onClick={() => handlePublish('Draft')}
                         className="px-8 py-5 bg-white/5 border border-white/10 rounded-3xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/10 transition-all flex items-center gap-3"
                       >
                          <Save size={16} /> Save as Draft
                       </button>
                       <button 
                         onClick={() => handlePublish('Published')}
                         disabled={isSubmitting}
                         className="px-12 py-5 bg-brand-neon text-black rounded-3xl text-[11px] font-black uppercase tracking-[0.3em] shadow-[0_0_60px_rgba(0,209,255,0.4)] hover:scale-110 active:scale-95 transition-all flex items-center gap-4"
                       >
                          {isSubmitting ? 'TRANSMITTING...' : <><Zap size={20} fill="currentColor" /> INITIALIZE EMISSION</>}
                       </button>
                    </div>
                  )}
               </div>
            </div>
          </div>
       </motion.div>
    </motion.div>
  );
}
