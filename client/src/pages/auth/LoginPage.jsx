import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  ShieldCheck,
  User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GlassButton from '../../components/common/GlassButton';
import AuthBackdrop from '../../components/auth/AuthBackdrop';

const LoginPage = () => {
  const { user, login, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/';

  // If already logged in as admin, route directly to Admin Control Panel
  useEffect(() => {
    if (user) {
      if (isAdmin) {
        navigate('/admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    }
  }, [user, isAdmin, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(email, password);
      const role = data?.user?.role;
      const isAdminRole = ['admin', 'super_admin', 'content_manager', 'moderator'].includes(role);

      // When admin logs in, open the Admin Control Panel first
      if (isAdminRole) {
        navigate('/admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-4 py-12 overflow-hidden bg-[#06080D]">
      <AuthBackdrop />

      {/* ========================================================
          ANIMATED LOGIN CARD
         ======================================================== */}
      <div className="relative z-10 w-full max-w-md animate-login-card-enter">
        {/* Smooth Breathing Ambient Glow Behind Card */}
        <div className="absolute -inset-1.5 rounded-[30px] bg-gradient-to-r from-[#FFC900]/25 via-[#22D3EE]/15 to-[#A855F7]/25 blur-2xl animate-smooth-aura pointer-events-none" />

        {/* Card */}
        <div className="liquid-glass-living bg-[#0B0E14]/75 backdrop-blur-2xl rounded-3xl p-8 border border-white/15 shadow-2xl relative overflow-hidden transition-all duration-500 ease-out hover:border-[#FFC900]/35">
          {/* Silky Smooth Glass Sheen Sweep */}
          <div
            className="absolute inset-0 pointer-events-none overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="w-2/3 h-full bg-gradient-to-r from-transparent via-white/[0.04] to-transparent"
              style={{ animation: 'glassSheenSweep 9s cubic-bezier(0.4, 0, 0.2, 1) infinite' }}
            />
          </div>

          {/* Subtle Top Highlight */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

          {/* Brand Header */}
          <div className="text-center mb-6 relative z-10">
            <Link to="/login" className="inline-flex items-center gap-2 mb-2 group">
              <span className="text-3xl font-black tracking-widest text-white group-hover:text-[#FFC900] transition-colors">
                VIBE
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFC900] shadow-glow-gold animate-pulse" />
            </Link>
            <h2 className="text-xl font-bold text-white tracking-tight">Welcome to VIBE</h2>
            <p className="text-xs text-white/50 mt-1">Sign in to access Movies, Anime, Music & Games</p>
          </div>

          {location.state?.from && (
            <div className="relative z-10 mb-5 p-3 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center gap-2.5 text-xs text-amber-300">
              <Sparkles className="w-4 h-4 flex-shrink-0 text-amber-400 animate-pulse" />
              <span>Please sign in or create an account to use the platform.</span>
            </div>
          )}

          {error && (
            <div className="relative z-10 mb-6 p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1.5">
                Email Address
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 group-focus-within:text-amber-400 transition-colors" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl liquid-glass text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:shadow-[0_0_20px_rgba(255,201,0,0.15)] transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-white/70">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs text-amber-400 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 group-focus-within:text-amber-400 transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl liquid-glass text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:shadow-[0_0_20px_rgba(255,201,0,0.15)] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between py-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-white/60 hover:text-white/80 transition-colors">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-white/20 bg-white/5 text-amber-400 focus:ring-0"
                />
                <span>Remember me</span>
              </label>
            </div>

            <GlassButton
              type="submit"
              loading={loading}
              className="w-full py-3 bg-[#FFC900] text-[#08090B] font-bold text-sm shadow-glow-gold hover:bg-[#ffd42a] hover:-translate-y-0.5 active:translate-y-0 transition-all"
            >
              Sign In to VIBE
            </GlassButton>
          </form>

          {/* Footer Link */}
          <div className="mt-6 text-center text-xs text-white/60 relative z-10">
            Don't have an account?{' '}
            <Link to="/register" state={{ from: location.state?.from }} className="text-amber-400 font-bold hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
