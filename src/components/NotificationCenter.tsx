import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Info, CheckCircle2, AlertTriangle, X, Trash2 } from 'lucide-react';
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import { AppNotification } from '../types';
import { cn } from '../lib/utils';

export default function NotificationCenter({ userId }: { userId: string }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'notifications'), 
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'notifications'));
    return () => unsubscribe();
  }, [userId]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  };

  const deleteNotification = async (id: string) => {
    await deleteDoc(doc(db, 'notifications', id));
  };

  const clearAll = async () => {
    const batch = writeBatch(db);
    notifications.forEach(n => {
      batch.delete(doc(db, 'notifications', n.id));
    });
    await batch.commit();
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group active:scale-90"
      >
        <Bell size={20} className={cn("transition-colors", unreadCount > 0 ? "text-brand-neon" : "text-white/40 group-hover:text-white")} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-purple text-[10px] font-black flex items-center justify-center rounded-full border-2 border-brand-bg shadow-[0_0_15px_rgba(176,38,255,0.5)]">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[60] bg-black/20 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="absolute right-0 mt-4 w-96 glass rounded-[2.5rem] border-white/20 shadow-2xl z-[70] overflow-hidden"
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
                <div className="flex items-center gap-3">
                   <h4 className="font-black text-xs uppercase tracking-widest">Notification Flow</h4>
                   <span className="px-2 py-0.5 bg-brand-neon/20 text-brand-neon rounded-full text-[8px] font-black uppercase">{unreadCount} New</span>
                </div>
                <button 
                  onClick={clearAll}
                  className="text-[10px] uppercase font-black tracking-widest text-white/20 hover:text-red-400 transition-colors flex items-center gap-1"
                >
                  <Trash2 size={12} /> Clear System
                </button>
              </div>

              <div className="max-h-[400px] overflow-y-auto scrollbar-hide py-2">
                {notifications.length === 0 ? (
                  <div className="py-12 px-8 text-center">
                    <p className="text-xs text-white/20 font-mono uppercase tracking-widest">Matrix signal: Clear</p>
                  </div>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => markAsRead(n.id)}
                      className={cn(
                        "p-5 border-b border-white/5 last:border-0 hover:bg-white/5 transition-all cursor-pointer relative group",
                        !n.read && "bg-brand-neon/5"
                      )}
                    >
                      <div className="flex gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
                          n.type === 'success' ? "bg-green-500/10 text-green-400 border-green-500/20" :
                          n.type === 'warning' ? "bg-red-500/10 text-red-400 border-red-500/20" :
                          "bg-brand-neon/10 text-brand-neon border-brand-neon/20"
                        )}>
                          {n.type === 'success' ? <CheckCircle2 size={18} /> : 
                           n.type === 'warning' ? <AlertTriangle size={18} /> : <Info size={18} />}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <h5 className="font-bold text-xs uppercase tracking-wider">{n.title}</h5>
                            <span className="text-[8px] text-white/20 font-mono italic">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-xs text-white/40 leading-relaxed font-medium">{n.message}</p>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); deleteNotification(n.id); }}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-white/10 hover:text-white transition-all"
                        >
                          <X size={14} />
                        </button>
                      </div>
                      {!n.read && <div className="absolute right-4 bottom-4 w-1.5 h-1.5 bg-brand-neon rounded-full shadow-[0_0_8px_#00d1ff] animate-pulse" />}
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 bg-white/5 border-t border-white/10 text-center">
                 <button onClick={() => setIsOpen(false)} className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 hover:text-white transition-colors">Terminate View</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
