import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Users, Plus, Edit2, LogOut, Trash2, Search, AlertCircle, Calendar, Shield, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const Tenants = () => {
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    roomId: '',
    idProofUrl: '',
    emergencyContact: '',
    checkInDate: new Date().toISOString().substring(0, 10),
    status: 'active'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tenantsRes, roomsRes] = await Promise.all([
        api.get('/tenants'),
        api.get('/rooms')
      ]);
      if (tenantsRes.data.success) {
        setTenants(tenantsRes.data.data);
      }
      if (roomsRes.data.success) {
        setRooms(roomsRes.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load tenants data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (tenant = null) => {
    if (tenant) {
      setEditingTenant(tenant);
      setFormData({
        name: tenant.userId?.name || '',
        email: tenant.userId?.email || '',
        phone: tenant.userId?.phone || '',
        password: '',
        roomId: tenant.roomId?._id || '',
        idProofUrl: tenant.idProofUrl || '',
        emergencyContact: tenant.emergencyContact || '',
        checkInDate: tenant.checkInDate ? tenant.checkInDate.substring(0, 10) : new Date().toISOString().substring(0, 10),
        status: tenant.status || 'active'
      });
    } else {
      setEditingTenant(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        password: '',
        roomId: '',
        idProofUrl: '',
        emergencyContact: '',
        checkInDate: new Date().toISOString().substring(0, 10),
        status: 'active'
      });
    }
    setModalOpen(true);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.emergencyContact) {
      toast.error('Emergency contact is required');
      return;
    }

    try {
      if (editingTenant) {
        // Update Tenant details
        const res = await api.put(`/tenants/${editingTenant._id}`, {
          roomId: formData.roomId || null,
          idProofUrl: formData.idProofUrl,
          emergencyContact: formData.emergencyContact,
          checkInDate: formData.checkInDate,
          status: formData.status
        });
        if (res.data.success) {
          toast.success('Tenant record updated successfully!');
          fetchData();
          setModalOpen(false);
        }
      } else {
        // Create Tenant details (creates User account + Tenant assignment)
        if (!formData.name || !formData.email || !formData.phone || !formData.password) {
          toast.error('User details (Name, Email, Phone, Password) are required for new tenant profiles');
          return;
        }

        const res = await api.post('/tenants', {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          roomId: formData.roomId || null,
          idProofUrl: formData.idProofUrl,
          emergencyContact: formData.emergencyContact,
          checkInDate: formData.checkInDate
        });

        if (res.data.success) {
          toast.success('Tenant record and account created successfully!');
          fetchData();
          setModalOpen(false);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Error processing tenant record');
    }
  };

  const handleVacateTenant = async (tenant) => {
    if (window.confirm(`Are you sure you want to trigger vacate procedures for tenant ${tenant.userId?.name}?`)) {
      try {
        const res = await api.put(`/tenants/${tenant._id}`, {
          status: 'vacated'
        });
        if (res.data.success) {
          toast.success(`${tenant.userId?.name} marked as vacated`);
          fetchData();
        }
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || 'Failed to vacate tenant');
      }
    }
  };

  const handleDeleteTenant = async (tenant) => {
    if (window.confirm(`WARNING: Deleting tenant ${tenant.userId?.name} will delete their payment histories, complaints, and user accounts. Proceed?`)) {
      try {
        const res = await api.delete(`/tenants/${tenant._id}`);
        if (res.data.success) {
          toast.success('Tenant and account deleted');
          fetchData();
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete tenant');
      }
    }
  };

  const filteredTenants = tenants.filter(t => {
    const nameMatch = t.userId?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const emailMatch = t.userId?.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const phoneMatch = t.userId?.phone?.includes(searchQuery);
    const roomMatch = t.roomId?.roomNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSearch = nameMatch || emailMatch || phoneMatch || roomMatch;
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const availableRooms = rooms.filter(r => {
    if (r.status === 'maintenance') return false;
    const isAtCapacity = r.tenants.length >= r.capacity;
    if (editingTenant && editingTenant.roomId?._id === r._id) return true;
    return !isAtCapacity;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-3xl">Tenant Records</h1>
          <p className="mt-1 text-sm text-slate-555 dark:text-slate-400">Register new tenants, assign/transfer rooms, and issue vacate releases.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 transition-all duration-200"
        >
          <Plus className="h-4 w-4" /> Add Tenant
        </button>
      </div>

      {/* Filters/Search */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-xl bg-white dark:bg-slate-900/40 p-4 border border-slate-200 dark:border-slate-800 transition-colors duration-200">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by name, email, phone, room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder-slate-450 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-550 dark:text-slate-400">Filter Release:</span>
          <div className="flex bg-slate-50 dark:bg-slate-955 rounded-lg p-0.5 border border-slate-205 dark:border-slate-800">
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${statusFilter === 'active' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300'}`}
            >
              Active
            </button>
            <button
              onClick={() => setStatusFilter('vacated')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${statusFilter === 'vacated' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300'}`}
            >
              Vacated
            </button>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${statusFilter === 'all' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300'}`}
            >
              All
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex h-60 items-center justify-center text-indigo-500">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <span className="ml-3 font-medium text-slate-400">Loading resident directory...</span>
        </div>
      ) : filteredTenants.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center bg-white dark:bg-slate-900/10">
          <Users className="h-10 w-10 text-slate-450 dark:text-slate-500 stroke-1 mb-3" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-300">No tenants listed</h3>
          <p className="text-sm text-slate-500 max-w-sm mt-1">Register tenants to assign them rooms, compile billing, and record events.</p>
        </div>
      ) : (
        /* Tenants Table */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 overflow-hidden shadow-sm dark:shadow-lg transition-colors duration-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-550 dark:text-slate-400 text-xs font-semibold tracking-wider">
                  <th className="p-4">Tenant Info</th>
                  <th className="p-4">Room Assigned</th>
                  <th className="p-4">Emergency Contact</th>
                  <th className="p-4">Dates</th>
                  <th className="p-4">Identity Proof</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredTenants.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="p-4">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">{t.userId?.name}</p>
                        <p className="text-xs text-slate-550 dark:text-slate-400">{t.userId?.email}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{t.userId?.phone}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      {t.roomId ? (
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">Room {t.roomId?.roomNumber}</p>
                          <span className="text-[10px] text-slate-500 capitalize">{t.roomId?.type} room</span>
                        </div>
                      ) : (
                        <span className="text-xs italic text-amber-600 bg-amber-50 dark:bg-amber-500/5 px-2 py-1 rounded-md border border-amber-205 dark:border-amber-500/10">Unassigned</span>
                      )}
                    </td>
                    <td className="p-4 text-slate-700 dark:text-slate-300 font-medium">{t.emergencyContact}</td>
                    <td className="p-4">
                      <div className="text-[10px] space-y-0.5">
                        <p className="text-slate-600 dark:text-slate-400"><span className="text-slate-500">In:</span> {new Date(t.checkInDate).toLocaleDateString()}</p>
                        {t.checkOutDate && (
                          <p className="text-red-500 dark:text-red-400"><span className="text-slate-500">Out:</span> {new Date(t.checkOutDate).toLocaleDateString()}</p>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      {t.idProofUrl ? (
                        <a
                          href={t.idProofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                          <Shield className="h-3 w-3" /> View Doc
                        </a>
                      ) : (
                        <span className="text-[10px] text-slate-500 italic">None attached</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        t.status === 'active' ? 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400' : 'bg-red-500/10 text-red-650 dark:text-red-400'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenModal(t)}
                          className="rounded-lg p-1.5 text-indigo-650 dark:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
                          title="Edit Info"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {t.status === 'active' && (
                          <button
                            onClick={() => handleVacateTenant(t)}
                            className="rounded-lg p-1.5 text-amber-600 dark:text-amber-450 hover:bg-amber-500/10 transition-colors"
                            title="Vacate release"
                          >
                            <LogOut className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteTenant(t)}
                          className="rounded-lg p-1.5 text-red-500 dark:text-red-450 hover:bg-red-500/10 transition-colors"
                          title="Delete completely"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl dark:shadow-2xl animate-scaleUp overflow-y-auto max-h-[90vh]">
            <h3 className="text-lg font-bold text-slate-850 dark:text-slate-200 mb-4">
              {editingTenant ? `Edit Tenant Info: ${editingTenant.userId?.name}` : 'Register New Tenant Record'}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Account credentials only required on creating new tenants */}
              {!editingTenant && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                  <span className="text-xs font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-wide block mb-1">Tenant Profile Details</span>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Full Name *</label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="e.g. John Doe"
                        className="mt-1 block w-full rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="e.g. john@mail.com"
                        className="mt-1 block w-full rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Phone Number *</label>
                      <input
                        type="text"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="e.g. +91 9988776655"
                        className="mt-1 block w-full rounded-lg bg-slate-550 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Define Password *</label>
                      <input
                        type="password"
                        name="password"
                        required
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Min 6 characters"
                        className="mt-1 block w-full rounded-lg bg-slate-550 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Assignment details */}
              <div className="space-y-4">
                <span className="text-xs font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-wide block border-b border-slate-200 dark:border-slate-800 pb-1.5 mt-2">PG Assignment Details</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Assigned Room</label>
                    <select
                      name="roomId"
                      value={formData.roomId}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">No Room (Hold / Waitlist)</option>
                      {availableRooms.map(r => (
                        <option key={r._id} value={r._id}>
                          Room {r.roomNumber} ({r.type} - ₹{r.rentAmount}/mo - {r.tenants.length}/{r.capacity} filled)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Emergency Contact *</label>
                    <input
                      type="text"
                      name="emergencyContact"
                      required
                      value={formData.emergencyContact}
                      onChange={handleInputChange}
                      placeholder="Name - Phone relationship"
                      className="mt-1 block w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">ID Proof Doc (URL)</label>
                    <input
                      type="text"
                      name="idProofUrl"
                      value={formData.idProofUrl}
                      onChange={handleInputChange}
                      placeholder="e.g. Document image URL"
                      className="mt-1 block w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-805 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Check-In Date</label>
                    <input
                      type="date"
                      name="checkInDate"
                      value={formData.checkInDate}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-805 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {editingTenant && (
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">PG Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-850 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="active" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Active Resident</option>
                      <option value="vacated" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Released / Vacated</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-200 dark:border-slate-800 mt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-indigo-650 text-white hover:bg-indigo-550 hover:shadow-lg hover:shadow-indigo-600/10 transition-all duration-200"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tenants;
