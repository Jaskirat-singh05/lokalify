import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Phone, ArrowLeft, Shield } from 'lucide-react';
import { authAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../../components/common/Loading';

const LoginPage = () => {
  const [step, setStep] = useState('phone'); // phone | otp | name
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [isNewUser, setIsNewUser] = useState(false);
  const inputRefs = useRef([]);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const cleaned = phone.trim();
    if (!cleaned) return toast.error('Enter a phone number');

    setLoading(true);
    try {
      const { data } = await authAPI.sendOtp(cleaned);
      toast.success('OTP sent!');
      setStep('otp');
      setCountdown(60);
      // Dev mode: auto-fill OTP
      if (data.otp) {
        setOtp(data.otp.split(''));
        toast('Dev mode: OTP auto-filled', { icon: '🛠️' });
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpStr = otp.join('');
    if (otpStr.length < 6) return toast.error('Enter complete OTP');

    setLoading(true);
    try {
      const { data } = await authAPI.verifyOtp(phone, otpStr, name || undefined);
      if (data.isNewUser && !name) {
        setIsNewUser(true);
        setStep('name');
        setLoading(false);
        return;
      }
      login(data.token, data.user);
      toast.success(data.message);
      navigate(data.user.role === 'admin' ? '/admin' : data.user.role === 'provider' ? '/provider/dashboard' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleSetName = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Enter your name');
    const otpStr = otp.join('');
    setLoading(true);
    try {
      const { data } = await authAPI.verifyOtp(phone, otpStr, name);
      login(data.token, data.user);
      toast.success('Welcome to Lokalify!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">L</div>
            <span className="font-bold text-2xl text-surface-900">Lokalify</span>
          </Link>
          <p className="text-surface-800/60 text-sm">Find trusted service providers near you</p>
        </div>

        <div className="card p-6 animate-slide-up">
          {/* Step: Phone */}
          {step === 'phone' && (
            <>
              <h2 className="text-xl font-bold text-surface-900 mb-1">Sign In</h2>
              <p className="text-sm text-surface-800/60 mb-6">We'll send you a verification code</p>
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-surface-900 mb-2">Phone Number</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-800/40" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="input-field pl-9"
                      autoFocus
                    />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
                  {loading ? <LoadingSpinner size="sm" /> : 'Send OTP'}
                </button>
              </form>
              <p className="text-xs text-center text-surface-800/40 mt-4">
                By signing in, you agree to our Terms & Privacy Policy
              </p>
            </>
          )}

          {/* Step: OTP */}
          {step === 'otp' && (
            <>
              <button onClick={() => setStep('phone')} className="flex items-center gap-1 text-sm text-surface-800/60 hover:text-surface-900 mb-4 transition-colors">
                <ArrowLeft size={14} /> Back
              </button>
              <h2 className="text-xl font-bold text-surface-900 mb-1">Enter OTP</h2>
              <p className="text-sm text-surface-800/60 mb-6">Sent to <strong>{phone}</strong></p>
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div className="flex gap-2 justify-center">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => inputRefs.current[i] = el}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      className="w-11 h-12 text-center text-lg font-bold border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                    />
                  ))}
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
                  {loading ? <LoadingSpinner size="sm" /> : 'Verify OTP'}
                </button>
                <div className="text-center">
                  {countdown > 0 ? (
                    <p className="text-sm text-surface-800/50">Resend in {countdown}s</p>
                  ) : (
                    <button type="button" onClick={handleSendOtp} className="text-sm text-brand-500 hover:text-brand-600 font-medium">
                      Resend OTP
                    </button>
                  )}
                </div>
              </form>
            </>
          )}

          {/* Step: Name (new user) */}
          {step === 'name' && (
            <>
              <h2 className="text-xl font-bold text-surface-900 mb-1">What's your name?</h2>
              <p className="text-sm text-surface-800/60 mb-6">Complete your profile to get started</p>
              <form onSubmit={handleSetName} className="space-y-4">
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your full name"
                  className="input-field"
                  autoFocus
                />
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
                  {loading ? <LoadingSpinner size="sm" /> : 'Get Started →'}
                </button>
              </form>
            </>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-6 text-xs text-surface-800/40">
          <Shield size={12} />
          <span>Secured with OTP verification</span>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
