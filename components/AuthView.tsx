
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Loader2, ArrowRight, ShieldAlert, Key, AlertCircle } from 'lucide-react';
import { LighthouseIcon } from './LighthouseIcon';
import { useAuth } from '../contexts/AuthContext';

const MotionDiv = motion.div as any;

const AuthView: React.FC = () => {
  const { loginWithEmail, signUpWithEmail, loginWithGoogle, isLoading, error: authError } = useAuth();
  
  // Portal State
  const [isAdminPortal, setIsAdminPortal] = useState(false);
  const [adminId, setAdminId] = useState('');
  const [adminKey, setAdminKey] = useState('');

  // Standard Login State
  const [isLogin, setIsLogin] = useState(true);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [consentedToData, setConsentedToData] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('portal') === 'sys_admin_secure') {
      setIsAdminPortal(true);
    }
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginWithEmail(adminId, adminKey);
    } catch (err) {
      // Error is handled by context and displayed in UI
    }
  };

  const handleStandardLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!isLogin && (!agreedToTerms || !consentedToData)) {
      return;
    }

    const formData = new FormData(e.currentTarget);
    const email = (formData.get('email') as string || '').trim();
    const password = (formData.get('password') as string || '').trim();

    try {
      if (isLogin) {
        await loginWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password);
      }
    } catch (err) {
      // Error is handled by context
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (err) {
      // Error is handled by context
    }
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

  // --- HIDDEN ADMIN PORTAL ---
  if (isAdminPortal) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-8 bg-slate-900 text-slate-200 font-sans">
        <MotionDiv
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-red-900/20 border border-red-900/50 rounded-2xl flex items-center justify-center mx-auto mb-6">
               <ShieldAlert size={32} className="text-red-500" />
            </div>
            <h1 className="text-xl font-bold text-white uppercase tracking-widest mb-2">
              Platform Administration
            </h1>
            <p className="text-slate-500 text-xs font-mono">
              Secure System Access Only
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Admin ID</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-xl focus:ring-2 focus:ring-red-900 focus:border-red-900 block p-4 pl-11 outline-none transition-all font-mono tracking-wider"
                  autoFocus
                  placeholder="SYS-ID"
                />
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <ShieldAlert className="h-4 w-4 text-slate-500" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Secure Key</label>
              <div className="relative">
                <input 
                  type="password" 
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-sm rounded-xl focus:ring-2 focus:ring-red-900 focus:border-red-900 block p-4 pl-11 outline-none transition-all font-mono"
                  placeholder="••••••••"
                />
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Key className="h-4 w-4 text-slate-500" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full text-white bg-red-900 hover:bg-red-800 font-bold rounded-xl text-sm px-5 py-4 text-center flex items-center justify-center gap-2 transition-all mt-8 shadow-lg shadow-red-900/20 border border-red-800"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                   <span>Authenticate</span>
                   <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
          
          <div className="mt-12 text-center opacity-30 hover:opacity-100 transition-opacity">
             <a href="/" className="text-xs text-slate-500 hover:text-white flex items-center justify-center gap-2">
                <ArrowRight size={12} className="rotate-180" /> Return to Public Portal
             </a>
          </div>
        </MotionDiv>
      </div>
    );
  }

  // --- STANDARD PUBLIC VIEW ---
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
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-3 transition-all mb-8 shadow-sm disabled:opacity-50"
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

        {/* Error Message */}
        {authError && (
          <MotionDiv 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-600"
          >
            <AlertCircle className="shrink-0 mt-0.5" size={18} />
            <p className="text-sm font-medium">{authError}</p>
          </MotionDiv>
        )}

        {/* Form */}
        <form onSubmit={handleStandardLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Email</label>
            <div className="relative">
              <input 
                name="email"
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
                name="password"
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
            <div className="space-y-4 animate-in slide-in-from-top-2 fade-in">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Company Code (Optional)</label>
                <input 
                  type="text" 
                  placeholder="e.g. HOTEL-2026"
                  className="w-full bg-slate-50 border border-slate-100 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-[#192f61] focus:border-transparent block w-full p-4 placeholder:text-slate-400 outline-none transition-all"
                />
              </div>

              <div className="space-y-3 pt-2">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative flex items-center mt-0.5">
                    <input 
                      type="checkbox" 
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-slate-300 checked:bg-[#192f61] checked:border-transparent transition-all"
                      required
                    />
                    <svg className="absolute h-3 w-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none left-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <span className="text-xs text-slate-600 leading-tight">
                    I agree to the <button type="button" className="text-[#192f61] font-bold hover:underline">Terms of Service</button> and <button type="button" className="text-[#192f61] font-bold hover:underline">Privacy Policy</button>.
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative flex items-center mt-0.5">
                    <input 
                      type="checkbox" 
                      checked={consentedToData}
                      onChange={(e) => setConsentedToData(e.target.checked)}
                      className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-slate-300 checked:bg-[#192f61] checked:border-transparent transition-all"
                      required
                    />
                    <svg className="absolute h-3 w-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none left-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <span className="text-xs text-slate-600 leading-tight">
                    I consent to the processing of my personal data to provide the core functions of this application.
                  </span>
                </label>
              </div>
            </div>
          )}

          {isLogin && (
            <div className="flex items-center justify-between pt-1">
               <button type="button" className="text-sm font-semibold text-slate-500 hover:text-slate-800">
                 Forgot password?
               </button>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading || (!isLogin && (!agreedToTerms || !consentedToData))}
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
