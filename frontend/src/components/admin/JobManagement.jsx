import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Users, Search, MoreVertical, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const API_URL = import.meta.env.DEV ? 'http://localhost:8000' : '';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -20 }
};

export default function JobManagement() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get(`${API_URL}/jobs`);
      setJobs(res.data);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      await axios.patch(`${API_URL}/jobs/${id}/status?status=${newStatus}`);
      fetchJobs();
    } catch (e) {
      console.error(e);
    }
  };

  const deleteJob = async (id) => {
    if(!window.confirm("Are you sure?")) return;
    try {
      await axios.delete(`${API_URL}/jobs/${id}`);
      fetchJobs();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <motion.div initial="initial" animate="in" exit="out" variants={pageVariants}>
      <header className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Job Management</h2>
          <p className="text-zinc-400 mt-1">Create and manage active positions for AI evaluation.</p>
        </div>
        <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-5 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20">
          <Plus className="w-5 h-5" />
          Create New Job
        </button>
      </header>

      <div className="glass-morphism rounded-[2rem] overflow-hidden border border-white/5">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Search jobs..." 
              className="bg-black/20 border border-white/5 rounded-xl pl-12 pr-4 py-2 w-72 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            />
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-white/5 rounded-lg text-xs font-bold text-zinc-400">All: {jobs.length}</span>
            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-bold">Active: {jobs.filter(j => j.status === 'active').length}</span>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-zinc-500 bg-black/20">
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold">Location</th>
                <th className="px-6 py-4 font-semibold">Priority</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-white">{job.title}</p>
                        <p className="text-xs text-zinc-500">{job.hiring_type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-zinc-400">{job.location}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase ${
                      job.priority_level === 'High' ? 'bg-rose-500/10 text-rose-400' : 'bg-zinc-800 text-zinc-400'
                    }`}>
                      {job.priority_level}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleStatus(job.id, job.status)}
                      className={`flex items-center gap-2 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                        job.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20' : 'bg-zinc-800 text-zinc-500 hover:bg-zinc-700'
                      }`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${job.status === 'active' ? 'bg-emerald-500' : 'bg-zinc-500'}`} />
                      {job.status}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 text-zinc-400">
                      <button className="p-2 hover:text-indigo-400 transition-colors tooltip"><Users className="w-4 h-4" /></button>
                      <button className="p-2 hover:text-white transition-colors"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => deleteJob(job.id)} className="p-2 hover:text-rose-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && !loading && (
                <tr><td colSpan="5" className="text-center py-8 text-zinc-500">No jobs found. Run seed script.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
