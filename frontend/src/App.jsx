import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Briefcase, Activity, Upload, LayoutDashboard, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import ApplyPortal from './components/candidate/ApplyPortal';
import JobManagement from './components/admin/JobManagement';
import LiveTimeline from './components/observability/LiveTimeline';

const SidebarLink = ({ to, icon: Icon, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to === '/admin/jobs' && location.pathname.startsWith('/admin'));
  
  return (
    <Link to={to}>
      <motion.div 
        whileHover={{ x: 4 }}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
          isActive ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'hover:bg-muted text-muted-foreground'
        }`}
      >
        <Icon className="w-5 h-5" />
        <span className="font-medium">{children}</span>
      </motion.div>
    </Link>
  );
};

const Layout = ({ children }) => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <aside className="w-64 border-r border-border flex flex-col p-6 gap-8 relative z-20 bg-background/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Briefcase className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">PlacementPilot</h1>
            <p className="text-[10px] text-primary font-bold uppercase tracking-widest">Enterprise AI</p>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          {isAdmin ? (
            <>
              <SidebarLink to="/admin/jobs" icon={LayoutDashboard}>Job Management</SidebarLink>
              <SidebarLink to="/admin/observability" icon={Activity}>Observability</SidebarLink>
              <div className="my-4 border-t border-border/50"></div>
              <SidebarLink to="/" icon={Upload}>Candidate Portal</SidebarLink>
            </>
          ) : (
            <>
              <SidebarLink to="/" icon={Upload}>Apply for Jobs</SidebarLink>
              <div className="my-4 border-t border-border/50"></div>
              <SidebarLink to="/admin/observability" icon={Shield}>Admin Access</SidebarLink>
            </>
          )}
        </nav>
      </aside>
      
      <main className="flex-1 overflow-y-auto relative bg-[#09090b]">
        {/* Animated background particles */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px]" />
        </div>
        
        <div className="relative z-10 h-full p-8">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<ApplyPortal />} />
              <Route path="/admin/jobs" element={<JobManagement />} />
              <Route path="/admin/observability" element={<LiveTimeline />} />
            </Routes>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;
