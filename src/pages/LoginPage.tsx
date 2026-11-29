import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  Lock,
  Mail,
  ShieldCheck,
  Zap,
  BarChart2,
  Users2,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import { useStore, demoCredentials } from '../store';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid work email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const { login } = useStore();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'rajesh@costavista.in',
      password: 'admin123',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const success = login(data.email, data.password);
      if (success) {
        toast.success('Authentication successful! Welcome to Costa Vista.');
        navigate('/');
      } else {
        toast.error('Invalid credentials. Please select a demo account below.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const selectDemoAccount = (email: string, pass: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', pass, { shouldValidate: true });
    toast.success(`Populated credentials for ${email}`);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F7F8FA]">
      {/* ======================================================== */}
      {/* 1. Left Branding Panel (Deep Navy #14213D) */}
      {/* ======================================================== */}
      <div className="w-full lg:w-1/2 bg-[#14213D] p-8 lg:p-14 text-white flex flex-col justify-between relative overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Top Header */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-bold text-lg text-white shadow-lg">
              CV
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">Costa Vista</h1>
              <p className="text-xs uppercase tracking-widest text-blue-400 font-semibold">
                Enterprise Finance DSA CRM
              </p>
            </div>
          </div>
        </div>

        {/* Center Marketing Value Props */}
        <div className="my-12 lg:my-0 relative z-10 space-y-8">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-400/20 mb-4">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Phase 1 — Core Architecture Prototype</span>
            </span>
            <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Enterprise Loan Sourcing & DSA Distribution Platform
            </h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-lg">
              Full lifecycle loan file management for financial brokerages: from initial lead capture, CIBIL profiling, and document verification to parallel lender logins and commission payouts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
            <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-4 backdrop-blur-xs">
              <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center mb-2">
                <Users2 className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white">Interactive Kanban</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                9-stage loan pipeline with drag-and-drop & mandatory rejection logging.
              </p>
            </div>

            <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-4 backdrop-blur-xs">
              <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center mb-2">
                <BarChart2 className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white">Calculated Analytics</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Real-time conversion metrics, disbursement volume, and pipeline health.
              </p>
            </div>

            <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-4 backdrop-blur-xs">
              <div className="w-8 h-8 rounded-lg bg-purple-600/20 text-purple-400 flex items-center justify-center mb-2">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white">7 Department Roles</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Super Admin, Manager, Telecaller, Ops, Accounts, Field, and Partners.
              </p>
            </div>

            <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-4 backdrop-blur-xs">
              <div className="w-8 h-8 rounded-lg bg-amber-600/20 text-amber-400 flex items-center justify-center mb-2">
                <Zap className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white">Duplicate Detection</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Mobile-matching guard preventing lead conflicts between connectors.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Notice */}
        <div className="relative z-10 text-[11px] text-slate-400 border-t border-slate-800/80 pt-4 flex items-center justify-between">
          <span>Demonstration Environment — Synthetic Data Only</span>
          <span>Security Level: Enterprise RBAC</span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. Right Login Form & Quick Access */}
      {/* ======================================================== */}
      <div className="w-full lg:w-1/2 p-6 sm:p-12 lg:p-16 flex flex-col justify-center max-w-xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Sign in to your account</h3>
            <p className="text-xs text-slate-500 mt-1">
              Access the Costa Vista Finance CRM management console.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  {...register('email')}
                  placeholder="name@costavista.in"
                  className={`w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 ${
                    errors.email ? 'border-rose-300 bg-rose-50/20' : 'border-slate-300 bg-white'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  placeholder="••••••••"
                  className={`w-full pl-9 pr-10 py-2 text-xs sm:text-sm border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 ${
                    errors.password ? 'border-rose-300 bg-rose-50/20' : 'border-slate-300 bg-white'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600 font-medium">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {isLoading ? 'Verifying Credentials...' : 'Sign In to Portal'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo Accounts Matrix */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Demo Accounts (One-Click)
              </span>
              <span className="text-[10px] text-slate-400">Click to fill</span>
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {Object.entries(demoCredentials).map(([email, info]) => (
                <div
                  key={email}
                  onClick={() => selectDemoAccount(email, info.password)}
                  className="flex items-center justify-between p-2 rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 cursor-pointer transition-all text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800">{info.name}</span>
                    <span className="text-[10px] text-slate-400 block">{email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      {info.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
