import React, { useEffect, useState } from 'react';
import api from '../../api';
import { CreditCard, Plus, FileText, CheckCircle, Clock, AlertCircle, Sparkles, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [tenantFilter, setTenantFilter] = useState('all');

  // Modal states
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [paymentUpdateModalOpen, setPaymentUpdateModalOpen] = useState(false);
  
  // Selected payment for updating status
  const [selectedPayment, setSelectedPayment] = useState(null);

  // Form states
  const [singleInvoiceData, setSingleInvoiceData] = useState({
    tenantId: '',
    month: 'January',
    year: new Date().getFullYear(),
    amount: ''
  });

  const [bulkInvoiceData, setBulkInvoiceData] = useState({
    month: 'January',
    year: new Date().getFullYear()
  });

  const [paymentUpdateData, setPaymentUpdateData] = useState({
    status: 'paid',
    method: 'cash',
    paidOn: new Date().toISOString().substring(0, 10)
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const fetchPaymentsAndTenants = async () => {
    try {
      setLoading(true);
      const [paymentsRes, tenantsRes] = await Promise.all([
        api.get('/payments'),
        api.get('/tenants')
      ]);

      if (paymentsRes.data.success) {
        setPayments(paymentsRes.data.data);
      }
      if (tenantsRes.data.success) {
        setTenants(tenantsRes.data.data.filter(t => t.status === 'active'));
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to retrieve financial records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentsAndTenants();
  }, []);

  const handleOpenPaymentUpdate = (payment) => {
    setSelectedPayment(payment);
    setPaymentUpdateData({
      status: payment.status || 'paid',
      method: payment.method === 'none' ? 'cash' : payment.method,
      paidOn: payment.paidOn ? payment.paidOn.substring(0, 10) : new Date().toISOString().substring(0, 10)
    });
    setPaymentUpdateModalOpen(true);
  };

  const handleSingleInvoiceSubmit = async (e) => {
    e.preventDefault();
    const { tenantId, month, year, amount } = singleInvoiceData;

    if (!tenantId || !amount) {
      toast.error('Please specify a tenant and amount');
      return;
    }

    try {
      const res = await api.post('/payments', {
        tenantId,
        month,
        year: Number(year),
        amount: Number(amount)
      });

      if (res.data.success) {
        toast.success('Rent invoice created successfully!');
        fetchPaymentsAndTenants();
        setInvoiceModalOpen(false);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Error generating invoice');
    }
  };

  const handleBulkInvoiceSubmit = async (e) => {
    e.preventDefault();
    const { month, year } = bulkInvoiceData;

    try {
      const res = await api.post('/payments', {
        bulk: true,
        month,
        year: Number(year)
      });

      if (res.data.success) {
        toast.success(res.data.message || 'Bulk rent generation processing done!');
        fetchPaymentsAndTenants();
        setBulkModalOpen(false);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate bulk rent invoices');
    }
  };

  const handlePaymentUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return;

    try {
      const res = await api.put(`/payments/${selectedPayment._id}`, {
        status: paymentUpdateData.status,
        method: paymentUpdateData.status === 'unpaid' ? 'none' : paymentUpdateData.method,
        paidOn: paymentUpdateData.status === 'unpaid' ? null : paymentUpdateData.paidOn
      });

      if (res.data.success) {
        toast.success('Payment status updated successfully!');
        fetchPaymentsAndTenants();
        setPaymentUpdateModalOpen(false);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update payment status');
    }
  };

  const handleTenantSelectChange = (e) => {
    const tId = e.target.value;
    const selected = tenants.find(t => t._id === tId);
    setSingleInvoiceData({
      ...singleInvoiceData,
      tenantId: tId,
      amount: selected?.roomId?.rentAmount || ''
    });
  };

  const filteredPayments = payments.filter(p => {
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesTenant = tenantFilter === 'all' || p.tenantId?._id === tenantFilter;
    return matchesStatus && matchesTenant;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-3xl">Rent & Payments</h1>
          <p className="mt-1 text-sm text-slate-550 dark:text-slate-400">Track monthly rent logs, issue bills, and log payment receipts.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setBulkModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-sm font-semibold text-indigo-650 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Sparkles className="h-4 w-4" /> Bulk Bill
          </button>
          <button
            onClick={() => {
              setSingleInvoiceData({
                tenantId: tenants[0]?._id || '',
                month: 'July',
                year: new Date().getFullYear(),
                amount: tenants[0]?.roomId?.rentAmount || ''
              });
              setInvoiceModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 transition-all duration-200"
          >
            <Plus className="h-4 w-4" /> Bill Tenant
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-xl bg-white dark:bg-slate-900/40 p-4 border border-slate-200 dark:border-slate-800 transition-colors duration-200">
        <div className="flex flex-wrap gap-3 items-center">
          <Filter className="h-4 w-4 text-slate-550" />
          <select
            value={tenantFilter}
            onChange={(e) => setTenantFilter(e.target.value)}
            className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="all" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">All Tenants</option>
            {tenants.map(t => (
              <option key={t._id} value={t._id} className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">{t.userId?.name} (Room {t.roomId?.roomNumber || 'N/A'})</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="partial">Partial</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex h-60 items-center justify-center text-indigo-500">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <span className="ml-3 font-medium text-slate-400">Loading payment sheets...</span>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-205 dark:border-slate-800 p-16 text-center bg-white dark:bg-slate-900/10">
          <CreditCard className="h-10 w-10 text-slate-400 dark:text-slate-500 stroke-1 mb-3" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-300">No payment records found</h3>
          <p className="text-sm text-slate-550 max-w-sm mt-1">Generate rent invoices to begin tracking collections and pending revenue.</p>
        </div>
      ) : (
        /* Payments Table */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 overflow-hidden shadow-sm dark:shadow-lg transition-colors duration-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-550 dark:text-slate-400 text-xs font-semibold tracking-wider">
                  <th className="p-4">Tenant & Room</th>
                  <th className="p-4">Period</th>
                  <th className="p-4">Bill Amount</th>
                  <th className="p-4">Paid On</th>
                  <th className="p-4">Method</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredPayments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="p-4">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">{p.tenantId?.userId?.name || 'Vacated Resident'}</p>
                        <p className="text-xs text-slate-550 dark:text-slate-500">Room {p.tenantId?.roomId?.roomNumber || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="p-4 font-medium text-slate-700 dark:text-slate-300">
                      {p.month} {p.year}
                    </td>
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200">
                      ₹{p.amount.toLocaleString()}
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400 text-xs">
                      {p.paidOn ? new Date(p.paidOn).toLocaleDateString() : <span className="text-slate-405 dark:text-slate-500">—</span>}
                    </td>
                    <td className="p-4 capitalize text-slate-600 dark:text-slate-400 text-xs">
                      {p.method === 'none' ? <span className="text-slate-405 dark:text-slate-500">—</span> : p.method.replace('_', ' ')}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        p.status === 'paid' ? 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400' :
                        p.status === 'unpaid' ? 'bg-red-500/10 text-red-650 dark:text-red-400' :
                        'bg-amber-500/10 text-amber-650 dark:text-amber-400'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleOpenPaymentUpdate(p)}
                        className="rounded-lg bg-indigo-500/10 px-2.5 py-1 text-[10px] font-semibold text-indigo-650 dark:text-indigo-400 hover:bg-indigo-500/20 transition-all"
                      >
                        Log Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Single Bill Modal */}
      {invoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl dark:shadow-2xl animate-scaleUp">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">Generate Rent Invoice</h3>

            <form onSubmit={handleSingleInvoiceSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Assign Tenant *</label>
                <select
                  value={singleInvoiceData.tenantId}
                  onChange={handleTenantSelectChange}
                  required
                  className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                >
                  <option value="" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Select Resident...</option>
                  {tenants.map(t => (
                    <option key={t._id} value={t._id} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                      {t.userId?.name} (Room {t.roomId?.roomNumber || 'Waitlist'} - Rent: ₹{t.roomId?.rentAmount})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Month</label>
                  <select
                    value={singleInvoiceData.month}
                    onChange={(e) => setSingleInvoiceData({ ...singleInvoiceData, month: e.target.value })}
                    className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    {months.map(m => (
                      <option key={m} value={m} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Year</label>
                  <input
                    type="number"
                    value={singleInvoiceData.year}
                    onChange={(e) => setSingleInvoiceData({ ...singleInvoiceData, year: Number(e.target.value) })}
                    required
                    className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Rent Amount (₹) *</label>
                <input
                  type="number"
                  value={singleInvoiceData.amount}
                  onChange={(e) => setSingleInvoiceData({ ...singleInvoiceData, amount: Number(e.target.value) })}
                  required
                  placeholder="e.g. 5500"
                  className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-200 dark:border-slate-800 mt-5">
                <button
                  type="button"
                  onClick={() => setInvoiceModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold rounded-lg border border-slate-205 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-indigo-650 text-white hover:bg-indigo-550 transition-all"
                >
                  Create Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Bulk Generate Rent Modal */}
      {bulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl dark:shadow-2xl animate-scaleUp">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-2">Bulk Generate Rent</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">This will generate unpaid monthly rent invoices for all active occupants according to their room rent profiles.</p>

            <form onSubmit={handleBulkInvoiceSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Month</label>
                  <select
                    value={bulkInvoiceData.month}
                    onChange={(e) => setBulkInvoiceData({ ...bulkInvoiceData, month: e.target.value })}
                    className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    {months.map(m => (
                      <option key={m} value={m} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Year</label>
                  <input
                    type="number"
                    value={bulkInvoiceData.year}
                    onChange={(e) => setBulkInvoiceData({ ...bulkInvoiceData, year: Number(e.target.value) })}
                    required
                    className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-955 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-205 dark:border-slate-800 mt-5">
                <button
                  type="button"
                  onClick={() => setBulkModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold rounded-lg border border-slate-205 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-indigo-650 text-white hover:bg-indigo-550 transition-all"
                >
                  Generate Bills
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Update Modal */}
      {paymentUpdateModalOpen && selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-205 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl dark:shadow-2xl animate-scaleUp">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">Log Receipt / Update Bill</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Recording rent for <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedPayment.tenantId?.userId?.name}</span> ({selectedPayment.month} {selectedPayment.year} — ₹{selectedPayment.amount})
            </p>

            <form onSubmit={handlePaymentUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Status</label>
                <select
                  value={paymentUpdateData.status}
                  onChange={(e) => setPaymentUpdateData({ ...paymentUpdateData, status: e.target.value })}
                  className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="paid" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Paid</option>
                  <option value="unpaid" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Unpaid</option>
                  <option value="partial" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Partial</option>
                </select>
              </div>

              {paymentUpdateData.status !== 'unpaid' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Payment Method</label>
                      <select
                        value={paymentUpdateData.method}
                        onChange={(e) => setPaymentUpdateData({ ...paymentUpdateData, method: e.target.value })}
                        className="mt-1.5 block w-full rounded-xl bg-slate-550 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none"
                      >
                        <option value="cash" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Cash</option>
                        <option value="UPI" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">UPI</option>
                        <option value="bank_transfer" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Bank Transfer</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Paid On Date</label>
                      <input
                        type="date"
                        value={paymentUpdateData.paidOn}
                        onChange={(e) => setPaymentUpdateData({ ...paymentUpdateData, paidOn: e.target.value })}
                        className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-200 dark:border-slate-800 mt-5">
                <button
                  type="button"
                  onClick={() => setPaymentUpdateModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold rounded-lg border border-slate-205 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-indigo-650 text-white hover:bg-indigo-550 transition-all"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;
