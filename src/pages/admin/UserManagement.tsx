import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { UserData } from '../../types';
import { toast } from 'react-hot-toast';
import { Search, Edit2, Shield, ShieldOff, Wallet, User, Mail, Calendar, Loader2 } from 'lucide-react';

export default function UserManagement() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [newBalance, setNewBalance] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        setUsers(snap.docs.map(doc => doc.data() as UserData));
      } catch (error) {
        toast.error('Failed to fetch users');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleToggleActivation = async (user: UserData) => {
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        isActivated: !user.isActivated
      });
      setUsers(users.map(u => u.uid === user.uid ? { ...u, isActivated: !u.isActivated } : u));
      toast.success(`User ${!user.isActivated ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleUpdateBalance = async () => {
    if (!editingUser) return;
    try {
      const balance = parseFloat(newBalance);
      await updateDoc(doc(db, 'users', editingUser.uid), {
        balance: balance
      });
      setUsers(users.map(u => u.uid === editingUser.uid ? { ...u, balance: balance } : u));
      toast.success('Balance updated successfully');
      setEditingUser(null);
    } catch (error) {
      toast.error('Failed to update balance');
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-3xl font-bold">User Management</h2>
        <div className="relative max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
          <input 
            type="text" 
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field w-full pl-12"
          />
        </div>
      </div>

      <div className="glass-card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-slate-500 text-xs uppercase tracking-wider border-b border-white/10">
                <th className="p-6 font-bold">User</th>
                <th className="p-6 font-bold">Balance</th>
                <th className="p-6 font-bold">Status</th>
                <th className="p-6 font-bold">Package</th>
                <th className="p-6 font-bold">Joined</th>
                <th className="p-6 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((user) => (
                <tr key={user.uid} className="text-sm hover:bg-white/5 transition-colors">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        {user.displayName[0]}
                      </div>
                      <div>
                        <p className="font-bold">{user.displayName}</p>
                        <p className="text-xs text-slate-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="font-bold text-secondary">${user.balance.toFixed(2)}</span>
                  </td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${user.isActivated ? 'bg-secondary/10 text-secondary' : 'bg-danger/10 text-danger'}`}>
                      {user.isActivated ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-6">
                    <span className="text-slate-300">{user.activePackageId || 'None'}</span>
                  </td>
                  <td className="p-6 text-slate-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => { setEditingUser(user); setNewBalance(user.balance.toString()); }}
                        className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all"
                        title="Edit Balance"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleToggleActivation(user)}
                        className={`p-2 rounded-lg transition-all ${user.isActivated ? 'bg-danger/10 text-danger hover:bg-danger/20' : 'bg-secondary/10 text-secondary hover:bg-secondary/20'}`}
                        title={user.isActivated ? 'Deactivate User' : 'Activate User'}
                      >
                        {user.isActivated ? <ShieldOff size={18} /> : <Shield size={18} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Balance Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md p-8">
            <h3 className="text-2xl font-bold mb-6">Edit User Balance</h3>
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <p className="text-xs text-slate-400 uppercase font-bold mb-1">User</p>
                <p className="font-bold">{editingUser.displayName}</p>
                <p className="text-sm text-slate-500">{editingUser.email}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">New Balance ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={newBalance}
                  onChange={(e) => setNewBalance(e.target.value)}
                  className="input-field w-full text-xl font-bold"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={() => setEditingUser(null)} className="flex-1 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 font-bold transition-all">
                  Cancel
                </button>
                <button onClick={handleUpdateBalance} className="flex-1 btn-primary py-3 font-bold">
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
