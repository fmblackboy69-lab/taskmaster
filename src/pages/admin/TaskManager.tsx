import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import { Task, Package } from '../../types';
import { toast } from 'react-hot-toast';
import { Plus, Edit2, Trash2, Target, Calculator, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    reward: '',
    packageId: 'free',
    type: 'offer' as 'math' | 'offer',
    link: '',
    imageUrl: '',
    textFieldLabel: '',
    isActive: true
  });

  const fetchData = async () => {
    try {
      const [taskSnap, pkgSnap] = await Promise.all([
        getDocs(collection(db, 'tasks')),
        getDocs(collection(db, 'packages'))
      ]);
      setTasks(taskSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
      setPackages(pkgSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Package)));
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const taskData = {
        ...formData,
        reward: parseFloat(formData.reward),
      };

      if (editingTask) {
        await updateDoc(doc(db, 'tasks', editingTask.id), taskData);
        toast.success('Task updated!');
      } else {
        await addDoc(collection(db, 'tasks'), taskData);
        toast.success('Task created!');
      }
      
      setIsModalOpen(false);
      setEditingTask(null);
      setFormData({
        title: '', description: '', reward: '', packageId: 'free',
        type: 'offer', link: '', imageUrl: '', textFieldLabel: '', isActive: true
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to save task');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await deleteDoc(doc(db, 'tasks', id));
      toast.success('Task deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Task Management</h2>
        <button 
          onClick={() => { setEditingTask(null); setIsModalOpen(true); }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Create Offer Task
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map((task) => (
          <div key={task.id} className="glass-card flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                {task.type === 'math' ? <Calculator className="text-primary" size={20} /> : <Target className="text-secondary" size={20} />}
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setEditingTask(task);
                    setFormData({
                      title: task.title,
                      description: task.description,
                      reward: task.reward.toString(),
                      packageId: task.packageId,
                      type: task.type,
                      link: task.link || '',
                      imageUrl: task.imageUrl || '',
                      textFieldLabel: task.textFieldLabel || '',
                      isActive: task.isActive
                    });
                    setIsModalOpen(true);
                  }}
                  className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all"
                >
                  <Edit2 size={16} />
                </button>
                <button onClick={() => handleDelete(task.id)} className="p-2 bg-danger/10 text-danger rounded-lg hover:bg-danger/20 transition-all">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <h3 className="text-lg font-bold mb-1">{task.title}</h3>
            <p className="text-xs text-slate-400 mb-4 line-clamp-2">{task.description}</p>
            
            <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
              <span className="text-lg font-bold text-secondary">${task.reward.toFixed(2)}</span>
              <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${task.packageId === 'free' ? 'bg-slate-500/10 text-slate-500' : 'bg-primary/10 text-primary'}`}>
                {task.packageId === 'free' ? 'Free' : packages.find(p => p.id === task.packageId)?.name || 'VIP'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Task Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-bold">{editingTask ? 'Edit Task' : 'Create New Offer Task'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white"><X size={24} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Task Title</label>
                    <input 
                      type="text" 
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      className="input-field w-full"
                      placeholder="e.g. Subscribe to YouTube"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Reward ($)</label>
                    <input 
                      type="number" 
                      required
                      step="0.01"
                      value={formData.reward}
                      onChange={(e) => setFormData({...formData, reward: e.target.value})}
                      className="input-field w-full"
                      placeholder="0.50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Assign to Package</label>
                    <select 
                      value={formData.packageId}
                      onChange={(e) => setFormData({...formData, packageId: e.target.value})}
                      className="input-field w-full"
                    >
                      <option value="free">Free Users</option>
                      {packages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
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
                  <label className="text-sm font-medium text-slate-300">Task Link</label>
                  <input 
                    type="url" 
                    required
                    value={formData.link}
                    onChange={(e) => setFormData({...formData, link: e.target.value})}
                    className="input-field w-full"
                    placeholder="https://youtube.com/..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Image URL (Optional)</label>
                  <input 
                    type="url" 
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                    className="input-field w-full"
                    placeholder="https://..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Text Proof Label</label>
                  <input 
                    type="text" 
                    required
                    value={formData.textFieldLabel}
                    onChange={(e) => setFormData({...formData, textFieldLabel: e.target.value})}
                    className="input-field w-full"
                    placeholder="e.g. Your YouTube Username"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Description / Instructions</label>
                  <textarea 
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="input-field w-full min-h-[100px] resize-none"
                    placeholder="Step 1: Click the link...&#10;Step 2: Subscribe...&#10;Step 3: Submit your username."
                  />
                </div>

                <button type="submit" className="btn-primary w-full py-4 font-bold text-lg">
                  {editingTask ? 'Update Task' : 'Create Task'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
