import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import LoginModal from './components/LoginModal';
import './App.css';

export default function App() {
  const [session, setSession] = useState(null);
  const [view, setView] = useState('dashboard');
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setView('dashboard');
  };

  const handleAdminClick = () => {
    if (session) setView('admin');
    else setShowLogin(true);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <div className="logo-mark">AM</div>
          <div>
            <h1 className="app-title">Avaneesh Maintenance</h1>
            <p className="app-sub">Pending dues tracker</p>
          </div>
        </div>
        <nav className="header-nav">
          <button
            className={`nav-btn ${view === 'dashboard' ? 'active' : ''}`}
            onClick={() => setView('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={`nav-btn ${view === 'admin' ? 'active' : ''}`}
            onClick={handleAdminClick}
          >
            {session ? 'Admin panel' : 'Admin login'}
          </button>
          {session && (
            <button className="nav-btn logout" onClick={handleLogout}>
              Sign out
            </button>
          )}
        </nav>
      </header>

      <main className="app-main">
        {view === 'dashboard' && <Dashboard isAdmin={!!session} onAdminClick={handleAdminClick} />}
        {view === 'admin' && session && <AdminPanel session={session} />}
      </main>

      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onSuccess={() => { setShowLogin(false); setView('admin'); }}
        />
      )}
    </div>
  );
}
