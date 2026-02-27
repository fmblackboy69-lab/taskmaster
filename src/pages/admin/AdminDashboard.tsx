import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { 
  Users, 
  Package, 
  CheckSquare, 
  Wallet, 
  TrendingUp, 
  Activity,
  ArrowUpRight,
  Clock
} from 'lucide-react';
import { motion } from 'motion/react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    pendingActivations: 0,
    pendingWithdrawals: 0,
    pendingTaskApprovals: 0,
    pendingPackagePurchases: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          usersSnap,
          activeUsersSnap,
          activationsSnap,
          withdrawalsSnap,
          submissionsSnap,
          purchasesSnap
        ] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(query(collection(db, 'users'), where('isActivated', '==', true))),
          getDocs(query(collection(db, 'activations'), where('status', '==', 'pending'))),
          getDocs(query(collection(db, 'withdrawals'), where('status', '==', 'pending'))),
          getDocs(query(collection(db, 'taskSubmissions'), where('status', '==', 'pending'))),
          getDocs(query(collection(db, 'packagePurchases'), where('status', '==', 'pending'))),
        ]);

        setStats({
          totalUsers: usersSnap.size,
          activeUsers: activeUsersSnap.size,
          pendingActivations: activationsSnap.size,
          pendingWithdrawals: withdrawalsSnap.size,
          pendingTaskApprovals: submissionsSnap.size,
          pendingPackagePurchases: purchasesSnap.size,
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Admin Overview</h2>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Clock size={16} />
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AdminStatCard 
          icon={<Users className="text-primary" />}
          label="Total Users"
          value={stats.totalUsers}
          subValue={`${stats.activeUsers} Active`}
        />
        <AdminStatCard 
          icon={<CheckSquare className="text-warning" />}
          label="Pending Activations"
          value={stats.pendingActivations}
          subValue="Action Required"
          urgent={stats.pendingActivations > 0}
        />
        <AdminStatCard 
          icon={<Wallet className="text-secondary" />}
          label="Pending Withdrawals"
          value={stats.pendingWithdrawals}
          subValue="Action Required"
          urgent={stats.pendingWithdrawals > 0}
        />
        <AdminStatCard 
          icon={<Activity className="text-indigo-400" />}
          label="Task Submissions"
          value={stats.pendingTaskApprovals}
          subValue="Pending Review"
        />
        <AdminStatCard 
          icon={<Package className="text-orange-400" />}
          label="Package Purchases"
          value={stats.pendingPackagePurchases}
          subValue="Payment Verification"
        />
        <AdminStatCard 
          icon={<TrendingUp className="text-emerald-400" />}
          label="Platform Health"
          value="Good"
          subValue="All systems normal"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="glass-card">
          <h3 className="text-xl font-bold mb-6">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <QuickAdminAction 
              label="Manage Users"
              to="/admin/users"
              color="bg-primary/10 text-primary"
            />
            <QuickAdminAction 
              label="Review Tasks"
              to="/admin/requests"
              color="bg-warning/10 text-warning"
            />
            <QuickAdminAction 
              label="Update Settings"
              to="/admin/settings"
              color="bg-secondary/10 text-secondary"
            />
            <QuickAdminAction 
              label="Create Package"
              to="/admin/packages"
              color="bg-indigo-400/10 text-indigo-400"
            />
          </div>
        </div>

        <div className="glass-card">
          <h3 className="text-xl font-bold mb-6">Recent Activity</h3>
          <div className="space-y-4">
            <ActivityItem 
              label="New User Registered"
              time="2 minutes ago"
              user="john@example.com"
            />
            <ActivityItem 
              label="Withdrawal Request"
              time="15 minutes ago"
              user="sarah@gmail.com"
            />
            <ActivityItem 
              label="Package Purchased"
              time="45 minutes ago"
              user="mike@outlook.com"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminStatCard({ icon, label, value, subValue, urgent }: { icon: React.ReactNode, label: string, value: string | number, subValue: string, urgent?: boolean }) {
  return (
    <div className={`glass-card border-l-4 ${urgent ? 'border-l-warning' : 'border-l-primary'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
          {icon}
        </div>
      </div>
      <p className="text-slate-400 text-sm font-medium">{label}</p>
      <div className="flex items-baseline gap-3">
        <h3 className="text-3xl font-bold mt-1">{value}</h3>
        <span className={`text-xs font-medium ${urgent ? 'text-warning' : 'text-slate-500'}`}>{subValue}</span>
      </div>
    </div>
  );
}

function QuickAdminAction({ label, to, color }: { label: string, to: string, color: string }) {
  return (
    <Link to={to} className={`p-4 rounded-2xl flex items-center justify-between transition-all hover:scale-[1.02] ${color}`}>
      <span className="font-bold">{label}</span>
      <ArrowUpRight size={20} />
    </Link>
  );
}

function ActivityItem({ label, time, user }: { label: string, time: string, user: string }) {
  return (
    <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
      <div>
        <p className="text-sm font-bold">{label}</p>
        <p className="text-xs text-slate-400">{user}</p>
      </div>
      <span className="text-[10px] text-slate-500 uppercase font-bold">{time}</span>
    </div>
  );
}

import { Link } from 'react-router-dom';
