import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, addDoc, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { ActivationRequest } from '../../types';
import { toast } from 'react-hot-toast';
import { ShieldCheck, CheckCircle, Clock, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function Activation() {
  const { userData } = useAuth();
  const [method, setMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [transactionId, setTransactionId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<ActivationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [activationFee, setActivationFee] = useState(2.00);

  useEffect(() => {
    const fetchStatus = async () => {
      if (!userData) return;
      try {
        const q = query(
          collection(db, 'activations'),
          where('userId', '==', userData.uid),
          where('status', '==', 'pending'),
          limit(1)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          setPendingRequest({ id: snap.docs[0].id, ...snap.docs[0].data() } as ActivationRequest);
        }

        const settingsSnap = await getDocs(collection(db, 'settings'));
        if (!settingsSnap.empty) {
          setActivationFee(settingsSnap.docs[0].data().activationFee || 2.00);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, [userData]);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData) return;

    setSubmitting(true);
    try {
      const request: Omit<ActivationRequest, 'id'> = {
        userId: userData.uid,
        userEmail: userData.email,
        method: method,
        transactionId: transactionId,
        status: 'pending',
        requestedAt: Date.now(),
      };

      await addDoc(collection(db, 'activations'), request);
      toast.success('Activation request submitted!');
      setPendingRequest({ id: 'temp', ...request } as ActivationRequest);
    } catch (error) {
      toast.error('Failed to submit activation request');
    } finally {
      setSubmitting(false);
    }
  };

  if (userData?.isActivated) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-24 h-24 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-8 border border-secondary/30">
          <CheckCircle className="text-secondary w-12 h-12" />
        </div>
        <h2 className="text-4xl font-bold mb-4">Account Activated!</h2>
        <p className="text-slate-400 text-lg mb-10">Your account is fully activated. You can now complete tasks and withdraw your earnings.</p>
        <button onClick={() => window.location.href = '/dashboard'} className="btn-primary px-10 py-4 text-lg">
          Go to Dashboard
        </button>
      </div>
    );
  }

  if (pendingRequest) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-24 h-24 bg-warning/20 rounded-full flex items-center justify-center mx-auto mb-8 border border-warning/30">
          <Clock className="text-warning w-12 h-12" />
        </div>
        <h2 className="text-4xl font-bold mb-4">Verification Pending</h2>
        <p className="text-slate-400 text-lg mb-6">We've received your activation request. Our team is verifying your transaction ID.</p>
        <div className="glass p-6 rounded-2xl inline-block text-left mb-10">
          <p className="text-xs text-slate-500 uppercase font-bold mb-2">Request Details</p>
          <p className="text-sm text-slate-300">Method: <span className="text-white font-bold">{pendingRequest.method}</span></p>
          <p className="text-sm text-slate-300">TxID: <span className="text-white font-bold uppercase">{pendingRequest.transactionId}</span></p>
          <p className="text-sm text-slate-300">Submitted: <span className="text-white font-bold">{new Date(pendingRequest.requestedAt).toLocaleString()}</span></p>
        </div>
        <p className="text-sm text-slate-500 italic">This usually takes 1-6 hours. Please be patient.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass-card p-10">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-primary/30">
            <ShieldCheck className="text-primary w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold mb-2">Activate Your Account</h2>
          <p className="text-slate-400">One-time activation fee is required to start earning and withdrawing.</p>
        </div>

        <div className="bg-white/5 rounded-2xl p-6 mb-10 border border-white/10 flex items-center justify-between">
          <span className="text-xl font-medium text-slate-300">Activation Fee:</span>
          <span className="text-3xl font-black text-secondary">${activationFee.toFixed(2)}</span>
        </div>

        <form onSubmit={handleActivate} className="space-y-8">
          <div className="space-y-4">
            <label className="text-sm font-medium text-slate-300">Select Payment Method</label>
            <div className="grid grid-cols-2 gap-4">
              <button 
                type="button"
                onClick={() => setMethod('bKash')}
                className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${method === 'bKash' ? 'border-primary bg-primary/10' : 'border-white/10 bg-white/5'}`}
              >
                <span className="font-bold text-pink-500">bKash</span>
                <span className="text-[10px] uppercase tracking-widest text-slate-500">Personal</span>
              </button>
              <button 
                type="button"
                onClick={() => setMethod('Nagad')}
                className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${method === 'Nagad' ? 'border-primary bg-primary/10' : 'border-white/10 bg-white/5'}`}
              >
                <span className="font-bold text-orange-500">Nagad</span>
                <span className="text-[10px] uppercase tracking-widest text-slate-500">Personal</span>
              </button>
            </div>
          </div>

          <div className="p-6 bg-white/5 rounded-2xl border border-white/10 space-y-3">
            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Payment Instructions</p>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Send Money to:</span>
              <span className="text-xl font-mono font-bold text-white">01700000000</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Amount:</span>
              <span className="text-xl font-bold text-secondary">${activationFee.toFixed(2)}</span>
            </div>
            <div className="pt-2 flex items-start gap-2 text-[10px] text-warning uppercase font-bold">
              <AlertCircle size={14} />
              <span>Use "Send Money" option only. Do not use Cash Out.</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Transaction ID</label>
            <input 
              type="text" 
              required
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="Enter TxID (e.g. 8N7X6Y5Z)"
              className="input-field w-full uppercase text-lg py-4"
            />
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="btn-primary w-full py-5 flex items-center justify-center gap-2 text-xl font-bold"
          >
            {submitting ? <Loader2 className="animate-spin" /> : 'Submit Activation Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
