import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Megaphone, Plus, Trash2, Calendar, User, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [posting, setPosting] = useState(false);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notices');
      if (res.data.success) {
        setNotices(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) {
      toast.error('Please enter a notice title and description');
      return;
    }

    try {
      setPosting(true);
      const res = await api.post('/notices', { title, description });
      if (res.data.success) {
        toast.success('Notice published successfully!');
        setTitle('');
        setDescription('');
        fetchNotices();
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to publish notice');
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this notice?')) {
      try {
        const res = await api.delete(`/notices/${id}`);
        if (res.data.success) {
          toast.success('Notice deleted successfully');
          fetchNotices();
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete notice');
      }
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3 animate-fadeIn">
      {/* Post Notice Form */}
      <div className="rounded-2xl border border-slate-205 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 shadow-sm dark:shadow-xl h-fit lg:col-span-1 transition-colors duration-200">
        <div className="flex items-center gap-2 mb-6 text-indigo-650 dark:text-indigo-400">
          <Megaphone className="h-5 w-5" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Publish Notice</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Notice Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. WiFi Maintenance Schedule"
              required
              className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Notice Description *</label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide complete details, dates, or rule updates..."
              required
              className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={posting}
            className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-indigo-650 hover:bg-indigo-550 transition-all duration-200 shadow-lg shadow-indigo-600/10 disabled:opacity-50 mt-2"
          >
            {posting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              'Publish Announcement'
            )}
          </button>
        </form>
      </div>

      {/* Notices List */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 p-6 shadow-sm dark:shadow-xl lg:col-span-2 space-y-6 transition-colors duration-200">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Notice Board History</h2>
          <p className="text-xs text-slate-500 mt-1">Timeline of previously broadcasted announcements.</p>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center text-indigo-550">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
            <span className="ml-3 font-medium text-slate-400">Loading notices...</span>
          </div>
        ) : notices.length === 0 ? (
          <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-500">
            <MessageSquare className="h-10 w-10 mb-2 stroke-1" />
            <p className="text-sm font-medium">No notices published yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((n) => (
              <div key={n._id} className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/30 p-5 shadow transition-all duration-200 hover:border-slate-350 dark:hover:border-slate-700">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">{n.title}</h3>
                    <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(n.createdAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> By {n.postedBy?.name || 'Admin'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(n._id)}
                    className="rounded-lg p-1.5 text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                    title="Delete Notice"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-3.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line border-t border-slate-200 dark:border-slate-800 pt-3.5">{n.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notices;
