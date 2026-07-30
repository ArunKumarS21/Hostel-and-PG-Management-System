import React, { useEffect, useState } from 'react';
import api from '../../api';
import { AlertTriangle, Clock, CheckCircle2, RefreshCw, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.get('/complaints');
      if (res.data.success) {
        setComplaints(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await api.put(`/complaints/${id}`, { status });
      if (res.data.success) {
        toast.success(`Complaint status marked as ${status}`);
        fetchComplaints();
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update complaint status');
    }
  };

  const filteredComplaints = complaints.filter(c => {
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || c.category === categoryFilter;
    return matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-3xl">Maintenance & Complaints</h1>
        <p className="mt-1 text-sm text-slate-555 dark:text-slate-400">Resolve resident complaints, coordinate requests, and log repair timelines.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-xl bg-white dark:bg-slate-900/40 p-4 border border-slate-200 dark:border-slate-800 transition-colors duration-200">
        <div className="flex flex-wrap gap-3 items-center">
          <Filter className="h-4 w-4 text-slate-550" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg bg-slate-550 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="all" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">All Categories</option>
            <option value="electrical" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Electrical</option>
            <option value="plumbing" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Plumbing</option>
            <option value="cleanliness" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Cleanliness</option>
            <option value="other" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Other</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg bg-slate-550 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="all" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">All Statuses</option>
            <option value="pending" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Pending</option>
            <option value="in-progress" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">In Progress</option>
            <option value="resolved" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Resolved</option>
          </select>
        </div>

        <button
          onClick={fetchComplaints}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-100 transition-colors self-start md:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh List
        </button>
      </div>

      {loading ? (
        <div className="flex h-60 items-center justify-center text-indigo-500">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <span className="ml-3 font-medium text-slate-400">Loading complaints...</span>
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center bg-white dark:bg-slate-900/10">
          <AlertTriangle className="h-10 w-10 text-slate-450 dark:text-slate-500 stroke-1 mb-3" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-300">No requests found</h3>
          <p className="text-sm text-slate-500 max-w-sm mt-1">When residents raise support requests or PG issues, they will appear here.</p>
        </div>
      ) : (
        /* Complaints Table */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 overflow-hidden shadow-sm dark:shadow-lg transition-colors duration-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-550 dark:text-slate-400 text-xs font-semibold tracking-wider">
                  <th className="p-4">Resident & Room</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Issue Description</th>
                  <th className="p-4">Reported Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredComplaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="p-4">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">{c.tenantId?.userId?.name || 'Vacated Tenant'}</p>
                        <p className="text-xs text-slate-550 dark:text-slate-500">Room {c.tenantId?.roomId?.roomNumber || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        c.category === 'electrical' ? 'bg-amber-500/10 text-amber-650 dark:text-amber-400' :
                        c.category === 'plumbing' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' :
                        c.category === 'cleanliness' ? 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400' :
                        'bg-slate-500/10 text-slate-600 dark:text-slate-400'
                      }`}>
                        {c.category}
                      </span>
                    </td>
                    <td className="p-4 max-w-xs md:max-w-md">
                      <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">{c.description}</p>
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400 text-xs">
                      {new Date(c.createdAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        c.status === 'pending' ? 'bg-red-500/10 text-red-600 dark:text-red-400' :
                        c.status === 'in-progress' ? 'bg-amber-500/10 text-amber-650 dark:text-amber-400' :
                        'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400'
                      }`}>
                        {c.status === 'pending' && <AlertTriangle className="h-3 w-3" />}
                        {c.status === 'in-progress' && <Clock className="h-3 w-3" />}
                        {c.status === 'resolved' && <CheckCircle2 className="h-3 w-3" />}
                        <span className="capitalize">{c.status.replace('-', ' ')}</span>
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {c.status !== 'resolved' ? (
                        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-0.5">
                          <button
                            onClick={() => handleStatusChange(c._id, 'in-progress')}
                            className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${c.status === 'in-progress' ? 'bg-amber-500/10 text-amber-650 dark:text-amber-400' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                          >
                            In Progress
                          </button>
                          <button
                            onClick={() => handleStatusChange(c._id, 'resolved')}
                            className="px-2 py-1 text-[10px] font-bold rounded text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/5 dark:hover:bg-emerald-500/5 transition-colors"
                          >
                            Resolve
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic">Resolved on {c.resolvedAt ? new Date(c.resolvedAt).toLocaleDateString() : 'N/A'}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Complaints;
