/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  Building2, 
  Shield, 
  User, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  Send,
  Lock
} from 'lucide-react';

interface LandingPageProps {
  onLoginSuccess: (user: { name: string; role: 'Administrator' | 'Marketing Team' | 'Sales Team'; email: string }) => void;
}

export default function LandingPage({ onLoginSuccess }: LandingPageProps) {
  // Login form state
  const [role, setRole] = useState<'Administrator' | 'Marketing Team' | 'Sales Team'>('Marketing Team');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStarted, setIsStarted] = useState(false);

  // Canvas ref for animated background
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Auto-fill mock credentials depending on selected role
  useEffect(() => {
    if (role === 'Administrator') {
      setEmail('admin.baluna@delca.vision');
      setPassword('admin•sys•vision');
    } else if (role === 'Marketing Team') {
      setEmail('marketing.mercer@delca.vision');
      setPassword('marketing•grow');
    } else {
      setEmail('sales.vance@delca.vision');
      setPassword('sales•pipeline');
    }
  }, [role]);

  // Canvas particle animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      glowColor: string;
    }> = [];

    const numParticles = Math.min(60, Math.floor((width * height) / 18000));

    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1,
        glowColor: Math.random() > 0.4 ? 'rgba(6, 182, 212, 0.4)' : 'rgba(59, 130, 246, 0.4)',
      });
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const radialGlow = ctx.createRadialGradient(width * 0.5, height * 0.5, 50, width * 0.5, height * 0.5, Math.max(width, height) * 0.6);
      radialGlow.addColorStop(0, '#050b18');
      radialGlow.addColorStop(1, '#02040c');
      ctx.fillStyle = radialGlow;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx = -p.vx;
        if (p.y < 0 || p.y > height) p.vy = -p.vy;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.glowColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);

          if (dist < 110) {
            const alpha = (1 - dist / 110) * 0.15;
            ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      let name = 'Jane Marie Baluna';
      if (role === 'Marketing Team') name = 'Alex Mercer';
      if (role === 'Sales Team') name = 'Robert Vance';

      onLoginSuccess({ name, role, email: email || 'janemariebaluna239@gmail.com' });
    }, 800);
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setResetEmailSent(true);
    }, 600);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-between overflow-hidden">
      {/* Background canvas */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>

      {/* Decorative Blurs */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-400/10 blur-[130px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-600/10 blur-[150px] pointer-events-none z-0" />

      {/* Header Bar */}
      <header className="relative w-full z-10 px-6 py-5 flex items-center justify-between border-b border-white/5 bg-navy-900/40 backdrop-blur-md">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-400/20">
            <Users className="w-5 h-5 text-navy-950 stroke-[2.5]" />
          </div>
          <div>
            <span className="font-display font-bold text-lg tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-cyan-400">
              DELCA <span className="text-cyan-400">VisionTech</span>
            </span>
            <div className="text-[9px] text-slate-400 tracking-widest uppercase font-mono">Executive Contact Management</div>
          </div>
        </div>

        <button 
          onClick={() => setIsStarted(!isStarted)}
          className="px-4 py-2 text-xs font-mono tracking-wider uppercase border border-cyan-400/30 text-cyan-400 rounded-lg hover:bg-cyan-400/10 transition-all duration-300 shadow-md shadow-cyan-400/5 hover:border-cyan-400"
        >
          {isStarted ? "Back to Overview" : "System Access Portal"}
        </button>
      </header>

      {/* Main Content Area */}
      <main className="relative w-full z-10 max-w-7xl mx-auto px-6 py-12 flex-grow flex flex-col justify-center items-center">
        {!isStarted ? (
          /* Landing/Hero Section */
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-400 text-xs font-mono font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Centralized Executive Directory Online</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
                DELCA <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">VisionTech</span>
              </h1>
              <p className="text-xl font-display font-medium text-slate-200">
                Executive Contact Management System
              </p>
              
              <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
                Centralized database of real, verified executive contacts for DELCA VisionTech. Search, filter, and organize decision-maker contacts, run profile-based event alignment matching, track VIP invitation pipelines, and maintain up-to-date interaction histories.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-5">
                <button
                  onClick={() => setIsStarted(true)}
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-navy-950 font-display font-semibold rounded-xl shadow-lg shadow-cyan-400/20 hover:shadow-cyan-400/40 transition-all duration-300 flex items-center justify-center space-x-2.5 group"
                >
                  <span>Launch CRM Portal</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-white/5 flex flex-wrap items-center justify-center lg:justify-start gap-8 text-slate-400 text-xs font-mono uppercase tracking-widest">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>Verified Executive Contacts</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>Rule-Based Event Matcher</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>VIP Invitation Tracker</span>
                </div>
              </div>
            </div>

            {/* Right Graphic Badge */}
            <div className="lg:col-span-5 flex justify-center items-center">
              <div className="relative w-full max-w-[380px] h-[380px] flex items-center justify-center">
                <div className="absolute w-[340px] h-[340px] rounded-full border border-white/5" />
                <div className="absolute w-[260px] h-[260px] rounded-full border border-cyan-400/10 border-dashed" />

                <div className="absolute w-48 h-48 rounded-2xl glass-panel flex flex-col items-center justify-center p-6 shadow-2xl border-white/10">
                  <div className="p-4 rounded-full bg-cyan-500/20 mb-3 border border-cyan-400/30">
                    <ShieldCheck className="w-8 h-8 text-cyan-400" />
                  </div>
                  <div className="text-center">
                    <span className="font-mono text-[10px] uppercase text-cyan-400 tracking-widest">DELCA CRM</span>
                    <div className="font-display font-bold text-white text-sm mt-0.5">Verified Contacts</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Secure System Access Portal */
          <div className="w-full max-w-md my-6">
            <div id="login-card" className="glass-panel p-8 rounded-2xl shadow-2xl relative border-white/10">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
              
              <div className="text-center mb-6">
                <span className="font-mono text-[9px] uppercase tracking-widest text-cyan-400">Secure Access Point</span>
                <h2 className="font-display text-2xl font-bold text-white mt-1">DELCA VisionTech</h2>
                <p className="text-xs text-slate-400 mt-1">Executive Contact Management System</p>
              </div>

              {/* Role Select Matrix */}
              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-xl bg-navy-950/80 border border-white/5 mb-6">
                {(['Administrator', 'Marketing Team', 'Sales Team'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRole(r);
                      setResetEmailSent(false);
                      setIsForgotPassword(false);
                    }}
                    className={`py-2 text-[10px] font-mono tracking-wider font-semibold rounded-lg transition-all duration-300 ${
                      role === r 
                        ? 'bg-cyan-400 text-navy-950 shadow-md shadow-cyan-400/10' 
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {r === 'Administrator' ? 'Admin' : r.split(' ')[0]}
                  </button>
                ))}
              </div>

              {!isForgotPassword ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">Enterprise Mail</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="username@delca.vision"
                        className="w-full bg-navy-950/80 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300 outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Security Password</label>
                      <button
                        type="button"
                        onClick={() => setIsForgotPassword(true)}
                        className="text-[10px] text-cyan-400 hover:underline font-mono"
                      >
                        Reset Key?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full bg-navy-950/80 border border-white/10 rounded-xl py-3 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/30 transition-all duration-300 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500 hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-navy-950 font-display font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-cyan-400/20 transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    {isSubmitting ? (
                      <div className="w-4 h-4 border-2 border-navy-950 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Authenticate & Access CRM</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Enter your enterprise email address to reset access credentials.
                  </p>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="username@delca.vision"
                    className="w-full bg-navy-950/80 border border-white/10 rounded-xl py-3 px-4 text-sm text-white outline-none focus:border-cyan-400"
                  />
                  {resetEmailSent && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                      Reset link dispatched to {email}.
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2">
                    <button
                      type="button"
                      onClick={() => setIsForgotPassword(false)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Back to Sign In
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs rounded-xl"
                    >
                      Send Link
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
