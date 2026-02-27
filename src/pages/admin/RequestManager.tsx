import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, increment, query, where, orderBy, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { ActivationRequest, WithdrawalRequest, TaskSubmission, PackagePurchase } from '../../types';
import { toast } from 'react-hot-toast';
import { Check, X, Clock, Eye, ExternalLink, User, DollarSign, CreditCard, Package as PackageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function RequestManager() {
  const [activeTab, setActiveTab] = useState<'activations' | 'withdrawals' | 'tasks' | 'packages'>('activations');
  const [activations, setActivations] = useState<ActivationRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [purchases, setPurchases] = useState<PackagePurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<TaskSubmission | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [actSnap, withSnap, subSnap, purSnap] = await Promise.all([
        getDocs(query(collection(db, 'activations'), where('status', '==', 'pending'), orderBy('requestedAt', 'desc'))),
        getDocs(query(collection(db, 'withdrawals'), where('status', '==', 'pending'), orderBy('requestedAt', 'desc'))),
        getDocs(query(collection(db, 'taskSubmissions'), where('status', '==', 'pending'), orderBy('submittedAt', 'desc'))),
        getDocs(query(collection(db, 'packagePurchases'), where('status', '==', 'pending'), orderBy('requestedAt', 'desc'))),
      ]);

      setActivations(actSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ActivationRequest)));
      setWithdrawals(withSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawalRequest)));
      setSubmissions(subSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as TaskSubmission)));
      setPurchases(purSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as PackagePurchase)));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApproveActivation = async (req: ActivationRequest) => {
    try {
      await updateDoc(doc(db, 'activations', req.id), { status: 'approved' });
      await updateDoc(doc(db, 'users', req.userId), { isActivated: true });
      
      // Check for referral bonus
      const userSnap = await getDoc(doc(db, 'users', req.userId));
      const userData = userSnap.data();
      if (userData?.referredBy) {
        // Find referrer by code
        const refQuery = query(collection(db, 'users'), where('referralCode', '==', userData.referredBy));
        const refSnap = await getDocs(refQuery);
        if (!refSnap.empty) {
          const referrerId = refSnap.docs[0].id;
          const settingsSnap = await getDoc(doc(db, 'settings', 'app'));
          const bonus = settingsSnap.exists() ? settingsSnap.data().referralBonus : 0.50;
          
          await updateDoc(doc(db, 'users', referrerId), {
            balance: increment(bonus),
            referralBonus: increment(bonus),
            totalReferrals: increment(1)
          });
        }
      }

      toast.success('Activation approved!');
      setActivations(activations.filter(a => a.id !== req.id));
    } catch (error) {
      toast.error('Failed to approve activation');
    }
  };

  const handleApproveWithdrawal = async (req: WithdrawalRequest) => {
    try {
      // Deduct from balance
      await updateDoc(doc(db, 'users', req.userId), {
        balance: increment(-req.amount)
      });
      await updateDoc(doc(db, 'withdrawals', req.id), { status: 'approved' });
      toast.success('Withdrawal approved!');
      setWithdrawals(withdrawals.filter(w => w.id !== req.id));
    } catch (error) {
      toast.error('Failed to approve withdrawal');
    }
  };

  const handleApproveSubmission = async (sub: TaskSubmission) => {
    try {
      await updateDoc(doc(db, 'taskSubmissions', sub.id), { status: 'approved' });
      await updateDoc(doc(db, 'users', sub.userId), {
        balance: increment(sub.reward),
        totalTasks: increment(1)
      });
      toast.success('Submission approved!');
      setSubmissions(submissions.filter(s => s.id !== sub.id));
      setSelectedSubmission(null);
    } catch (error) {
      toast.error('Failed to approve submission');
    }
  };

  const handleApprovePurchase = async (pur: PackagePurchase) => {
    try {
      const pkgSnap = await getDoc(doc(db, 'packages', pur.packageId));
      if (!pkgSnap.exists()) throw new Error('Package not found');
      const pkgData = pkgSnap.data();
      
      const expiry = Date.now() + (pkgData.duration * 24 * 60 * 60 * 1000);
      
      await updateDoc(doc(db, 'users', pur.userId), {
        activePackageId: pur.packageId,
        packageExpiry: expiry
      });
      await updateDoc(doc(db, 'packagePurchases', pur.id), { status: 'approved' });
      
      toast.success('Package purchase approved!');
      setPurchases(purchases.filter(p => p.id !== pur.id));
    } catch (error) {
      toast.error('Failed to approve purchase');
    }
  };

  const handleReject = async (collectionName: string, id: string, list: any[], setter: any) => {
    try {
      await updateDoc(doc(db, collectionName, id), { status: 'rejected' });
      setter(list.filter(item => item.id !== id));
      toast.success('Request rejected');
    } catch (error) {
      toast.error('Failed to reject request');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Request Management</h2>
        <button onClick={fetchData} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all">
          <Clock size={20} />
        </button>
      </div>

      <div className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/10 w-fit">
        <TabButton active={activeTab === 'activations'} onClick={() => setActiveTab('activations')} label="Activations" count={activations.length} />
        <TabButton active={activeTab === 'withdrawals'} onClick={() => setActiveTab('withdrawals')} label="Withdrawals" count={withdrawals.length} />
        <TabButton active={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} label="Task Proofs" count={submissions.length} />
        <TabButton active={activeTab === 'packages'} onClick={() => setActiveTab('packages')} label="Packages" count={purchases.length} />
      </div>

      <div className="glass-card p-0 overflow-hidden">
        {activeTab === 'activations' && (
          <RequestTable 
            data={activations} 
            columns={['User', 'Method', 'TxID', 'Date']} 
            renderRow={(req: ActivationRequest) => (
              <tr key={req.id} className="text-sm hover:bg-white/5 transition-colors">
                <td className="p-6">
                  <p className="font-bold">{req.userEmail}</p>
                  <p className="text-xs text-slate-500">{req.userId}</p>
                </td>
                <td className="p-6">
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${req.method === 'bKash' ? 'bg-pink-500/10 text-pink-500' : 'bg-orange-500/10 text-orange-500'}`}>
                    {req.method}
                  </span>
                </td>
                <td className="p-6 font-mono font-bold text-white uppercase">{req.transactionId}</td>
                <td className="p-6 text-slate-400">{new Date(req.requestedAt).toLocaleString()}</td>
                <td className="p-6 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleReject('activations', req.id, activations, setActivations)} className="p-2 bg-danger/10 text-danger rounded-lg hover:bg-danger/20"><X size={18} /></button>
                    <button onClick={() => handleApproveActivation(req)} className="p-2 bg-secondary/10 text-secondary rounded-lg hover:bg-secondary/20"><Check size={18} /></button>
                  </div>
                </td>
              </tr>
            )}
          />
        )}

        {activeTab === 'withdrawals' && (
          <RequestTable 
            data={withdrawals} 
            columns={['User', 'Amount', 'Method', 'Account', 'Date']} 
            renderRow={(req: WithdrawalRequest) => (
              <tr key={req.id} className="text-sm hover:bg-white/5 transition-colors">
                <td className="p-6">
                  <p className="font-bold">{req.userEmail}</p>
                </td>
                <td className="p-6 font-bold text-secondary">${req.amount.toFixed(2)}</td>
                <td className="p-6">
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${req.method === 'bKash' ? 'bg-pink-500/10 text-pink-500' : 'bg-orange-500/10 text-orange-500'}`}>
                    {req.method}
                  </span>
                </td>
                <td className="p-6 font-mono">{req.accountNumber}</td>
                <td className="p-6 text-slate-400">{new Date(req.requestedAt).toLocaleString()}</td>
                <td className="p-6 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleReject('withdrawals', req.id, withdrawals, setWithdrawals)} className="p-2 bg-danger/10 text-danger rounded-lg hover:bg-danger/20"><X size={18} /></button>
                    <button onClick={() => handleApproveWithdrawal(req)} className="p-2 bg-secondary/10 text-secondary rounded-lg hover:bg-secondary/20"><Check size={18} /></button>
                  </div>
                </td>
              </tr>
            )}
          />
        )}

        {activeTab === 'tasks' && (
          <RequestTable 
            data={submissions} 
            columns={['User', 'Reward', 'Proof', 'Date']} 
            renderRow={(sub: TaskSubmission) => (
              <tr key={sub.id} className="text-sm hover:bg-white/5 transition-colors">
                <td className="p-6">
                  <p className="font-bold">{sub.userEmail}</p>
                </td>
                <td className="p-6 font-bold text-primary">${sub.reward.toFixed(2)}</td>
                <td className="p-6">
                  <button onClick={() => setSelectedSubmission(sub)} className="flex items-center gap-2 text-primary hover:underline">
                    <Eye size={16} /> View Proof
                  </button>
                </td>
                <td className="p-6 text-slate-400">{new Date(sub.submittedAt).toLocaleString()}</td>
                <td className="p-6 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleReject('taskSubmissions', sub.id, submissions, setSubmissions)} className="p-2 bg-danger/10 text-danger rounded-lg hover:bg-danger/20"><X size={18} /></button>
                    <button onClick={() => handleApproveSubmission(sub)} className="p-2 bg-secondary/10 text-secondary rounded-lg hover:bg-secondary/20"><Check size={18} /></button>
                  </div>
                </td>
              </tr>
            )}
          />
        )}

        {activeTab === 'packages' && (
          <RequestTable 
            data={purchases} 
            columns={['User', 'Package', 'Amount', 'TxID', 'Date']} 
            renderRow={(pur: PackagePurchase) => (
              <tr key={pur.id} className="text-sm hover:bg-white/5 transition-colors">
                <td className="p-6">
                  <p className="font-bold">{pur.userEmail}</p>
                </td>
                <td className="p-6 font-bold text-indigo-400">{pur.packageName}</td>
                <td className="p-6 font-bold">${pur.amount.toFixed(2)}</td>
                <td className="p-6 font-mono uppercase">{pur.transactionId}</td>
                <td className="p-6 text-slate-400">{new Date(pur.requestedAt).toLocaleString()}</td>
                <td className="p-6 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleReject('packagePurchases', pur.id, purchases, setPurchases)} className="p-2 bg-danger/10 text-danger rounded-lg hover:bg-danger/20"><X size={18} /></button>
                    <button onClick={() => handleApprovePurchase(pur)} className="p-2 bg-secondary/10 text-secondary rounded-lg hover:bg-secondary/20"><Check size={18} /></button>
                  </div>
                </td>
              </tr>
            )}
          />
        )}
      </div>

      {/* Proof Modal */}
      <AnimatePresence>
        {selectedSubmission && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card w-full max-w-lg p-8"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold">Task Proof Review</h3>
                <button onClick={() => setSelectedSubmission(null)} className="text-slate-400 hover:text-white"><X size={24} /></button>
              </div>
              <div className="space-y-6">
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <p className="text-xs text-slate-400 uppercase font-bold mb-2">Submitted Text Proof</p>
                  <p className="text-slate-200 whitespace-pre-wrap">{selectedSubmission.proofText}</p>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => handleReject('taskSubmissions', selectedSubmission.id, submissions, setSubmissions)} className="flex-1 py-4 bg-danger/10 text-danger rounded-xl font-bold hover:bg-danger/20 transition-all">Reject</button>
                  <button onClick={() => handleApproveSubmission(selectedSubmission)} className="flex-1 btn-primary py-4 font-bold">Approve & Reward</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TabButton({ active, onClick, label, count }: { active: boolean, onClick: () => void, label: string, count: number }) {
  return (
    <button 
      onClick={onClick}
      className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${active ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'}`}
    >
      {label}
      {count > 0 && <span className="bg-primary text-white text-[10px] px-2 py-0.5 rounded-full">{count}</span>}
    </button>
  );
}

function RequestTable({ data, columns, renderRow }: { data: any[], columns: string[], renderRow: (item: any) => React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="text-left text-slate-500 text-xs uppercase tracking-wider border-b border-white/10">
            {columns.map((col, i) => <th key={i} className="p-6 font-bold">{col}</th>)}
            <th className="p-6 font-bold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {data.map(renderRow)}
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length + 1} className="p-20 text-center text-slate-500">No pending requests in this category.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
