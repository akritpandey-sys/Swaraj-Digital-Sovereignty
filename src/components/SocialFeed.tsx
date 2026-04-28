import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, Eye, MessageSquare, MoreVertical, Trash2, Calendar, Share2, Hash, 
  Image as ImageIcon, FileText, User, Video, ExternalLink, Zap, Brain, 
  Lightbulb, TrendingUp, CheckCircle2, ChevronRight, Sparkles, X
} from 'lucide-react';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, arrayUnion, arrayRemove, increment, deleteDoc, getDoc, where, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import { Post, UserProfile, Comment } from '../types';
import { cn } from '../lib/utils';
import PostCreationModal from './PostCreationModal';
import { summarizeContent, expandContent } from '../services/geminiService';

export default function SocialFeed({ profile }: { profile: UserProfile }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'All' | 'Intel' | 'Wealth' | 'Action'>('All');

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Post)));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'posts'));
    return () => unsubscribe();
  }, []);

  const filteredPosts = posts.filter(p => {
    if (filter === 'All') return true;
    if (filter === 'Intel') return p.type === 'Insight' || p.type === 'Knowledge';
    if (filter === 'Wealth') return p.type === 'Opportunity';
    if (filter === 'Action') return p.type === 'Action';
    return true;
  });

  return (
    <div className="max-w-2xl mx-auto space-y-8 relative">
       {/* Feed Header */}
       <div className="sticky top-24 z-30 py-6 bg-brand-bg/80 backdrop-blur-xl -mx-4 px-4 space-y-6">
          <div className="flex items-center justify-between">
             <h2 className="text-3xl font-black tracking-tighter">SIGNAL FEED</h2>
             <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-neon animate-pulse" />
                <span className="text-[10px] font-black tracking-[0.3em] text-white/40 uppercase">A.I. LIVE MESH</span>
             </div>
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
             {['All', 'Intel', 'Wealth', 'Action'].map((f) => (
               <button 
                 key={f}
                 onClick={() => setFilter(f as any)}
                 className={cn(
                   "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap",
                   filter === f ? "bg-white text-brand-bg border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]" : "bg-white/5 border-white/5 text-white/30 hover:bg-white/10"
                 )}
               >
                  {f}
               </button>
             ))}
          </div>
       </div>

       <AnimatePresence mode="popLayout">
          {filteredPosts.map((post, index) => (
            <PostCard key={post.id} post={post} currentUser={profile} index={index} />
          ))}
       </AnimatePresence>

       {filteredPosts.length === 0 && !loading && (
         <div className="text-center py-20 bg-white/5 rounded-[4rem] border-2 border-white/5 border-dashed">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 text-white/20">
               <Eye size={32} />
            </div>
            <p className="text-white/20 font-black uppercase tracking-[0.3em] text-[10px]">No signals detected in the {filter.toLowerCase()} bandwidth.</p>
         </div>
       )}

       {/* Floating Action Button */}
       <button 
         onClick={() => setShowCreate(true)}
         className="fixed bottom-10 right-10 w-24 h-24 bg-brand-neon rounded-[3rem] flex flex-col items-center justify-center text-black shadow-[0_0_60px_rgba(0,209,255,0.4)] hover:scale-110 active:scale-95 transition-all z-[60] group overflow-hidden"
       >
          <Sparkles className="absolute -top-4 -left-4 w-12 h-12 text-white/20 group-hover:rotate-12 transition-transform" />
          <Zap size={32} fill="currentColor" />
          <span className="text-[8px] font-black uppercase tracking-widest mt-1">EMIT</span>
       </button>

       {showCreate && <PostCreationModal profile={profile} onClose={() => setShowCreate(false)} />}
    </div>
  );
}

