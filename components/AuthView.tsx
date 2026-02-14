import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import { LighthouseIcon } from './LighthouseIcon';

const MotionDiv = motion.div as any;

interface AuthViewProps {
  onLogin: () => void;
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API delay
    setTimeout(() => {
      setIsLoading(false);
      onLogin();
    }, 1500);
  };

  const GoogleIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );

  return (
    <div className="h-full flex flex-col items-center justify-center px-8 bg-white relative overflow-hidden">
      
      {/* Background decoration */}
      <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-slate-50 rounded-full blur-3xl opacity-60 pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-60 pointer-events-none" />

      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-[#192f61] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-slate-200">
             <LighthouseIcon size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-[#192f61] mb-2">
            Welcome to VisionBound
          </h1>
          <p className="text-slate-500">
            {isLogin ? 'Sign in to continue your journey' : 'Create an account to join the tribe'}
          </p>
        </div>

        {/* Google Button */}
        <button 
          onClick={() => {
            setIsLoading(true);
            setTimeout(onLogin, 1500);
          }}
          className="w-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-3 transition-all mb-8 shadow-sm"
        >
          <GoogleIcon />
          <span>Continue with Google</span>
        </button>

        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-slate-400 font-medium uppercase tracking-wider text-xs">Or</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Email</label>
            <div className="relative">
              <input 
                type="email" 
                placeholder="you@company.com"
                className="w-full bg-slate-50 border border-slate-100 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-[#192f61] focus:border-transparent block w-full p-4 pl-11 placeholder:text-slate-400 outline-none transition-all"
                required
              />
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-slate-400" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Password</label>
            <div className="relative">
              <input 
                type="password" 
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-100 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-[#192f61] focus:border-transparent block w-full p-4 pl-11 placeholder:text-slate-400 outline-none transition-all"
                required
              />
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-slate-400" />
              </div>
            </div>
          </div>

          {!isLogin && (
            <div className="space-y-1 animate-in slide-in-from-top-2 fade-in">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Company Code (Optional)</label>
              <input 
                type="text" 
                placeholder="e.g. HOTEL-2026"
                className="w-full bg-slate-50 border border-slate-100 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-[#192f61] focus:border-transparent block w-full p-4 placeholder:text-slate-400 outline-none transition-all"
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
             <button type="button" className="text-sm font-semibold text-slate-500 hover:text-slate-800">
               Forgot password?
             </button>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full text-white bg-[#192f61] hover:bg-[#122247] focus:ring-4 focus:outline-none focus:ring-slate-300 font-bold rounded-xl text-sm px-5 py-4 text-center flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-[#192f61]/20"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                   <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                   <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Footer Toggle */}
        <div className="mt-8 text-center">
          <p className="text-sm text-slate-500">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="font-bold text-indigo-600 hover:text-indigo-500"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </MotionDiv>
    </div>
  );
};

export default AuthView;