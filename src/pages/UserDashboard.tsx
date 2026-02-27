import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../firebase';
import { signOut } from 'firebase/auth';
import { 
  LayoutDashboard, 
  Target, 
  Package, 
  Wallet, 
  Users, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Bell,
  ChevronRight,
  ShieldCheck,
  Trophy,
  PlusCircle,
  Calculator,
  Gift
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Sub-pages
import UserHome from './user/UserHome';
import MathTasks from './user/MathTasks';
import OfferTasks from './user/OfferTasks';
import Packages from './user/Packages';
import Withdrawal from './user/Withdrawal';
import Referrals from './user/Referrals';
import Activation from './user/Activation';

export default function UserDashboard() {
  const { userData, isAdmin } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/dashboard/math', icon: Calculator, label: 'Math Tasks' },
    { path: '/dashboard/offers', icon: Target, label: 'Offer Tasks' },
    { path: '/dashboard/packages', icon: Package, label: 'VIP Packages' },
    { path: '/dashboard/withdraw', icon: Wallet, label: 'Withdrawal' },
    { path: '/dashboard/referrals', icon: Users, label: 'Referrals' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 glass border-r border-white/10 transition-transform duration-300 lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6 flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Trophy className="text-white w-5 h-5" />
              </div>
              <span className="font-bold text-xl">TaskMaster</span>
            </Link>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400">
              <X size={24} />
            </button>
          </div>

          <nav className="flex-1 px-4 space-y-2 mt-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${location.pathname === item.path ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}
                `}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
            
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-warning hover:bg-warning/10 transition-all"
              >
                <ShieldCheck size={20} />
                <span className="font-medium">Admin Panel</span>
              </Link>
            )}
          </nav>

          <div className="p-4 border-t border-white/10">
            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-danger hover:bg-danger/10 transition-all"
            >
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Header */}
        <header className="h-20 glass border-b border-white/10 flex items-center justify-between px-6 sticky top-0 z-40">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-slate-400">
            <Menu size={24} />
          </button>

          <div className="hidden md:flex items-center gap-4">
            <div className="glass px-4 py-2 rounded-xl flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-secondary animate-pulse"></div>
              <span className="text-sm font-medium text-slate-300">Live Earnings</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Balance</p>
              <p className="text-lg font-bold text-secondary">${userData?.balance.toFixed(2)}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold">
              {userData?.displayName[0]}
            </div>
          </div>
        </header>

        <main className="p-6 max-w-7xl mx-auto">
          {!userData?.isActivated && location.pathname !== '/dashboard/activation' && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 p-4 bg-warning/10 border border-warning/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-warning/20 rounded-full flex items-center justify-center text-warning">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-warning">Account Not Activated</h4>
                  <p className="text-sm text-slate-400">Activate your account to start completing tasks and withdrawing.</p>
                </div>
              </div>
              <Link to="/dashboard/activation" className="btn-warning bg-warning hover:bg-amber-500 text-white px-6 py-2 rounded-xl font-bold transition-all">
                Activate Now
              </Link>
            </motion.div>
          )}

          <Routes>
            <Route path="/" element={<UserHome />} />
            <Route path="/math" element={<MathTasks />} />
            <Route path="/offers" element={<OfferTasks />} />
            <Route path="/packages" element={<Packages />} />
            <Route path="/withdraw" element={<Withdrawal />} />
            <Route path="/referrals" element={<Referrals />} />
            <Route path="/activation" element={<Activation />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
