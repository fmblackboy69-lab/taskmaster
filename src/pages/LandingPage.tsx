import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Rocket, Shield, Zap, Users, CheckCircle, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/30">
            <Rocket className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight">TaskMaster <span className="text-primary">Pro</span></span>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="px-6 py-2 rounded-xl hover:bg-white/5 transition-all">Login</Link>
          <Link to="/register" className="btn-primary">Get Started</Link>
        </div>
      </nav>

      <main className="container mx-auto px-6 pt-20 pb-32 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-7xl font-extrabold mb-8 leading-tight"
          >
            Turn Your Spare Time Into <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Real Earnings</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto"
          >
            Complete simple tasks, solve math problems, and participate in offers to earn rewards. Join thousands of users already earning with TaskMaster Pro.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link to="/register" className="btn-primary text-lg px-10 py-4 flex items-center justify-center gap-2">
              Start Earning Now <ArrowRight size={20} />
            </Link>
            <Link to="/login" className="glass px-10 py-4 rounded-xl text-lg font-semibold hover:bg-white/10 transition-all">
              View Dashboard
            </Link>
          </motion.div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-32">
          <FeatureCard 
            icon={<Zap className="text-primary" />}
            title="Instant Tasks"
            description="Get access to hundreds of tasks that you can complete in seconds."
          />
          <FeatureCard 
            icon={<Shield className="text-secondary" />}
            title="Secure Payments"
            description="Withdraw your earnings via bKash or Nagad with 100% security."
          />
          <FeatureCard 
            icon={<Users className="text-warning" />}
            title="Referral Program"
            description="Invite your friends and earn a lifetime commission on their activities."
          />
        </div>
      </main>

      {/* Background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full -z-10"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 blur-[120px] rounded-full -z-10"></div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="glass-card flex flex-col items-center text-center">
      <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-4">{title}</h3>
      <p className="text-slate-400">{description}</p>
    </div>
  );
}
