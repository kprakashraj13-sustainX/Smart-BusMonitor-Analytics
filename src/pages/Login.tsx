import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowRight, Bus, Clock3, Eye, EyeOff, Lock, Mail, MapPin,
  Ticket, User, AlertCircle, Loader2,
} from 'lucide-react';

type Mode = 'login' | 'register';

// The existing login/register form keeps its backend behavior in this split hero layout.
export default function Login() {
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, register, authError } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (authError) setError(authError);
  }, [authError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setError('');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#061a3e] text-white">
      <img
        src="/city-hero.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041638]/90 via-[#062052]/65 to-[#052a67]/45" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#041638]/55 via-transparent to-[#041638]/35" />

      <header className="relative z-10 border-b border-white/15 bg-[#041638]/35 backdrop-blur-sm">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-300 ring-1 ring-cyan-200/40">
              <Bus className="h-7 w-7" />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-tight tracking-tight">
                Smart City <span className="text-cyan-300">Connect</span>
              </p>
              <p className="text-xs font-medium text-blue-100/85">Bus Timer &amp; Booking App</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <span className="hidden text-sm font-medium text-blue-100 sm:block">
              Tamil Nadu transport
            </span>
            <button
              type="button"
              onClick={() => document.getElementById('login-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
              className="inline-flex items-center gap-2 rounded-full border border-white/60 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <User className="h-4 w-4" />
              Sign in
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid min-h-[calc(100vh-76px)] max-w-7xl items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:px-12 lg:py-12">
        <section className="max-w-2xl py-2 lg:py-8">
          <div className="mb-5 h-1.5 w-16 rounded-full bg-cyan-400 shadow-[0_0_24px_rgba(34,211,238,0.75)]" />
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
            Travel smarter every day
          </p>
          <h1 className="max-w-xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Bus Timer &amp;
            <span className="block text-cyan-300">Booking App</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-blue-50/90 sm:text-lg sm:leading-8">
            Check bus schedules, manage your journeys, and stay connected across Tamil Nadu.
          </p>

          <div className="mt-8 grid max-w-xl grid-cols-3 divide-x divide-white/30">
            <div className="flex flex-col items-center px-2 text-center sm:px-5">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/45 text-cyan-100 ring-1 ring-white/20">
                <Clock3 className="h-6 w-6" />
              </span>
              <span className="text-sm font-bold text-white">Live schedules</span>
              <span className="mt-1 text-xs text-blue-100/80">Plan your trip</span>
            </div>
            <div className="flex flex-col items-center px-2 text-center sm:px-5">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/45 text-cyan-100 ring-1 ring-white/20">
                <Ticket className="h-6 w-6" />
              </span>
              <span className="text-sm font-bold text-white">Easy booking</span>
              <span className="mt-1 text-xs text-blue-100/80">One connected hub</span>
            </div>
            <div className="flex flex-col items-center px-2 text-center sm:px-5">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/45 text-cyan-100 ring-1 ring-white/20">
                <MapPin className="h-6 w-6" />
              </span>
              <span className="text-sm font-bold text-white">38 districts</span>
              <span className="mt-1 text-xs text-blue-100/80">Across Tamil Nadu</span>
            </div>
          </div>

          <div className="mt-10 hidden items-center gap-3 text-sm font-medium text-blue-100/80 sm:flex">
            <span className="h-px w-10 bg-cyan-300/70" />
            Your next journey starts here
          </div>
        </section>

        <motion.section
          id="login-card"
          aria-labelledby="login-title"
          className="w-full max-w-[440px] justify-self-center rounded-[2rem] border border-white/70 bg-white/95 p-6 text-slate-900 shadow-[0_28px_90px_rgba(0,12,43,0.42)] backdrop-blur-xl sm:p-8 lg:justify-self-end"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-700 text-white shadow-lg shadow-blue-700/25">
              <Bus className="h-8 w-8" />
            </div>
            <p className="text-lg font-extrabold tracking-tight text-slate-950">
              Smart City <span className="text-blue-600">Connect</span>
            </p>
            <p className="text-xs font-medium text-slate-600">Bus Timer &amp; Booking App</p>
            <div className="my-4 h-1 w-14 rounded-full bg-gradient-to-r from-cyan-400 to-blue-600" />
            <h2 id="login-title" className="text-2xl font-extrabold tracking-tight text-slate-950">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {mode === 'login' ? 'Sign in to continue your journey' : 'Register to get started'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              initial={{ opacity: 0, x: mode === 'login' ? -8 : 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: mode === 'login' ? 8 : -8 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {mode === 'register' && (
                <div className="space-y-1.5">
                  <label htmlFor="login-name" className="block text-sm font-semibold text-slate-800">Full name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-900" />
                    <input
                      id="login-name"
                      type="text"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full rounded-full border border-blue-200 bg-white py-3 pl-11 pr-4 text-base font-medium text-slate-900 shadow-[0_3px_12px_rgba(23,66,130,0.10)] outline-none transition placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25"
                      autoComplete="name"
                      required
                      maxLength={80}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-sm font-semibold text-slate-800">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-900" />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full rounded-full border border-blue-200 bg-white py-3 pl-11 pr-4 text-base font-medium text-slate-900 shadow-[0_3px_12px_rgba(23,66,130,0.10)] outline-none transition placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25"
                    required
                    maxLength={254}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="block text-sm font-semibold text-slate-800">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-900" />
                  <input
                    id="login-password"
                    type={showPass ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full rounded-full border border-blue-200 bg-white py-3 pl-11 pr-12 text-base font-medium text-slate-900 shadow-[0_3px_12px_rgba(23,66,130,0.10)] outline-none transition placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25"
                    required
                    minLength={mode === 'register' ? 8 : undefined}
                    maxLength={72}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-900 transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {mode === 'register' && (
                  <p className="pl-2 text-xs text-slate-600">Use at least 8 characters.</p>
                )}
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2.5 text-sm text-red-800">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span className="font-semibold">{error}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-700 px-5 py-3 text-base font-bold text-white shadow-[0_8px_20px_rgba(0,99,224,0.30)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? 'Sign in' : 'Create account'}
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </motion.button>
            </motion.form>
          </AnimatePresence>

          <div className="my-5 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-blue-200" />
            <span className="text-xs font-semibold text-slate-500">
              {mode === 'login' ? 'NEW TO SMART CITY CONNECT?' : 'ALREADY REGISTERED?'}
            </span>
            <span className="h-px flex-1 bg-blue-200" />
          </div>

          <button
            type="button"
            onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
            className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-blue-500 px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <User className="h-4 w-4" />
            {mode === 'login' ? 'Create an account' : 'Back to sign in'}
          </button>
        </motion.section>
      </main>
    </div>
  );
}