export function PostCard({ post, currentUser, index }: { post: Post; currentUser: UserProfile; index: number; key?: string }) {
  const [isLiking, setIsLiking] = useState(false);
  const [authorProfile, setAuthorProfile] = useState<UserProfile | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);
  const [aiProcessing, setAiProcessing] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{ type: string, content: string } | null>(null);
  
  const isLiked = post.likes?.includes(currentUser.uid);

  const typeConfig = {
    Insight: { icon: <Brain size={14} />, label: 'Neural Insight', color: 'text-brand-neon', bg: 'bg-brand-neon/10' },
    Media: { icon: <ImageIcon size={14} />, label: 'Media Archive', color: 'text-brand-purple', bg: 'bg-brand-purple/10' },
    Action: { icon: <Zap size={14} />, label: 'Action Protocol', color: 'text-orange-400', bg: 'bg-orange-400/10' },
    Knowledge: { icon: <Lightbulb size={14} />, label: 'Knowledge Core', color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
    Opportunity: { icon: <TrendingUp size={14} />, label: 'Wealth Op', color: 'text-green-400', bg: 'bg-green-400/10' },
  };

  const currentType = typeConfig[post.type || 'Insight'];

  useEffect(() => {
    // Basic view increment (once per session/load for this demo)
    const timer = setTimeout(() => {
       updateDoc(doc(db, 'posts', post.id), { views: increment(1) });
    }, 2000);
    return () => clearTimeout(timer);
  }, [post.id]);

  useEffect(() => {
    const fetchAuthor = async () => {
      const docSnap = await getDoc(doc(db, 'users', post.userId));
      if (docSnap.exists()) {
        setAuthorProfile(docSnap.data() as UserProfile);
      }
    };
    fetchAuthor();
  }, [post.userId]);

  useEffect(() => {
    if (showComments) {
      const q = query(collection(db, 'comments'), where('postId', '==', post.id), orderBy('createdAt', 'asc'));
      const unsub = onSnapshot(q, (s) => {
        setComments(s.docs.map(d => ({ id: d.id, ...d.data() } as Comment)));
      }, (err) => handleFirestoreError(err, OperationType.LIST, `comments/${post.id}`));
      return unsub;
    }
  }, [showComments, post.id]);

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    try {
       await updateDoc(doc(db, 'posts', post.id), {
         likes: isLiked ? arrayRemove(currentUser.uid) : arrayUnion(currentUser.uid)
       });
    } finally {
       setIsLiking(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || isCommenting) return;
    setIsCommenting(true);
    try {
      await addDoc(collection(db, 'comments'), {
        postId: post.id,
        userId: currentUser.uid,
        authorName: currentUser.name || 'Anonymous Intelligence',
        authorPhoto: currentUser.profilePic || null,
        text: commentText.trim(),
        createdAt: new Date().toISOString()
      });
      setCommentText('');
    } finally {
      setIsCommenting(false);
    }
  };

  const handleDeleteComment = async (id: string) => {
    if (confirm('Acknowledge: Permanent deletion of comment entry?')) {
      await deleteDoc(doc(db, 'comments', id));
    }
  };

  const handleDelete = async () => {
    if (confirm('Delete this signal from the matrix?')) {
       await deleteDoc(doc(db, 'posts', post.id));
    }
  };

  const handleAISummarize = async () => {
    setAiProcessing('summarizing');
    setAiResult(null);
    try {
      const summary = await summarizeContent(post.caption);
      setAiResult({ type: 'Neural Summary', content: summary });
    } finally {
      setAiProcessing(null);
    }
  };

  const handleAIExpand = async () => {
    setAiProcessing('expanding');
    setAiResult(null);
    try {
      const expansion = await expandContent(post.caption);
      setAiResult({ type: 'Expanded Intel', content: expansion });
    } finally {
      setAiProcessing(null);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      className="glass p-10 rounded-[4rem] border-white/5 hover:border-white/10 transition-all group relative overflow-hidden"
    >
       <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex bg-white/5 rounded-2xl border border-white/10 p-1">
             {(post.userId === currentUser.uid || currentUser.role === 'admin') && (
               <button onClick={handleDelete} className="p-3 text-white/20 hover:text-red-400 transition-colors">
                  <Trash2 size={18} />
               </button>
             )}
             <button className="p-3 text-white/20 hover:text-white transition-colors">
                <Share2 size={18} />
             </button>
          </div>
       </div>

       <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-5">
             <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 overflow-hidden shadow-2xl relative">
                {post.authorPhoto ? (
                  <img src={post.authorPhoto} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/10">
                     <User size={32} />
                  </div>
                )}
                {authorProfile?.linkedinUrl && (
                  <a 
                    href={authorProfile.linkedinUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#0077b5] rounded-lg flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform"
                  >
                     <ExternalLink size={12} />
                  </a>
                )}
             </div>
             <div>
                <div className="flex items-center gap-3">
                   <h4 className="text-xl font-black tracking-tight group-hover:text-brand-neon transition-colors">{post.authorName}</h4>
                   <div className={cn("px-2 py-0.5 rounded-md border flex items-center gap-1.5", currentType.bg, currentType.color.replace('text-', 'border-').replace('text-', 'border- opacity-20'))}>
                      {currentType.icon}
                      <span className="text-[8px] font-black uppercase tracking-widest">{currentType.label}</span>
                   </div>
                </div>
                <div className="flex items-center gap-2 mt-1">
                   <p className="text-[10px] uppercase font-bold text-white/20 tracking-widest">{new Date(post.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                   <div className="w-1 h-1 rounded-full bg-white/10" />
                   <p className="text-[10px] uppercase font-bold text-white/20 tracking-widest">{new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
             </div>
          </div>
       </div>

       <div className="space-y-6 mb-10">
          <div className="flex items-center gap-2">
             <button 
               onClick={handleAISummarize} 
               disabled={!!aiProcessing}
               className="px-3 py-1 bg-brand-neon/10 border border-brand-neon/20 text-[8px] font-black uppercase text-brand-neon rounded-lg hover:bg-brand-neon/20 transition-all flex items-center gap-2"
             >
                <Sparkles size={10} /> {aiProcessing === 'summarizing' ? 'Syncing...' : 'Summarize'}
             </button>
             <button 
               onClick={handleAIExpand} 
               disabled={!!aiProcessing}
               className="px-3 py-1 bg-brand-purple/10 border border-brand-purple/20 text-[8px] font-black uppercase text-brand-purple rounded-lg hover:bg-brand-purple/20 transition-all flex items-center gap-2"
             >
                <Sparkles size={10} /> {aiProcessing === 'expanding' ? 'Expanding...' : 'Expand Intel'}
             </button>
          </div>
          {(post.title || post.knowledgeData?.topic || post.opportunityData?.title) && (
            <h3 className="text-3xl font-black tracking-tighter leading-tight text-white group-hover:drop-shadow-[0_0_10px_rgba(0,209,255,0.3)] transition-all">
              {post.title || post.knowledgeData?.topic || post.opportunityData?.title}
            </h3>
          )}
          
          <p className="text-white/70 leading-relaxed font-medium whitespace-pre-wrap text-lg">{post.caption}</p>

          <AnimatePresence>
            {aiResult && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-6 bg-brand-neon/5 border border-brand-neon/20 rounded-3xl relative mt-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-brand-neon">
                      <Sparkles size={14} />
                      <span className="text-[10px] font-black uppercase tracking-widest">{aiResult.type}</span>
                    </div>
                    <button onClick={() => setAiResult(null)} className="text-white/20 hover:text-white transition-colors">
                      <X size={14} />
                    </button>
                   </div>
                   <p className="text-sm font-black italic text-brand-neon/80 tracking-tight leading-relaxed">
                     {aiResult.content}
                   </p>
                   <div className="absolute inset-0 bg-brand-neon/5 animate-pulse rounded-3xl pointer-events-none" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Type Specific Content */}
          {post.type === 'Action' && (
            <div className="p-6 bg-orange-400/5 border border-orange-400/20 rounded-3xl flex items-center justify-between">
               <div className="flex items-center gap-4">
                  <div className="p-3 bg-orange-400/20 rounded-xl text-orange-400">
                     <Zap size={24} />
                  </div>
                  <div>
                     <p className="text-[10px] uppercase font-black text-white/20 tracking-widest">Action Protocol</p>
                     <p className="text-sm font-bold uppercase">{post.actionType}</p>
                  </div>
               </div>
               {post.ctaLink && (
                 <a 
                   href={post.ctaLink} 
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="px-6 py-3 bg-orange-400 text-black rounded-xl text-[10px] font-black uppercase tracking-widest shadow-[0_0_20px_rgba(251,146,60,0.3)] hover:scale-105 transition-all"
                 >
                    {post.ctaLabel || 'SYNC NOW'}
                 </a>
               )}
            </div>
          )}

          {post.type === 'Knowledge' && post.knowledgeData && (
            <div className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {post.knowledgeData.keyPoints?.map((point, i) => (
                    <div key={i} className="flex items-start gap-3 p-4 bg-yellow-400/5 border border-yellow-400/20 rounded-2xl">
                       <CheckCircle2 size={16} className="text-yellow-400 shrink-0 mt-0.5" />
                       <p className="text-[11px] font-bold text-white/80">{point}</p>
                    </div>
                  ))}
               </div>
               {post.knowledgeData.summary && (
                 <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                    <p className="text-[10px] uppercase font-black text-white/20 tracking-widest mb-2">Neural Summary</p>
                    <p className="text-xs font-medium text-white/60 italic">"{post.knowledgeData.summary}"</p>
                 </div>
               )}
            </div>
          )}

          {post.type === 'Opportunity' && post.opportunityData && (
            <div className="space-y-4">
               <div className="flex items-center justify-between p-6 bg-green-400/10 border border-green-400/20 rounded-3xl">
                  <div className="flex items-center gap-4">
                     <TrendingUp className="text-green-400" size={32} />
                     <div>
                        <p className="text-[10px] uppercase font-black text-white/20 tracking-widest">Earning Potential</p>
                        <p className="text-2xl font-black text-green-400">{post.opportunityData.earningPotential}</p>
                     </div>
                  </div>
                  <ChevronRight className="text-green-400 animate-pulse" />
               </div>
               <div className="space-y-2">
                  <p className="text-[10px] uppercase font-black text-white/20 tracking-widest px-4">Execution Steps</p>
                  <div className="space-y-2">
                     {post.opportunityData.steps?.map((step, i) => (
                       <div key={i} className="flex items-center gap-4 p-3 bg-white/5 border border-white/10 rounded-2xl">
                          <span className="w-6 h-6 rounded-lg bg-green-400/20 border border-green-400/30 flex items-center justify-center text-[10px] font-black text-green-400">{i+1}</span>
                          <p className="text-xs font-bold text-white/80">{step}</p>
                       </div>
                     ))}
                  </div>
               </div>
            </div>
          )}
          
          <div className="flex flex-wrap gap-2">
             {post.category && (
               <span className="text-[9px] font-black uppercase text-brand-purple px-3 py-1 bg-brand-purple/10 rounded-full border border-brand-purple/20">#{post.category.replace(/\s+/g, '')}</span>
             )}
             {post.hashtags?.map(tag => (
               <span key={tag} className="text-[9px] font-bold uppercase text-brand-neon px-3 py-1 bg-brand-neon/5 rounded-full border border-brand-neon/10 hover:bg-brand-neon/20 transition-colors">#{tag}</span>
             ))}
          </div>

          {post.mediaUrl && (
            <div className="rounded-[3.5rem] overflow-hidden border border-white/10 group-hover:border-white/20 transition-all bg-black/20 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
               {post.mediaType === 'image' ? (
                 <img src={post.mediaUrl} alt="Signal Archive" className="w-full h-auto group-hover:scale-105 transition-transform duration-1000" />
               ) : post.mediaType === 'video' ? (
                 <div className="aspect-video w-full bg-black flex items-center justify-center relative">
                    <Video size={48} className="text-brand-neon opacity-20" />
                    <a href={post.mediaUrl} target="_blank" rel="noopener noreferrer" className="absolute px-8 py-3 bg-brand-neon text-black rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform">Stream Data</a>
                 </div>
               ) : (
                 <div className="p-16 flex flex-col items-center justify-center gap-6 bg-white/5">
                    <div className="p-8 bg-brand-purple/10 rounded-[2rem] border border-brand-purple/20 text-brand-purple shadow-2xl">
                       <FileText size={48} />
                    </div>
                    <div className="text-center">
                       <p className="text-xs uppercase font-black tracking-[0.3em] text-white/40 mb-1">Encrypted Asset Archive</p>
                       <p className="text-[10px] font-bold text-white/20 mb-6">Archive Protocol Node</p>
                       <a href={post.mediaUrl} target="_blank" rel="noopener noreferrer" className="px-10 py-3 bg-white text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all inline-block">Download Manifest</a>
                    </div>
                 </div>
               )}
            </div>
          )}
       </div>

       <div className="flex items-center justify-between pt-8 border-t border-white/5">
          <div className="flex items-center gap-10">
             <div className="relative">
               <button 
                 onClick={handleLike}
                 className={cn(
                   "flex items-center gap-3 group/btn active:scale-90 transition-all relative z-10",
                   isLiked ? "text-red-500" : "text-white/30 hover:text-white"
                 )}
               >
                  <div className={cn("p-2 rounded-xl transition-all", isLiked ? "bg-red-500/10" : "bg-white/5")}>
                     <AnimatePresence mode="wait">
                       <motion.div
                         key={isLiked ? 'liked' : 'unliked'}
                         initial={{ scale: 1 }}
                         animate={{ scale: isLiked ? [1, 1.4, 1] : 1 }}
                         transition={{ duration: 0.3 }}
                       >
                         <Heart size={22} fill={isLiked ? "currentColor" : "none"} className={cn("transition-transform", isLiked && "drop-shadow-[0_0_10px_rgba(239,68,68,0.3)]")} />
                       </motion.div>
                     </AnimatePresence>
                  </div>
                  <span className="text-[11px] font-black tracking-widest">{post.likes?.length || 0}</span>
               </button>
               {isLiked && (
                 <motion.div 
                   initial={{ scale: 0.5, opacity: 1 }}
                   animate={{ scale: 2, opacity: 0 }}
                   className="absolute inset-0 bg-red-500/30 rounded-full pointer-events-none blur-sm"
                 />
               )}
             </div>
             <button 
               onClick={() => setShowComments(!showComments)}
               className={cn(
                 "flex items-center gap-3 transition-all group/btn",
                 showComments ? "text-brand-neon" : "text-white/30 hover:text-white"
               )}
             >
                <div className={cn("p-2 rounded-xl transition-all", showComments ? "bg-brand-neon/10" : "bg-white/5")}>
                   <MessageSquare size={22} className="group-hover/btn:scale-110 transition-transform" />
                </div>
                <span className="text-[11px] font-black tracking-widest uppercase">Response</span>
             </button>
          </div>

          <div className="flex items-center gap-8">
             <div className="flex items-center gap-3 text-white/15">
                <Eye size={18} />
                <span className="text-[10px] font-black font-mono tracking-widest uppercase">{post.views || 0} Synced</span>
             </div>
             <button className="p-3 bg-white/5 border border-white/10 rounded-2xl text-white/20 hover:text-brand-neon hover:bg-brand-neon/10 hover:border-brand-neon/20 transition-all">
                <Share2 size={20} />
             </button>
          </div>
       </div>

       <AnimatePresence>
          {showComments && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
               <div className="pt-10 space-y-8">
                  <form onSubmit={handleAddComment} className="relative group">
                     <div className="absolute inset-0 bg-brand-neon/5 blur-xl group-focus-within:opacity-100 opacity-0 transition-opacity rounded-2xl" />
                     <div className="relative flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-2 pl-6 focus-within:border-brand-neon/50 transition-all">
                        <input 
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Submit response to signal..."
                          className="flex-1 bg-transparent border-none outline-none text-xs font-bold py-2"
                        />
                        <button 
                          disabled={!commentText.trim() || isCommenting}
                          className="px-6 py-2.5 bg-brand-neon text-black rounded-xl text-[10px] font-black uppercase tracking-widest disabled:opacity-20 hover:scale-105 active:scale-95 transition-all"
                        >
                           EMIT
                        </button>
                     </div>
                  </form>

                  <div className="space-y-6">
                     {comments.map(comment => (
                       <div key={comment.id} className="flex gap-4 group/comment">
                          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 overflow-hidden shrink-0 mt-1">
                             {comment.authorPhoto ? (
                               <img src={comment.authorPhoto} alt="" className="w-full h-full object-cover" />
                             ) : (
                               <div className="w-full h-full flex items-center justify-center text-white/10">
                                  <User size={20} />
                                </div>
                             )}
                          </div>
                          <div className="flex-1">
                             <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                   <span className="text-[11px] font-black tracking-tight">{comment.authorName}</span>
                                   <span className="text-[8px] font-bold text-white/20 uppercase tracking-widest">
                                      {new Date(comment.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                   </span>
                                </div>
                                {(comment.userId === currentUser.uid || currentUser.role === 'admin') && (
                                  <button onClick={() => handleDeleteComment(comment.id)} className="opacity-0 group-hover/comment:opacity-100 p-1 text-white/10 hover:text-red-400 transition-all">
                                     <Trash2 size={12} />
                                  </button>
                                )}
                             </div>
                             <p className="text-[11px] text-white/60 font-medium leading-relaxed">{comment.text}</p>
                          </div>
                       </div>
                     ))}
                  </div>
               </div>
            </motion.div>
          )}
       </AnimatePresence>
    </motion.div>
  );
}
