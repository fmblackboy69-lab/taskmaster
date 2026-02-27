import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, query, where, getDocs, addDoc, orderBy, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { WithdrawalRequest } from '../../types';
import { toast } from 'react-hot-toast';
import { Wallet, ArrowDownRight, Clock, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Withdrawal() {
  const { userData } = useAuth();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [accountNumber, setAccountNumber] = useState('');
  const [history, setHistory] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [minWithdrawal, setMinWithdrawal] = useState(5);

  useEffect(() => {
    const fetchData = async () => {
      if (!userData) return;
      try {
        const q = query(
          collection(db, 'withdrawals'),
          where('userId', '==', userData.uid),
          orderBy('requestedAt', 'desc'),
          limit(10)
        );
        const snap = await getDocs(q);
        setHistory(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawalRequest)));

        const settingsSnap = await getDocs(collection(db, 'settings'));
        if (!settingsSnap.empty) {
          setMinWithdrawal(settingsSnap.docs[0].data().minWithdrawal || 5);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userData]);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData) return;

    if (!userData.isActivated) {
      toast.error('Please activate your account first');
      return;
    }

    const withdrawAmount = parseFloat(amount);
    if (withdrawAmount < minWithdrawal) {
      toast.error(`Minimum withdrawal is $${minWithdrawal}`);
      return;
    }

    if (withdrawAmount > userData.balance) {
      toast.error('Insufficient balance');
      return;
    }

    setSubmitting(true);
    try {
      const request: Omit<WithdrawalRequest, 'id'> = {
        userId: userData.uid,
        userEmail: userData.email,
        amount: withdrawAmount,
        method: method,
        accountNumber: accountNumber,
        status: 'pending',
        requestedAt: Date.now(),
      };

      await addDoc(collection(db, 'withdrawals'), request);
      toast.success('Withdrawal request submitted!');
      setAmount('');
      setAccountNumber('');
      // Refresh history (simple way)
      setHistory([ { id: 'temp', ...request } as WithdrawalRequest, ...history]);
    } catch (error) {
      toast.error('Failed to submit withdrawal request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-6">
        <div className="glass-card">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
              <Wallet size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">Withdraw Funds</h3>
              <p className="text-sm text-slate-400">Available: ${userData?.balance.toFixed(2)}</p>
            </div>
          </div>

          <form onSubmit={handleWithdraw} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Amount ($)</label>
              <input 
                type="number" 
                required
                min={minWithdrawal}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Min $${minWithdrawal}`}
                className="input-field w-full"
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-300">Payment Method</label>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  type="button"
                  onClick={() => setMethod('bKash')}
                  className={`p-3 rounded-xl border transition-all ${method === 'bKash' ? 'border-primary bg-primary/10' : 'border-white/10 bg-white/5'}`}
                >
                  bKash
                </button>
                <button 
                  type="button"
                  onClick={() => setMethod('Nagad')}
                  className={`p-3 rounded-xl border transition-all ${method === 'Nagad' ? 'border-primary bg-primary/10' : 'border-white/10 bg-white/5'}`}
                >
                  Nagad
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Account Number</label>
              <input 
                type="text" 
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="input-field w-full"
              />
            </div>

            <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex items-start gap-3">
              <AlertCircle className="text-warning mt-0.5" size={16} />
              <p className="text-[11px] text-slate-400">Withdrawals are processed within 24 hours. Please ensure your account number is correct.</p>
            </div>

            <button 
              type="submit" 
              disabled={submitting}
              className="btn-primary w-full py-4 flex items-center justify-center gap-2"
            >
              {submitting ? <Loader2 className="animate-spin" size={20} /> : <><ArrowDownRight size={20} /> Withdraw Now</>}
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="glass-card h-full">
          <h3 className="text-xl font-bold mb-6">Withdrawal History</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-slate-500 text-xs uppercase tracking-wider border-b border-white/10">
                  <th className="pb-4 font-bold">Date</th>
                  <th className="pb-4 font-bold">Amount</th>
                  <th className="pb-4 font-bold">Method</th>
                  <th className="pb-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {history.map((req) => (
                  <tr key={req.id} className="text-sm">
                    <td className="py-4 text-slate-300">{new Date(req.requestedAt).toLocaleDateString()}</td>
                    <td className="py-4 font-bold">${req.amount.toFixed(2)}</td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${req.method === 'bKash' ? 'bg-pink-500/10 text-pink-500' : 'bg-orange-500/10 text-orange-500'}`}>
                        {req.method}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className={`flex items-center gap-1.5 font-medium ${
                        req.status === 'approved' ? 'text-secondary' : 
                        req.status === 'rejected' ? 'text-danger' : 'text-warning'
                      }`}>
                        {req.status === 'approved' ? <CheckCircle size={14} /> : 
                         req.status === 'rejected' ? <XCircle size={14} /> : <Clock size={14} />}
                        <span className="capitalize">{req.status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
                {history.length === 0 && !loading && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-slate-500">No withdrawal history found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
