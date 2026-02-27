import React, { useState } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  Target, 
  Calculator, 
  CreditCard, 
  Wallet, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  ShieldCheck,
  CheckSquare,
  ArrowLeft
} from 'lucide-react';

// Admin Sub-pages
import AdminDashboard from './admin/AdminDashboard';
import UserManagement from './admin/UserManagement';
import PackageManager from './admin/PackageManager';
import TaskManager from './admin/TaskManager';
import RequestManager from './admin/RequestManager';
import SettingsManager from './admin/SettingsManager';

export default function AdminPanel() {
  const { userData } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/users', icon: Users, label: 'Users' },
    { path: '/admin/packages', icon: Package, label: 'Packages' },
    { path: '/admin/tasks', icon: Target, label: 'Tasks' },
    { path: '/admin/requests', icon: CheckSquare, label: 'Requests' },
    { path: '/admin/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-white/10 transition-transform duration-300 lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6 flex items-center justify-between">
            <Link to="/admin" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-warning rounded-lg flex items-center justify-center">
                <ShieldCheck className="text-slate-900 w-5 h-5" />
              </div>
              <span className="font-bold text-xl">Admin Panel</span>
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
                  ${location.pathname === item.path ? 'bg-warning text-slate-900 font-bold' : 'text-slate-400 hover:bg-white/5 hover:text-white'}
                `}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-white/10 space-y-2">
            <Link 
              to="/dashboard"
              className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-primary hover:bg-primary/10 transition-all"
            >
              <ArrowLeft size={20} />
              <span className="font-medium">User Dashboard</span>
            </Link>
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
        <header className="h-20 bg-slate-900 border-b border-white/10 flex items-center justify-between px-6 sticky top-0 z-40">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-slate-400">
            <Menu size={24} />
          </button>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Administrator</p>
              <p className="text-sm font-bold text-white">{userData?.email}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-warning/20 border border-warning/30 flex items-center justify-center text-warning font-bold">
              A
            </div>
          </div>
        </header>

        <main className="p-6 max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<AdminDashboard />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/packages" element={<PackageManager />} />
            <Route path="/tasks" element={<TaskManager />} />
            <Route path="/requests" element={<RequestManager />} />
            <Route path="/settings" element={<SettingsManager />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
