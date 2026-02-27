import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { AppSettings } from '../../types';
import { toast } from 'react-hot-toast';
import { Settings, Save, DollarSign, Phone, Gift, Link as LinkIcon, AlertCircle, Loader2 } from 'lucide-react';

export default function SettingsManager() {
  const [settings, setSettings] = useState<AppSettings>({
    activationFee: 2.00,
    bkashNumber: '01700000000',
    nagadNumber: '01700000000',
    referralBonus: 0.50,
    minWithdrawal: 5.00,
    dailyBonusAmount: 0.10,
    telegramLink: 'https://t.me/taskmasterpro'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const snap = await getDoc(doc(db, 'settings', 'app'));
        if (snap.exists()) {
          setSettings(snap.data() as AppSettings);
        } else {
          // Initialize default settings
          await setDoc(doc(db, 'settings', 'app'), settings);
        }
      } catch (error) {
        toast.error('Failed to fetch settings');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'app'), settings);
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading settings...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold">Platform Settings</h2>
        <button 
          form="settings-form"
          type="submit" 
          disabled={saving}
          className="btn-primary flex items-center gap-2"
        >
          {saving ? <Loader2 className="animate-spin" size={20} /> : <><Save size={20} /> Save All Changes</>}
        </button>
      </div>

      <form id="settings-form" onSubmit={handleSave} className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Payment Settings */}
          <div className="glass-card space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                <DollarSign size={20} />
              </div>
              <h3 className="text-xl font-bold">Payment & Fees</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Activation Fee ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={settings.activationFee}
                  onChange={(e) => setSettings({...settings, activationFee: parseFloat(e.target.value)})}
                  className="input-field w-full"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Min Withdrawal ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={settings.minWithdrawal}
                  onChange={(e) => setSettings({...settings, minWithdrawal: parseFloat(e.target.value)})}
                  className="input-field w-full"
                />
              </div>
            </div>
          </div>

          {/* Numbers Settings */}
          <div className="glass-card space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-secondary/20 rounded-xl flex items-center justify-center text-secondary">
                <Phone size={20} />
              </div>
              <h3 className="text-xl font-bold">Payment Numbers</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">bKash Number (Personal)</label>
                <input 
                  type="text" 
                  value={settings.bkashNumber}
                  onChange={(e) => setSettings({...settings, bkashNumber: e.target.value})}
                  className="input-field w-full"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Nagad Number (Personal)</label>
                <input 
                  type="text" 
                  value={settings.nagadNumber}
                  onChange={(e) => setSettings({...settings, nagadNumber: e.target.value})}
                  className="input-field w-full"
                />
              </div>
            </div>
          </div>

          {/* Bonus Settings */}
          <div className="glass-card space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-warning/20 rounded-xl flex items-center justify-center text-warning">
                <Gift size={20} />
              </div>
              <h3 className="text-xl font-bold">Rewards & Bonuses</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Referral Bonus ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={settings.referralBonus}
                  onChange={(e) => setSettings({...settings, referralBonus: parseFloat(e.target.value)})}
                  className="input-field w-full"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Daily Bonus Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={settings.dailyBonusAmount}
                  onChange={(e) => setSettings({...settings, dailyBonusAmount: parseFloat(e.target.value)})}
                  className="input-field w-full"
                />
              </div>
            </div>
          </div>

          {/* Social Settings */}
          <div className="glass-card space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-indigo-400/20 rounded-xl flex items-center justify-center text-indigo-400">
                <LinkIcon size={20} />
              </div>
              <h3 className="text-xl font-bold">Social & Support</h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Telegram Channel Link</label>
                <input 
                  type="url" 
                  value={settings.telegramLink}
                  onChange={(e) => setSettings({...settings, telegramLink: e.target.value})}
                  className="input-field w-full"
                  placeholder="https://t.me/..."
                />
              </div>
              <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-3">
                <AlertCircle className="text-primary mt-0.5" size={16} />
                <p className="text-[11px] text-slate-400">These settings affect all users instantly. Be careful when changing payment numbers or fee amounts.</p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
