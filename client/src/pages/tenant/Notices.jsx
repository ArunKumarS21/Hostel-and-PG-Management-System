import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Megaphone, Calendar, User, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

    fetchNotices();
  }, []);

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-3xl">Notice Board</h1>
        <p className="mt-1 text-sm text-slate-555 dark:text-slate-400">Important notices, schedules, and community updates posted by PG Admin.</p>
      </div>

      {loading ? (
        <div className="flex h-60 items-center justify-center text-emerald-500">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
          <span className="ml-3 font-medium text-slate-400">Loading notice board...</span>
        </div>
      ) : notices.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center bg-white dark:bg-slate-900/10 text-slate-500">
          <Megaphone className="h-10 w-10 mb-3 stroke-1 text-slate-400 dark:text-slate-500" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-300">No announcements active</h3>
          <p className="text-sm text-slate-600 dark:text-slate-550 max-w-sm mt-1">Check back later for any updates, holiday schedules, or utility announcements.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {notices.map((n) => (
            <div key={n._id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/25 p-6 shadow-sm dark:shadow-xl transition-all duration-300 hover:border-slate-350 dark:hover:border-slate-700">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-600 dark:text-emerald-400 h-fit">
                  <Megaphone className="h-5 w-5" />
                </div>
                <div className="flex-1 space-y-1">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{n.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 font-medium">
                    <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(n.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                    <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> By {n.postedBy?.name || 'Admin'}</span>
                  </div>
                  <p className="mt-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line border-t border-slate-200 dark:border-slate-800 pt-4">{n.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notices;
