import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import { Package, PackagePurchase } from '../../types';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { Package as PackageIcon, Check, Zap, Crown, Diamond, X, Loader2, ArrowRight } from 'lucide-react';

export default function Packages() {
  const { userData } = useAuth();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [transactionId, setTransactionId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'packages'), where('isActive', '==', true)));
        const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Package));
        setPackages(list.sort((a, b) => a.price - b.price));
      } catch (error) {
        toast.error('Failed to fetch packages');
      } finally {
        setLoading(false);
      }
    };
    fetchPackages();
  }, []);

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage || !userData) return;

    setSubmitting(true);
    try {
      const purchase: Omit<PackagePurchase, 'id'> = {
        userId: userData.uid,
        userEmail: userData.email,
        packageId: selectedPackage.id,
        packageName: selectedPackage.name,
        amount: selectedPackage.price,
        method: paymentMethod,
        transactionId: transactionId,
        status: 'pending',
        requestedAt: Date.now(),
      };

      await addDoc(collection(db, 'packagePurchases'), purchase);
      toast.success('Purchase request submitted! Admin will verify your payment.');
      setSelectedPackage(null);
      setTransactionId('');
    } catch (error) {
      toast.error('Failed to submit purchase request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading packages...</div>;

  return (
    <div className="space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-4xl font-bold mb-4">VIP Packages</h2>
        <p className="text-slate-400">Upgrade your account to unlock high-reward tasks, faster withdrawals, and exclusive bonuses.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {packages.map((pkg) => (
          <motion.div 
            key={pkg.id}
            whileHover={{ y: -10 }}
            className={`glass-card relative overflow-hidden flex flex-col ${userData?.activePackageId === pkg.id ? 'border-primary shadow-lg shadow-primary/20' : ''}`}
          >
            {userData?.activePackageId === pkg.id && (
              <div className="absolute top-0 right-0 bg-primary text-white px-4 py-1 rounded-bl-xl text-xs font-bold uppercase tracking-wider">
                Active
              </div>
            )}
            
            <div className="mb-8">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-white/5 border border-white/10`}>
                <PackageIcon className="text-primary" size={28} />
              </div>
              <h3 className="text-2xl font-bold mb-2">{pkg.name}</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black">${pkg.price}</span>
                <span className="text-slate-400">/ {pkg.duration} Days</span>
              </div>
            </div>

            <ul className="space-y-4 mb-10 flex-1">
              {pkg.features.map((feature, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-300">
                  <div className="w-5 h-5 rounded-full bg-secondary/20 flex items-center justify-center text-secondary">
                    <Check size={12} strokeWidth={3} />
                  </div>
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            <button 
              onClick={() => setSelectedPackage(pkg)}
              disabled={userData?.activePackageId === pkg.id}
              className={`w-full py-4 rounded-xl font-bold transition-all ${
                userData?.activePackageId === pkg.id 
                ? 'bg-white/5 text-slate-500 cursor-not-allowed' 
                : 'btn-primary'
              }`}
            >
              {userData?.activePackageId === pkg.id ? 'Current Plan' : 'Upgrade Now'}
            </button>
          </motion.div>
        ))}
      </div>

      {/* Purchase Modal */}
      <AnimatePresence>
        {selectedPackage && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPackage(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-md relative z-10 p-8"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold">Complete Payment</h3>
                <button onClick={() => setSelectedPackage(null)} className="text-slate-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <div className="bg-white/5 rounded-2xl p-6 mb-8 border border-white/10">
                <p className="text-sm text-slate-400 mb-1 uppercase font-bold">Package</p>
                <h4 className="text-xl font-bold mb-4">{selectedPackage.name}</h4>
                <div className="flex justify-between items-center text-lg">
                  <span className="text-slate-300">Total Amount:</span>
                  <span className="text-secondary font-black">${selectedPackage.price}</span>
                </div>
              </div>

              <form onSubmit={handlePurchase} className="space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-medium text-slate-300">Select Payment Method</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      type="button"
                      onClick={() => setPaymentMethod('bKash')}
                      className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${paymentMethod === 'bKash' ? 'border-primary bg-primary/10' : 'border-white/10 bg-white/5'}`}
                    >
                      <span className="font-bold text-pink-500">bKash</span>
                      <span className="text-[10px] uppercase tracking-widest text-slate-500">Personal</span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => setPaymentMethod('Nagad')}
                      className={`p-4 rounded-xl border transition-all flex flex-col items-center gap-2 ${paymentMethod === 'Nagad' ? 'border-primary bg-primary/10' : 'border-white/10 bg-white/5'}`}
                    >
                      <span className="font-bold text-orange-500">Nagad</span>
                      <span className="text-[10px] uppercase tracking-widest text-slate-500">Personal</span>
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-2">
                  <p className="text-xs text-slate-400">Send money to this number:</p>
                  <p className="text-xl font-mono font-bold text-white tracking-wider">01700000000</p>
                  <p className="text-[10px] text-warning uppercase font-bold">Use "Send Money" option only</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Transaction ID</label>
                  <input 
                    type="text" 
                    required
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Enter TxID (e.g. 8N7X6Y5Z)"
                    className="input-field w-full uppercase"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={submitting}
                  className="btn-primary w-full py-4 flex items-center justify-center gap-2 text-lg"
                >
                  {submitting ? <Loader2 className="animate-spin" /> : 'Confirm Purchase'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
