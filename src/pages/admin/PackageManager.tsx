import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import { Package } from '../../types';
import { toast } from 'react-hot-toast';
import { Plus, Edit2, Trash2, Package as PackageIcon, Check, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PackageManager() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<Package | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    duration: '',
    features: '',
    isActive: true
  });

  const fetchPackages = async () => {
    try {
      const snap = await getDocs(collection(db, 'packages'));
      setPackages(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Package)));
    } catch (error) {
      toast.error('Failed to fetch packages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const pkgData = {
        name: formData.name,
        price: parseFloat(formData.price),
        duration: parseInt(formData.duration),
        features: formData.features.split('\n').filter(f => f.trim()),
        isActive: formData.isActive,
        color: 'primary',
        icon: 'package'
      };

      if (editingPkg) {
        await updateDoc(doc(db, 'packages', editingPkg.id), pkgData);
        toast.success('Package updated!');
      } else {
        await addDoc(collection(db, 'packages'), pkgData);
        toast.success('Package created!');
      }
      
      setIsModalOpen(false);
      setEditingPkg(null);
      setFormData({ name: '', price: '', duration: '', features: '', isActive: true });
      fetchPackages();
    } catch (error) {
      toast.error('Failed to save package');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this package?')) return;
    try {
      await deleteDoc(doc(db, 'packages', id));
      toast.success('Package deleted');
      fetchPackages();
    } catch (error) {
      toast.error('Failed to delete package');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Package Management</h2>
        <button 
          onClick={() => { setEditingPkg(null); setIsModalOpen(true); }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Create Package
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packages.map((pkg) => (
          <div key={pkg.id} className="glass-card flex flex-col">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                <PackageIcon className="text-primary" size={24} />
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setEditingPkg(pkg);
                    setFormData({
                      name: pkg.name,
                      price: pkg.price.toString(),
                      duration: pkg.duration.toString(),
                      features: pkg.features.join('\n'),
                      isActive: pkg.isActive
                    });
                    setIsModalOpen(true);
                  }}
                  className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all"
                >
                  <Edit2 size={16} />
                </button>
                <button onClick={() => handleDelete(pkg.id)} className="p-2 bg-danger/10 text-danger rounded-lg hover:bg-danger/20 transition-all">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <h3 className="text-xl font-bold mb-1">{pkg.name}</h3>
            <p className="text-2xl font-black text-secondary mb-4">${pkg.price} <span className="text-xs text-slate-500 font-normal">/ {pkg.duration} Days</span></p>
            
            <ul className="space-y-2 mb-6 flex-1">
              {pkg.features.map((f, i) => (
                <li key={i} className="text-xs text-slate-400 flex items-center gap-2">
                  <Check size={12} className="text-secondary" /> {f}
                </li>
              ))}
            </ul>

            <div className={`text-center py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest ${pkg.isActive ? 'bg-secondary/10 text-secondary' : 'bg-slate-500/10 text-slate-500'}`}>
              {pkg.isActive ? 'Active' : 'Inactive'}
            </div>
          </div>
        ))}
      </div>

      {/* Package Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card w-full max-w-lg p-8"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold">{editingPkg ? 'Edit Package' : 'Create New Package'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Package Name</label>
                    <input 
                      type="text" 
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="input-field w-full"
                      placeholder="e.g. Silver VIP"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Price ($)</label>
                    <input 
                      type="number" 
                      required
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      className="input-field w-full"
                      placeholder="10.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Duration (Days)</label>
                    <input 
                      type="number" 
                      required
                      value={formData.duration}
                      onChange={(e) => setFormData({...formData, duration: e.target.value})}
                      className="input-field w-full"
                      placeholder="30"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Status</label>
                    <select 
                      value={formData.isActive ? 'true' : 'false'}
                      onChange={(e) => setFormData({...formData, isActive: e.target.value === 'true'})}
                      className="input-field w-full"
                    >
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Features (One per line)</label>
                  <textarea 
                    required
                    value={formData.features}
                    onChange={(e) => setFormData({...formData, features: e.target.value})}
                    className="input-field w-full min-h-[120px] resize-none"
                    placeholder="Unlimited Math Tasks&#10;Priority Withdrawal&#10;24/7 Support"
                  />
                </div>

                <button type="submit" className="btn-primary w-full py-4 font-bold text-lg">
                  {editingPkg ? 'Update Package' : 'Create Package'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
