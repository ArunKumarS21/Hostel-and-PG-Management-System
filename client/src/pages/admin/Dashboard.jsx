import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Home, Users, DollarSign, AlertCircle, FileText, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalRooms: 0,
    occupiedRooms: 0,
    vacantRooms: 0,
    maintenanceRooms: 0,
    totalTenants: 0,
    collectedRevenue: 0,
    pendingRevenue: 0,
    recentComplaints: [],
    recentNotices: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [roomsRes, tenantsRes, paymentsRes, complaintsRes, noticesRes] = await Promise.all([
          api.get('/rooms'),
          api.get('/tenants'),
          api.get('/payments'),
          api.get('/complaints'),
          api.get('/notices')
        ]);

        const rooms = roomsRes.data.data || [];
        const tenants = tenantsRes.data.data || [];
        const payments = paymentsRes.data.data || [];
        const complaints = complaintsRes.data.data || [];
        const notices = noticesRes.data.data || [];

        // Rooms counts
        const totalRooms = rooms.length;
        const occupiedRooms = rooms.filter(r => r.status === 'occupied').length;
        const vacantRooms = rooms.filter(r => r.status === 'vacant').length;
        const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length;

        // Active tenants
        const totalTenants = tenants.filter(t => t.status === 'active').length;

        // Revenue calculations
        let collectedRevenue = 0;
        let pendingRevenue = 0;
        payments.forEach(p => {
          if (p.status === 'paid') {
            collectedRevenue += p.amount;
          } else if (p.status === 'unpaid') {
            pendingRevenue += p.amount;
          } else if (p.status === 'partial') {
            collectedRevenue += (p.amount / 2); // Simulating partial collections
            pendingRevenue += (p.amount / 2);
          }
        });

        // Filter recent complaints (pending or in-progress, top 5)
        const recentComplaints = complaints
          .filter(c => c.status !== 'resolved')
          .slice(0, 5);

        // Filter recent notices (top 3)
        const recentNotices = notices.slice(0, 3);

        setStats({
          totalRooms,
          occupiedRooms,
          vacantRooms,
          maintenanceRooms,
          totalTenants,
          collectedRevenue,
          pendingRevenue,
          recentComplaints,
          recentNotices
        });
      } catch (err) {
        console.error(err);
        toast.error('Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center text-indigo-500">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
        <span className="ml-3 font-medium text-slate-400">Loading analytics...</span>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Rooms',
      value: stats.totalRooms,
      sub: `${stats.vacantRooms} vacant • ${stats.occupiedRooms} occupied`,
      icon: Home,
      color: 'from-blue-50 dark:from-blue-600/20 to-blue-100/30 dark:to-blue-500/5 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/20'
    },
    {
      title: 'Active Tenants',
      value: stats.totalTenants,
      sub: 'Assigned & active residents',
      icon: Users,
      color: 'from-indigo-50 dark:from-indigo-600/20 to-indigo-100/30 dark:to-indigo-500/5 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20'
    },
    {
      title: 'Collected Revenue',
      value: `₹${stats.collectedRevenue.toLocaleString()}`,
      sub: 'Paid rent invoices',
      icon: DollarSign,
      color: 'from-emerald-50 dark:from-emerald-600/20 to-emerald-100/30 dark:to-emerald-500/5 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
    },
    {
      title: 'Pending Rent',
      value: `₹${stats.pendingRevenue.toLocaleString()}`,
      sub: 'Overdue/unpaid invoices',
      icon: AlertCircle,
      color: 'from-amber-50 dark:from-amber-600/20 to-amber-100/30 dark:to-amber-500/5 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
    }
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-3xl">Analytics Dashboard</h1>
        <p className="mt-1.5 text-sm text-slate-550 dark:text-slate-400">Real-time overview of your PG / Hostel operations.</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 shadow-sm dark:shadow-lg dark:shadow-slate-950/20 ${card.color}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider opacity-80">{card.title}</p>
                  <p className="mt-2 text-3xl font-extrabold">{card.value}</p>
                </div>
                <div className="rounded-xl bg-white/60 dark:bg-slate-900/50 p-2.5 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <Icon className="h-6 w-6" />
                </div>
              </div>
              <p className="mt-4 text-xs font-medium opacity-90">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Middle Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Complaints */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 shadow-sm dark:shadow-xl lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Recent Complaints</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Tenant issues needing attention</p>
            </div>
            <Link to="/admin/complaints" className="flex items-center gap-1 text-xs font-semibold text-indigo-650 dark:text-indigo-400 hover:underline transition-colors">
              View All <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentComplaints.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-500">
              <AlertCircle className="h-8 w-8 mb-2 stroke-1" />
              <p className="text-sm font-medium">All quiet! No pending complaints.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {stats.recentComplaints.map((c) => (
                <div key={c._id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between">
                  <div className="overflow-hidden mr-4">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        c.category === 'electrical' ? 'bg-amber-500/10 text-amber-650 dark:text-amber-400' :
                        c.category === 'plumbing' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' :
                        c.category === 'cleanliness' ? 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400' :
                        'bg-slate-500/10 text-slate-600 dark:text-slate-400'
                      }`}>
                        {c.category}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">Room {c.tenantId?.roomId?.roomNumber || 'N/A'}</span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium truncate mt-1">{c.description}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">By {c.tenantId?.userId?.name || 'Unknown'}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                    c.status === 'pending' ? 'bg-red-500/10 text-red-650 dark:text-red-400' : 'bg-amber-500/10 text-amber-650 dark:text-amber-400'
                  }`}>
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notices Summary */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Active Notices</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Broadcasted announcements</p>
            </div>
            <Link to="/admin/notices" className="flex items-center gap-1 text-xs font-semibold text-indigo-650 dark:text-indigo-400 hover:underline transition-colors">
              Announce <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentNotices.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-500">
              <FileText className="h-8 w-8 mb-2 stroke-1" />
              <p className="text-sm font-medium">No notices posted yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.recentNotices.map((n) => (
                <div key={n._id} className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{n.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">{n.description}</p>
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
