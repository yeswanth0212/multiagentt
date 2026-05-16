import React, { useState, useEffect } from 'react';
import { UploadCloud, CheckCircle, Search, Briefcase, MapPin, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const API_URL = import.meta.env.DEV ? 'http://localhost:8000' : '';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -20 }
};

export default function ApplyPortal() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [file, setFile] = useState(null);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, uploading, success, error

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await axios.get(`${API_URL}/jobs`);
      setJobs(res.data.filter(j => j.status === 'active'));
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !email || !selectedJob) return;

    setStatus('uploading');
    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post(`${API_URL}/resumes/upload?job_id=${selectedJob.id}&candidate_email=${email}`, formData);
      setStatus('success');
      setTimeout(() => {
        setSelectedJob(null);
        setFile(null);
        setEmail('');
        setStatus('idle');
      }, 3000);
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <motion.div initial="initial" animate="in" exit="out" variants={pageVariants} className="max-w-5xl mx-auto">
      <header className="mb-12 text-center">
        <h2 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
          Find Your Next Role
        </h2>
        <p className="text-zinc-400 mt-3 text-lg max-w-2xl mx-auto">
          Our autonomous AI evaluates applications instantly. Submit your resume below for a real-time assessment.
        </p>
      </header>

      {!selectedJob ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map(job => (
            <motion.div 
              whileHover={{ y: -5 }}
              key={job.id} 
              className="glass-morphism p-6 rounded-3xl border border-white/5 cursor-pointer group"
              onClick={() => setSelectedJob(job)}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-white/5 rounded-2xl group-hover:bg-emerald-500/20 transition-colors">
                  <Briefcase className="w-6 h-6 text-emerald-400" />
                </div>
                <span className="text-xs font-bold px-3 py-1 bg-white/10 rounded-full">{job.hiring_type}</span>
              </div>
              <h3 className="text-xl font-bold mb-2">{job.title}</h3>
              <div className="space-y-2 mb-6">
                <div className="flex items-center text-sm text-zinc-400 gap-2">
                  <MapPin className="w-4 h-4" /> {job.location}
                </div>
                <div className="flex items-center text-sm text-zinc-400 gap-2">
                  <DollarSign className="w-4 h-4" /> {job.salary_range}
                </div>
              </div>
              <button className="w-full py-3 bg-white/5 hover:bg-emerald-500/20 text-emerald-400 font-bold rounded-xl transition-all">
                Apply Now
              </button>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-xl mx-auto">
          <div className="glass-morphism p-8 rounded-[2.5rem] border border-emerald-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[80px]" />
            
            <button onClick={() => setSelectedJob(null)} className="text-sm text-zinc-400 hover:text-white mb-6 font-medium">
              ← Back to Jobs
            </button>
            
            <h3 className="text-2xl font-bold mb-1 text-white">Apply for {selectedJob.title}</h3>
            <p className="text-zinc-400 text-sm mb-8">Please upload a single PDF resume.</p>

            {status === 'success' ? (
              <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center py-12">
                <CheckCircle className="w-20 h-20 text-emerald-500 mx-auto mb-4" />
                <h4 className="text-xl font-bold">Application Received!</h4>
                <p className="text-zinc-400 mt-2">The AI Swarm is currently evaluating your profile.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleUpload} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-2">Email Address</label>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    placeholder="you@example.com"
                  />
                </div>
                
                <div 
                  className={`border-2 border-dashed ${file ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-white/10 hover:border-emerald-500/30'} rounded-2xl p-10 text-center cursor-pointer transition-all`}
                  onClick={() => document.getElementById('resume-upload').click()}
                >
                  <UploadCloud className={`w-12 h-12 mx-auto mb-4 ${file ? 'text-emerald-400' : 'text-zinc-500'}`} />
                  <p className="font-medium text-zinc-300">
                    {file ? file.name : "Click to browse or drag PDF here"}
                  </p>
                  <input 
                    id="resume-upload" 
                    type="file" 
                    accept=".pdf,.docx,.txt"
                    className="hidden" 
                    onChange={e => setFile(e.target.files[0])}
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={!file || !email || status === 'uploading'}
                  className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 text-white font-bold rounded-xl transition-all flex justify-center items-center gap-2"
                >
                  {status === 'uploading' ? (
                    <><span className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></span> Processing...</>
                  ) : "Submit Application"}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
