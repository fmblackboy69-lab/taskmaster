import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { doc, updateDoc, increment, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { toast } from 'react-hot-toast';
import { motion } from 'motion/react';
import { Calculator, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';

export default function MathTasks() {
  const { userData } = useAuth();
  const [question, setQuestion] = useState({ a: 0, b: 0, op: '+', ans: 0 });
  const [userAnswer, setUserAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [reward, setReward] = useState(0.05);

  const generateQuestion = () => {
    const ops = ['+', '-', '*'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a = Math.floor(Math.random() * 20) + 1;
    let b = Math.floor(Math.random() * 20) + 1;
    let ans = 0;

    switch (op) {
      case '+': ans = a + b; break;
      case '-': 
        if (a < b) [a, b] = [b, a];
        ans = a - b; 
        break;
      case '*': ans = a * b; break;
    }

    setQuestion({ a, b, op, ans });
    setUserAnswer('');
  };

  useEffect(() => {
    generateQuestion();
    // Fetch reward from settings
    const fetchSettings = async () => {
      const snap = await getDoc(doc(db, 'settings', 'app'));
      if (snap.exists()) {
        setReward(snap.data().mathTaskReward || 0.05);
      }
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData?.isActivated) {
      toast.error('Please activate your account first');
      return;
    }

    if (parseInt(userAnswer) === question.ans) {
      setLoading(true);
      try {
        await updateDoc(doc(db, 'users', userData.uid), {
          balance: increment(reward),
          totalTasks: increment(1)
        });
        toast.success(`Correct! You earned $${reward}`);
        generateQuestion();
      } catch (error) {
        toast.error('Failed to update balance');
      } finally {
        setLoading(false);
      }
    } else {
      toast.error('Incorrect answer. Try again!');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass-card text-center p-10">
        <div className="w-20 h-20 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-primary/30">
          <Calculator className="text-primary w-10 h-10" />
        </div>
        
        <h2 className="text-3xl font-bold mb-2">Math Quiz</h2>
        <p className="text-slate-400 mb-10">Solve the problem below to earn <span className="text-secondary font-bold">${reward}</span></p>

        <div className="bg-white/5 rounded-3xl p-12 mb-10 border border-white/10 relative overflow-hidden">
          <div className="text-6xl font-black tracking-widest flex items-center justify-center gap-6">
            <span>{question.a}</span>
            <span className="text-primary">{question.op}</span>
            <span>{question.b}</span>
            <span className="text-slate-500">=</span>
            <span className="text-secondary">?</span>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-20 h-20 bg-primary/5 blur-3xl rounded-full"></div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-secondary/5 blur-3xl rounded-full"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <input 
            type="number" 
            required
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Enter your answer"
            className="input-field w-full text-center text-3xl py-6 font-bold"
          />
          
          <div className="flex gap-4">
            <button 
              type="button"
              onClick={generateQuestion}
              className="glass p-4 rounded-xl hover:bg-white/10 transition-all"
            >
              <RefreshCw size={24} />
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary flex-1 py-4 text-xl font-bold"
            >
              {loading ? 'Processing...' : 'Submit Answer'}
            </button>
          </div>
        </form>

        <div className="mt-12 grid grid-cols-2 gap-4">
          <div className="glass p-4 rounded-2xl">
            <p className="text-xs text-slate-400 uppercase font-bold mb-1">Total Earned</p>
            <p className="text-xl font-bold text-secondary">$12.45</p>
          </div>
          <div className="glass p-4 rounded-2xl">
            <p className="text-xs text-slate-400 uppercase font-bold mb-1">Today's Solved</p>
            <p className="text-xl font-bold text-primary">24</p>
          </div>
        </div>
      </div>
    </div>
  );
}
