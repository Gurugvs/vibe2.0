import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import API from '../../services/api';
import GlassButton from '../../components/common/GlassButton';

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await API.post('/auth/forgot-password', { email });
      if (res.data.success) {
        setSubmitted(true);
        if (res.data.resetToken) {
          setResetToken(res.data.resetToken);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="liquid-glass-elevated rounded-3xl p-8 border border-white/15 shadow-2xl text-center">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-white mb-6">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Sign In</span>
          </Link>

          <h2 className="text-xl font-bold text-white mb-2">Reset Password</h2>
          <p className="text-xs text-white/50 mb-6">
            Enter your account email address and we'll generate a verification link.
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-xs font-semibold">
              {error}
            </div>
          )}

          {submitted ? (
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm text-white font-medium">
                Reset instructions generated for {email}.
              </p>
              {resetToken && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-left">
                  <span className="text-white/40 block text-[10px] uppercase font-bold mb-1">Local Testing Token:</span>
                  <code className="text-amber-400 break-all select-all">{resetToken}</code>
                </div>
              )}
              <Link
                to={resetToken ? `/reset-password?token=${resetToken}` : '/login'}
                className="inline-block px-5 py-2.5 rounded-xl bg-[#FFC900] text-black font-bold text-xs"
              >
                Proceed to Reset Password &rarr;
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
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

              <GlassButton
                type="submit"
                loading={loading}
                className="w-full py-3 bg-[#FFC900] text-[#08090B] font-bold text-sm"
              >
                Send Reset Link
              </GlassButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
