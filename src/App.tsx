import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './services/firebase';
import { UserProfile, UserRole } from './types';
import { motion, AnimatePresence } from 'framer-motion';
import Login from './components/Login';
import LandingPage from './components/LandingPage';
import RoleSelection from './components/RoleSelection';
import ClientDashboard from './components/ClientDashboard';
import WorkerDashboard from './components/WorkerDashboard';
import AdminDashboard from './components/AdminDashboard';
import { Layout } from './components/Layout';
import Settings from './components/Settings';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleRoleSelection = async (role: UserRole) => {
    if (!user) return;
    const finalRole = (user.email === 'shivashp77059@gmail.com') ? 'admin' : role;
    const newProfile: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      role: finalRole,
      name: user.displayName || '',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'users', user.uid), newProfile);
    setProfile(newProfile);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-bg">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-12 h-12 border-4 border-brand-neon border-t-transparent rounded-full shadow-[0_0_20px_rgba(0,209,255,0.4)]"
        />
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {!user ? (
        !showAuth ? (
          <LandingPage onEnter={() => setShowAuth(true)} />
        ) : (
          <Login onBack={() => setShowAuth(false)} />
        )
      ) : !profile ? (
        <RoleSelection onSelect={handleRoleSelection} />
      ) : (
        <Layout profile={profile} activeTab={activeTab} onTabChange={setActiveTab}>
          {activeTab === 'settings' ? (
            <Settings profile={profile} />
          ) : (
            <>
              {profile.role === 'client' && <ClientDashboard profile={profile} activeTab={activeTab} setActiveTab={setActiveTab} />}
              {profile.role === 'worker' && <WorkerDashboard profile={profile} activeTab={activeTab} setActiveTab={setActiveTab} />}
              {profile.role === 'admin' && <AdminDashboard profile={profile} activeTab={activeTab} setActiveTab={setActiveTab} />}
            </>
          )}
        </Layout>
      )}
    </AnimatePresence>
  );
}
