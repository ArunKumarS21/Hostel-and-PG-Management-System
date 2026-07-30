import React, { useEffect, useState } from 'react';
import api from '../../api';
import { AlertTriangle, Clock, CheckCircle2, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [category, setCategory] = useState('electrical');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.get('/complaints');
      if (res.data.success) {
        setComplaints(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load your complaints history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description) {
      toast.error('Please describe your issue');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/complaints', { category, description });
      if (res.data.success) {
        toast.success('Complaint raised successfully. We will check it shortly.');
        setDescription('');
        fetchComplaints();
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to file complaint request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3 animate-fadeIn">
      {/* File Ticket Form */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 shadow-sm dark:shadow-xl h-fit lg:col-span-1 transition-colors duration-200">
        <div className="flex items-center gap-2 mb-6 text-emerald-600 dark:text-emerald-400">
          <AlertTriangle className="h-5 w-5" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Raise Complaint</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
            >
              <option value="electrical" className="text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900">Electrical (Lights, fan, socket)</option>
              <option value="plumbing" className="text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900">Plumbing (Tap leakage, drainage)</option>
              <option value="cleanliness" className="text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900">Cleanliness (Room/Bathroom cleaning)</option>
              <option value="other" className="text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900">Other issues</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Issue Description *</label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your issue with locations or items..."
              required
              className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-all duration-200 shadow-lg shadow-emerald-600/10 disabled:opacity-50 mt-2"
          >
            {submitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              'Submit Request'
            )}
          </button>
        </form>
      </div>

      {/* Complaints Logs */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 p-6 shadow-sm dark:shadow-xl lg:col-span-2 space-y-6 transition-colors duration-200">
        <div>
          <h2 className="text-lg font-bold text-slate-850 dark:text-slate-200">My Complaints History</h2>
          <p className="text-xs text-slate-500 mt-1 font-medium">Timeline of your raised PG maintenance tickets.</p>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center text-emerald-500">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
            <span className="ml-3 font-medium text-slate-400">Loading history...</span>
          </div>
        ) : complaints.length === 0 ? (
          <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-550 dark:text-slate-500">
            <MessageSquare className="h-10 w-10 mb-2 stroke-1" />
            <p className="text-sm font-medium">No complaints registered yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {complaints.map((c) => (
              <div key={c._id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-5 shadow-sm hover:shadow transition-all hover:border-slate-350 dark:hover:border-slate-700">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        c.category === 'electrical' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' :
                        c.category === 'plumbing' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' :
                        c.category === 'cleanliness' ? 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400' :
                        'bg-slate-550/10 text-slate-500 dark:text-slate-400'
                      }`}>
                        {c.category}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">Filed: {new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-750 dark:text-slate-200 mt-2">{c.description}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    c.status === 'pending' ? 'bg-red-500/10 text-red-650 dark:text-red-400' :
                    c.status === 'in-progress' ? 'bg-amber-500/10 text-amber-650 dark:text-amber-400' :
                    'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400'
                  }`}>
                    {c.status === 'pending' && <AlertTriangle className="h-3 w-3" />}
                    {c.status === 'in-progress' && <Clock className="h-3 w-3" />}
                    {c.status === 'resolved' && <CheckCircle2 className="h-3 w-3" />}
                    <span className="capitalize">{c.status}</span>
                  </span>
                </div>
                {c.resolvedAt && (
                  <p className="text-[10px] font-semibold text-emerald-650 dark:text-emerald-400 mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                    RESOLVED ON {new Date(c.resolvedAt).toLocaleString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Complaints;
