import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';
import { 
  Wallet, 
  CheckCircle, 
  Users, 
  TrendingUp, 
  ArrowUpRight, 
  Gift,
  Clock,
  Star
} from 'lucide-react';
import { doc, updateDoc, increment, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'react-hot-toast';

export default function UserHome() {
  const { userData } = useAuth();
  const [dailyBonusLoading, setDailyBonusLoading] = useState(false);

  const handleDailyBonus = async () => {
    if (!userData) return;
    if (!userData.isActivated) {
      toast.error('Please activate your account first');
      return;
    }

    setDailyBonusLoading(true);
    try {
      const today = new Date().toDateString();
      const bonusRef = doc(db, 'dailyBonuses', `${userData.uid}_${today}`);
      const bonusSnap = await getDoc(bonusRef);

      if (bonusSnap.exists()) {
        toast.error('You have already claimed your daily bonus today!');
        return;
      }

      // Get settings for bonus amount
      const settingsSnap = await getDoc(doc(db, 'settings', 'app'));
      const bonusAmount = settingsSnap.exists() ? settingsSnap.data().dailyBonusAmount : 0.10;

      await setDoc(bonusRef, {
        userId: userData.uid,
        amount: bonusAmount,
        claimedAt: Date.now()
      });

      await updateDoc(doc(db, 'users', userData.uid), {
        balance: increment(bonusAmount)
      });

      toast.success(`Daily bonus of $${bonusAmount} claimed!`);
    } catch (error) {
      toast.error('Failed to claim bonus');
    } finally {
      setDailyBonusLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Wallet className="text-primary" />}
          label="Current Balance"
          value={`$${userData?.balance.toFixed(2)}`}
          trend="+12% this week"
        />
        <StatCard 
          icon={<CheckCircle className="text-secondary" />}
          label="Tasks Completed"
          value={userData?.totalTasks.toString() || '0'}
          trend="Keep going!"
        />
        <StatCard 
          icon={<Users className="text-warning" />}
          label="Total Referrals"
          value={userData?.totalReferrals.toString() || '0'}
          trend={`Earned $${userData?.referralBonus.toFixed(2)}`}
        />
        <StatCard 
          icon={<Star className="text-indigo-400" />}
          label="Account Status"
          value={userData?.isActivated ? 'Active' : 'Inactive'}
          trend={userData?.isActivated ? 'VIP Member' : 'Standard'}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Daily Bonus Card */}
        <div className="lg:col-span-1">
          <div className="glass-card h-full flex flex-col items-center justify-center text-center p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <Gift className="text-primary/20 w-20 h-20 -rotate-12" />
            </div>
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6 border border-primary/30">
              <Gift className="text-primary w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Daily Reward</h3>
            <p className="text-slate-400 mb-8">Claim your free daily bonus and boost your earnings instantly.</p>
            <button 
              onClick={handleDailyBonus}
              disabled={dailyBonusLoading}
              className="btn-primary w-full py-4 text-lg"
            >
              {dailyBonusLoading ? 'Claiming...' : 'Claim Now'}
            </button>
          </div>
        </div>

        {/* Recent Activity / Quick Actions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Quick Actions</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <QuickAction 
                icon={<Calculator className="text-primary" />}
                label="Math Quiz"
                to="/dashboard/math"
              />
              <QuickAction 
                icon={<Target className="text-secondary" />}
                label="Offers"
                to="/dashboard/offers"
              />
              <QuickAction 
                icon={<Package className="text-warning" />}
                label="Packages"
                to="/dashboard/packages"
              />
              <QuickAction 
                icon={<Users className="text-indigo-400" />}
                label="Refer"
                to="/dashboard/referrals"
              />
            </div>
          </div>

          <div className="glass-card">
            <h3 className="text-xl font-bold mb-6">Active Package</h3>
            {userData?.activePackageId ? (
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center text-secondary">
                    <Package size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold">Premium VIP</h4>
                    <p className="text-sm text-slate-400 flex items-center gap-1">
                      <Clock size={14} /> Expires in 12 days
                    </p>
                  </div>
                </div>
                <button className="text-primary font-medium hover:underline">View Details</button>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-400 mb-4">You don't have an active VIP package.</p>
                <Link to="/dashboard/packages" className="text-primary font-bold hover:underline">Upgrade Now to Earn More</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, trend }: { icon: React.ReactNode, label: string, value: string, trend: string }) {
  return (
    <div className="glass-card">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
          {icon}
        </div>
        <div className="text-xs font-medium text-secondary bg-secondary/10 px-2 py-1 rounded-lg">
          {trend}
        </div>
      </div>
      <p className="text-slate-400 text-sm font-medium">{label}</p>
      <h3 className="text-2xl font-bold mt-1">{value}</h3>
    </div>
  );
}

function QuickAction({ icon, label, to }: { icon: React.ReactNode, label: string, to: string }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10">
      <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center">
        {icon}
      </div>
      <span className="text-sm font-medium text-slate-300">{label}</span>
    </Link>
  );
}

import { Calculator, Target, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
