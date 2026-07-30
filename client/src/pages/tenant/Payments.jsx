import React, { useEffect, useState } from 'react';
import api from '../../api';
import { CreditCard, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        const res = await api.get('/payments');
        if (res.data.success) {
          setPayments(res.data.data);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load your bills');
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-3xl">My Rent Statements</h1>
        <p className="mt-1 text-sm text-slate-550 dark:text-slate-400">View your billing history, check due amounts, and inspect payment confirmations.</p>
      </div>

      {loading ? (
        <div className="flex h-60 items-center justify-center text-emerald-500">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
          <span className="ml-3 font-medium text-slate-400">Loading bills...</span>
        </div>
      ) : payments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center bg-white dark:bg-slate-900/10">
          <CreditCard className="h-10 w-10 text-slate-400 dark:text-slate-500 stroke-1 mb-3" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-300">No billing statements</h3>
          <p className="text-sm text-slate-500 max-w-sm mt-1">If the PG admin generates a rent bill or invoice, it will appear here.</p>
        </div>
      ) : (
        /* Payments Table */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 overflow-hidden shadow-sm dark:shadow-lg transition-colors duration-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 text-xs font-semibold tracking-wider">
                  <th className="p-4">Billing Month</th>
                  <th className="p-4">Amount Due</th>
                  <th className="p-4">Paid On</th>
                  <th className="p-4">Payment Method</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200">
                      {p.month} {p.year}
                    </td>
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200">
                      ₹{p.amount.toLocaleString()}
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400 text-xs">
                      {p.paidOn ? new Date(p.paidOn).toLocaleDateString() : <span className="text-slate-400 dark:text-slate-500">—</span>}
                    </td>
                    <td className="p-4 capitalize text-slate-600 dark:text-slate-400 text-xs">
                      {p.method === 'none' ? <span className="text-slate-400 dark:text-slate-500">—</span> : p.method.replace('_', ' ')}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${
                        p.status === 'paid' ? 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400' :
                        p.status === 'unpaid' ? 'bg-red-500/10 text-red-655 dark:text-red-400' :
                        'bg-amber-500/10 text-amber-650 dark:text-amber-400'
                      }`}>
                        {p.status === 'paid' && <CheckCircle className="h-3.5 w-3.5" />}
                        {p.status === 'unpaid' && <AlertCircle className="h-3.5 w-3.5" />}
                        {p.status === 'partial' && <Clock className="h-3.5 w-3.5" />}
                        <span>{p.status}</span>
                      </span>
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

export default Payments;
