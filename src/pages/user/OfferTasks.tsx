import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, query, where, getDocs, addDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Task, TaskSubmission } from '../../types';
import { toast } from 'react-hot-toast';
import { Target, ExternalLink, Image as ImageIcon, Send, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function OfferTasks() {
  const { userData } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [proofText, setProofText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const q = query(
          collection(db, 'tasks'), 
          where('type', '==', 'offer'),
          where('isActive', '==', true)
        );
        const snap = await getDocs(q);
        const taskList = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
        
        // Filter by package
        const filtered = taskList.filter(t => 
          t.packageId === 'free' || t.packageId === userData?.activePackageId
        );
        
        setTasks(filtered);
      } catch (error) {
        toast.error('Failed to fetch tasks');
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [userData]);

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !userData) return;

    setSubmitting(true);
    try {
      const submission: Omit<TaskSubmission, 'id'> = {
        taskId: selectedTask.id,
        userId: userData.uid,
        userEmail: userData.email,
        proofText: proofText,
        status: 'pending',
        reward: selectedTask.reward,
        submittedAt: Date.now(),
      };

      await addDoc(collection(db, 'taskSubmissions'), submission);
      toast.success('Proof submitted! Waiting for admin approval.');
      setSelectedTask(null);
      setProofText('');
    } catch (error) {
      toast.error('Failed to submit proof');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading tasks...</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Available Offers</h2>
        <div className="glass px-4 py-2 rounded-xl text-sm font-medium text-slate-400">
          {tasks.length} Tasks Available
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map((task) => (
          <motion.div 
            key={task.id}
            layoutId={task.id}
            className="glass-card flex flex-col h-full"
          >
            <div className="h-48 rounded-xl overflow-hidden mb-4 relative">
              <img 
                src={task.imageUrl || `https://picsum.photos/seed/${task.id}/400/300`} 
                alt={task.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-3 right-3 bg-secondary text-white px-3 py-1 rounded-lg text-sm font-bold shadow-lg">
                ${task.reward.toFixed(2)}
              </div>
            </div>
            
            <h3 className="text-xl font-bold mb-2">{task.title}</h3>
            <p className="text-slate-400 text-sm mb-6 line-clamp-2 flex-1">{task.description}</p>
            
            <button 
              onClick={() => setSelectedTask(task)}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2"
            >
              Complete Task <ChevronRight size={18} />
            </button>
          </motion.div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="text-center py-20 glass-card">
          <AlertCircle className="mx-auto text-slate-500 mb-4" size={48} />
          <h3 className="text-xl font-bold text-slate-300">No Tasks Available</h3>
          <p className="text-slate-500">Check back later or upgrade your package for more tasks.</p>
        </div>
      )}

      {/* Task Modal */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTask(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-2xl relative z-10 p-0 overflow-hidden"
            >
              <div className="p-8 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold">{selectedTask.title}</h3>
                    <p className="text-secondary font-bold text-lg mt-1">Reward: ${selectedTask.reward.toFixed(2)}</p>
                  </div>
                  <button onClick={() => setSelectedTask(null)} className="text-slate-400 hover:text-white">
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-4">
                  <h4 className="font-bold text-slate-300">Instructions:</h4>
                  <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-slate-300 whitespace-pre-wrap">
                    {selectedTask.description}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <a 
                    href={selectedTask.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-4 flex items-center justify-between transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center text-primary">
                        <ExternalLink size={20} />
                      </div>
                      <span className="font-medium">Visit Task Link</span>
                    </div>
                    <ChevronRight className="text-slate-500 group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>

                <form onSubmit={handleSubmitProof} className="space-y-4">
                  <h4 className="font-bold text-slate-300">Submit Proof:</h4>
                  <div className="space-y-2">
                    <label className="text-sm text-slate-400">{selectedTask.textFieldLabel || 'Enter proof details'}</label>
                    <textarea 
                      required
                      value={proofText}
                      onChange={(e) => setProofText(e.target.value)}
                      className="input-field w-full min-h-[120px] resize-none"
                      placeholder="Enter the required text proof here..."
                    />
                  </div>
                  
                  <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-3">
                    <Clock className="text-primary mt-1" size={18} />
                    <p className="text-sm text-slate-300">Admin will review your submission within 24-48 hours. Once approved, the reward will be added to your balance.</p>
                  </div>

                  <button 
                    type="submit" 
                    disabled={submitting}
                    className="btn-primary w-full py-4 flex items-center justify-center gap-2 text-lg"
                  >
                    {submitting ? 'Submitting...' : <><Send size={20} /> Submit Proof</>}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { ChevronRight, X } from 'lucide-react';
