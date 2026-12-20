import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GlassButton from '../../components/common/GlassButton';
import AuthBackdrop from '../../components/auth/AuthBackdrop';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    if (!agreeTerms) {
      return setError('Please accept the Terms of Service & Privacy Policy');
    }

    setLoading(true);

    try {
      await register(name, email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-4 py-12 overflow-hidden bg-[#06080D]">
      <AuthBackdrop />

      {/* ========================================================
          ANIMATED REGISTER CARD
         ======================================================== */}
      <div className="relative z-10 w-full max-w-md animate-login-card-enter">
        {/* Smooth Breathing Ambient Glow Behind Card */}
        <div className="absolute -inset-1.5 rounded-[30px] bg-gradient-to-r from-[#FFC900]/25 via-[#22D3EE]/15 to-[#A855F7]/25 blur-2xl animate-smooth-aura pointer-events-none" />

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

          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

          {/* Brand Header */}
          <div className="text-center mb-6 relative z-10">
            <Link to="/login" className="inline-flex items-center gap-2 mb-2 group">
              <span className="text-3xl font-black tracking-widest text-white group-hover:text-[#FFC900] transition-colors">
                VIBE
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFC900] shadow-glow-gold animate-pulse" />
            </Link>
            <h2 className="text-xl font-bold text-white tracking-tight">Create Your Account</h2>
            <p className="text-xs text-white/50 mt-1">One unified account for Movies, Anime, Music & Games</p>
          </div>

          {location.state?.from && (
            <div className="mb-5 p-3 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center gap-2.5 text-xs text-amber-300">
              <Sparkles className="w-4 h-4 flex-shrink-0 text-amber-400" />
              <span>Create an account to start enjoying VIBE.</span>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Rostova"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl liquid-glass text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl liquid-glass text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl liquid-glass text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl liquid-glass text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
            </div>

            <div className="py-1">
              <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-white/60">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 rounded border-white/20 bg-white/5 text-amber-400 focus:ring-0"
                />
                <span>
                  I accept the VIBE Terms of Service and Privacy Policy.
                </span>
              </label>
            </div>

            <GlassButton
              type="submit"
              loading={loading}
              className="w-full py-3 bg-[#FFC900] text-[#08090B] font-bold text-sm shadow-glow-gold hover:bg-[#ffd42a]"
            >
              Create Account
            </GlassButton>
          </form>

          <div className="mt-6 text-center text-xs text-white/60">
            Already have an account?{' '}
            <Link to="/login" state={{ from: location.state?.from }} className="text-amber-400 font-bold hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
