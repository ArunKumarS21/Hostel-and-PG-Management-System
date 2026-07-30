import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Home, Users, Calendar, Shield, Megaphone, AlertCircle, Phone, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [duePayment, setDuePayment] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTenantDashboard = async () => {
      try {
        setLoading(true);
        // Fetch profile, payments, and notices in parallel
        const [profileRes, paymentsRes, noticesRes] = await Promise.all([
          api.get('/tenants/profile/me'),
          api.get('/payments'),
          api.get('/notices')
        ]);

        if (profileRes.data.success) {
          setProfile(profileRes.data.data);
        }

        // Find the first unpaid/partial bill
        const payments = paymentsRes.data.data || [];
        const unpaid = payments.find(p => p.status === 'unpaid' || p.status === 'partial');
        if (unpaid) {
          setDuePayment(unpaid);
        }

        setNotices(noticesRes.data.data || []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load tenant dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchTenantDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center text-emerald-500">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
        <span className="ml-3 font-medium text-slate-400">Loading portal...</span>
      </div>
    );
  }

  const roommates = profile?.roomId?.tenants?.filter(t => t._id !== profile._id) || [];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-3xl">Welcome, {profile?.userId?.name}</h1>
        <p className="mt-1 text-sm text-slate-550 dark:text-slate-400">Manage your stay, view payment due sheets, and file maintenance complaints.</p>
      </div>

      {/* Due Payment Alert */}
      {duePayment && (
        <div className="rounded-2xl border border-red-500/20 bg-red-50 dark:bg-red-500/5 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex gap-3">
            <div className="rounded-xl bg-red-500/10 p-2.5 text-red-650 dark:text-red-400">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-red-800 dark:text-red-250">Outstanding Rent Due</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Invoice for <span className="font-semibold text-slate-800 dark:text-slate-200">{duePayment.month} {duePayment.year}</span> (₹{duePayment.amount}) is currently <span className="underline font-semibold capitalize text-red-650 dark:text-red-400">{duePayment.status}</span>.
              </p>
            </div>
          </div>
          <Link
            to="/tenant/payments"
            className="inline-flex items-center gap-1 text-xs font-semibold bg-red-100 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 hover:bg-red-200 dark:hover:bg-red-500/20 text-red-750 dark:text-red-400 rounded-lg px-3 py-1.5 transition-colors self-start sm:self-auto"
          >
            Review Bills <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Grid panels */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Room Info */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 shadow-sm dark:shadow-xl lg:col-span-2 space-y-6 transition-colors duration-200">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Room Allotment Details</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">My assigned PG living space specs</p>
          </div>

          {profile?.roomId ? (
            <div className="space-y-6">
              {/* Room Card Specs */}
              <div className="grid gap-4 sm:grid-cols-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 p-5 border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Room Number</span>
                  <span className="text-xl font-extrabold text-slate-800 dark:text-slate-200 block mt-1">Room {profile.roomId.roomNumber}</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">Floor {profile.roomId.floor}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Allotment Type</span>
                  <span className="text-base font-bold text-slate-800 dark:text-slate-200 block mt-1 capitalize">{profile.roomId.type} occupancy</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">Capacity: {profile.roomId.capacity} residents</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Rent Charge</span>
                  <span className="text-base font-bold text-slate-800 dark:text-slate-200 block mt-1">₹{profile.roomId.rentAmount.toLocaleString()}/mo</span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">Excludes custom utility bills</span>
                </div>
              </div>

              {/* Roommates */}
              <div className="space-y-3.5">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide block border-b border-slate-200 dark:border-slate-800 pb-1.5">My Roommates</span>
                {roommates.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No other roommates in this room yet.</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {roommates.map((rm) => (
                      <div key={rm._id} className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-950/30 p-3 border border-slate-200 dark:border-slate-800">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 font-bold text-sm">
                          {rm.userId?.name ? rm.userId.name.charAt(0) : '?'}
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-xs font-semibold truncate text-slate-800 dark:text-slate-200">{rm.userId?.name}</p>
                          <span className="flex items-center gap-1 text-[10px] text-slate-500 mt-0.5"><Phone className="h-2.5 w-2.5" /> {rm.userId?.phone}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Checkin / emergency Info */}
              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1 bg-white dark:bg-slate-900/10">
                  <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Check-In Date</span>
                  <p className="font-semibold text-slate-700 dark:text-slate-300">{new Date(profile.checkInDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1 bg-white dark:bg-slate-900/10">
                  <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1"><Shield className="h-3.5 w-3.5" /> Emergency Contacts</span>
                  <p className="font-semibold text-slate-700 dark:text-slate-300 truncate">{profile.emergencyContact}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500">
              <Home className="h-8 w-8 mb-2 stroke-1" />
              <p className="text-sm font-semibold">You have not been assigned to a room yet.</p>
              <p className="text-xs text-slate-500 mt-0.5">Please coordinate with the admin to allot a room.</p>
            </div>
          )}
        </div>

        {/* Notices Board */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 shadow-sm dark:shadow-xl space-y-6 transition-colors duration-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Notice Board</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Hostel utilities announcements</p>
            </div>
            <Link to="/tenant/notices" className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline transition-colors">
              View All <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {notices.length === 0 ? (
            <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-500">
              <Megaphone className="h-8 w-8 mb-2 stroke-1" />
              <p className="text-sm font-medium">No active notices.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notices.slice(0, 3).map((n) => (
                <div key={n._id} className="rounded-xl bg-slate-50 dark:bg-slate-950/60 p-4 border border-slate-200 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{n.title}</h4>
                  <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">{n.description}</p>
                  <p className="text-[10px] text-slate-500 mt-3 font-semibold">{new Date(n.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
