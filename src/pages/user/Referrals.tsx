import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { UserData } from '../../types';
import { toast } from 'react-hot-toast';
import { Users, Copy, Share2, Award, TrendingUp, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function Referrals() {
  const { userData } = useAuth();
  const [referrals, setReferrals] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [referralBonus, setReferralBonus] = useState(0.50);

  useEffect(() => {
    const fetchReferrals = async () => {
      if (!userData) return;
      try {
        const q = query(
          collection(db, 'users'),
          where('referredBy', '==', userData.referralCode),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setReferrals(snap.docs.map(doc => doc.data() as UserData));
        
        const settingsSnap = await getDocs(collection(db, 'settings'));
        if (!settingsSnap.empty) {
          setReferralBonus(settingsSnap.docs[0].data().referralBonus || 0.50);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchReferrals();
  }, [userData]);

  const referralLink = `${window.location.origin}/register?ref=${userData?.referralCode}`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Referral Link Card */}
          <div className="glass-card relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Share2 size={120} />
            </div>
            
            <h3 className="text-2xl font-bold mb-2">Invite Friends & Earn</h3>
            <p className="text-slate-400 mb-8 max-w-md">Share your referral link with friends. You'll earn <span className="text-secondary font-bold">${referralBonus}</span> for every friend who joins and activates their account.</p>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Your Referral Link</label>
                <div className="flex gap-2">
                  <div className="input-field flex-1 flex items-center overflow-hidden">
                    <span className="truncate text-slate-300 text-sm">{referralLink}</span>
                  </div>
                  <button 
                    onClick={() => copyToClipboard(referralLink)}
                    className="bg-primary hover:bg-indigo-500 p-3 rounded-xl transition-all"
                  >
                    <Copy size={20} />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Referral Code</label>
                <div className="flex gap-2">
                  <div className="input-field flex-1 flex items-center">
                    <span className="font-mono font-bold text-lg tracking-widest">{userData?.referralCode}</span>
                  </div>
                  <button 
                    onClick={() => copyToClipboard(userData?.referralCode || '')}
                    className="bg-white/5 hover:bg-white/10 border border-white/10 p-3 rounded-xl transition-all"
                  >
                    <Copy size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Referral List */}
          <div className="glass-card">
            <h3 className="text-xl font-bold mb-6">Your Referrals</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-slate-500 text-xs uppercase tracking-wider border-b border-white/10">
                    <th className="pb-4 font-bold">User</th>
                    <th className="pb-4 font-bold">Joined</th>
                    <th className="pb-4 font-bold">Status</th>
                    <th className="pb-4 font-bold text-right">Bonus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {referrals.map((ref, i) => (
                    <tr key={i} className="text-sm">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                            {ref.displayName[0]}
                          </div>
                          <div>
                            <p className="font-medium">{ref.displayName}</p>
                            <p className="text-[10px] text-slate-500">{ref.email.replace(/(.{3}).+(@.+)/, "$1...$2")}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-slate-400">{new Date(ref.createdAt).toLocaleDateString()}</td>
                      <td className="py-4">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${ref.isActivated ? 'bg-secondary/10 text-secondary' : 'bg-slate-500/10 text-slate-500'}`}>
                          {ref.isActivated ? 'Activated' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-4 text-right font-bold text-secondary">
                        {ref.isActivated ? `+$${referralBonus}` : '$0.00'}
                      </td>
                    </tr>
                  ))}
                  {referrals.length === 0 && !loading && (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-slate-500">No referrals yet. Start sharing your link!</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card">
            <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center text-secondary mb-4">
              <Award size={24} />
            </div>
            <h4 className="text-lg font-bold mb-1">Referral Earnings</h4>
            <p className="text-3xl font-black text-secondary">${userData?.referralBonus.toFixed(2)}</p>
            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-sm">
              <span className="text-slate-400">Total Referrals</span>
              <span className="font-bold">{userData?.totalReferrals}</span>
            </div>
          </div>

          <div className="glass-card">
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <TrendingUp size={18} className="text-primary" />
              How it works
            </h4>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold shrink-0">1</div>
                <p className="text-xs text-slate-400">Share your unique referral link or code with your friends.</p>
              </li>
              <li className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold shrink-0">2</div>
                <p className="text-xs text-slate-400">Your friend signs up and activates their account with the fee.</p>
              </li>
              <li className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold shrink-0">3</div>
                <p className="text-xs text-slate-400">You instantly receive the referral bonus in your balance!</p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
