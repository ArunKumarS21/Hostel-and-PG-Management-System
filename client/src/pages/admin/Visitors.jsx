import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Eye, Plus, Calendar, Check, AlertTriangle, ArrowRightLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const Visitors = () => {
  const [visitors, setVisitors] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal & form states
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    purpose: '',
    tenantId: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [visitorsRes, tenantsRes] = await Promise.all([
        api.get('/visitors'),
        api.get('/tenants')
      ]);

      if (visitorsRes.data.success) {
        setVisitors(visitorsRes.data.data);
      }
      if (tenantsRes.data.success) {
        setTenants(tenantsRes.data.data.filter(t => t.status === 'active'));
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load visitors log');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.purpose || !formData.tenantId) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/visitors', formData);
      if (res.data.success) {
        toast.success(`Visitor ${formData.name} checked in successfully!`);
        setFormData({ name: '', purpose: '', tenantId: '' });
        fetchData();
        setModalOpen(false);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to check-in visitor');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckout = async (id, name) => {
    try {
      const res = await api.put(`/visitors/${id}/checkout`);
      if (res.data.success) {
        toast.success(`Visitor ${name} checked out successfully`);
        fetchData();
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to log visitor check-out');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-3xl">Visitor Registry</h1>
          <p className="mt-1 text-sm text-slate-555 dark:text-slate-400">Log guest check-ins, record visitor purpose, and reconcile exits.</p>
        </div>
        <button
          onClick={() => {
            setFormData({ name: '', purpose: '', tenantId: tenants[0]?._id || '' });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 transition-all duration-200"
        >
          <Plus className="h-4 w-4" /> Check-In Guest
        </button>
      </div>

      {loading ? (
        <div className="flex h-60 items-center justify-center text-indigo-505">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <span className="ml-3 font-medium text-slate-450 dark:text-slate-400">Loading registry sheets...</span>
        </div>
      ) : visitors.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center bg-white dark:bg-slate-900/10">
          <ArrowRightLeft className="h-10 w-10 text-slate-450 dark:text-slate-550 stroke-1 mb-3" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-300">No visitors logged today</h3>
          <p className="text-sm text-slate-500 max-w-sm mt-1">Check in guests visiting occupants to keep track of facility visitors.</p>
        </div>
      ) : (
        /* Visitor Log Table */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 overflow-hidden shadow-sm dark:shadow-lg transition-colors duration-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-550 dark:text-slate-400 text-xs font-semibold tracking-wider">
                  <th className="p-4">Visitor Name</th>
                  <th className="p-4">Purpose</th>
                  <th className="p-4">Resident Visited</th>
                  <th className="p-4">Entry Time</th>
                  <th className="p-4">Exit Time</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {visitors.map((v) => (
                  <tr key={v._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200">{v.name}</td>
                    <td className="p-4 text-slate-700 dark:text-slate-300">{v.purpose}</td>
                    <td className="p-4">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{v.tenantId?.userId?.name || 'Vacated Resident'}</p>
                        <p className="text-xs text-slate-550 dark:text-slate-500">Room {v.tenantId?.roomId?.roomNumber || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400 text-xs">
                      {new Date(v.entryTime).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400 text-xs">
                      {v.exitTime ? (
                        new Date(v.exitTime).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })
                      ) : (
                        <span className="text-xs font-semibold text-amber-600 bg-amber-50 dark:bg-amber-500/5 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-500/10">Active visit</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {!v.exitTime && (
                        <button
                          onClick={() => handleCheckout(v._id, v.name)}
                          className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-650 dark:text-emerald-400 hover:bg-emerald-500/20 transition-all"
                        >
                          Check Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Checkin Guest Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl dark:shadow-2xl animate-scaleUp">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">Guest Check-In Entry</h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Visitor Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Robert Smith"
                  required
                  className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-205 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Purpose of Visit *</label>
                <input
                  type="text"
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleInputChange}
                  placeholder="e.g. Delivery, Friend, Maintenance"
                  required
                  className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-205 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Visiting Resident *</label>
                <select
                  name="tenantId"
                  value={formData.tenantId}
                  onChange={handleInputChange}
                  required
                  className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                >
                  <option value="" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Select Resident...</option>
                  {tenants.map(t => (
                    <option key={t._id} value={t._id} className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">
                      {t.userId?.name} (Room {t.roomId?.roomNumber || 'Waitlist'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-200 dark:border-slate-800 mt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold rounded-lg border border-slate-205 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-indigo-650 text-white hover:bg-indigo-550 transition-all shadow-md shadow-indigo-600/10"
                >
                  {submitting ? 'Checking in...' : 'Log Guest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Visitors;
