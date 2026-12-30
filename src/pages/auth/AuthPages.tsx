import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';
import type { Sector } from '../../types';
import { inputCls, labelCls, navyBtnCls, primaryBtnCls } from '../../components/common/UI';

export function LoginPage() {
  const { login, bootstrapAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'login' | 'forgot' | 'setup'>('login');
  const [adminStatus, setAdminStatus] = useState<{ adminClaimed: boolean; adminEmailHint: string } | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupName, setSetupName] = useState('Dr. Alice Mukarugwiza');
  const [setupEmail, setSetupEmail] = useState('admin@dyeoths.rw');
  const [setupPassword, setSetupPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    apiRequest<{ adminClaimed: boolean; adminEmailHint: string }>('/auth/status')
      .then((res) => {
        setAdminStatus(res);
        setSetupEmail(res.adminEmailHint || 'admin@dyeoths.rw');
      })
      .catch(() => {});
  }, []);

  const redirectForRole = (role: string) => {
    if (role === 'DISTRICT_SUPER_ADMIN') navigate('/district-admin');
    else if (role === 'SECTOR_ADMIN') navigate('/sector-admin');
    else navigate('/member');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.fullName}.`);
      redirectForRole(user.role);
    } catch (err: any) {
      setError(err.message || 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
      setInfo(res.message);
    } catch (err: any) {
      setError(err.message || 'Unable to process request.');
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await bootstrapAdmin({
        fullName: setupName,
        email: setupEmail,
        password: setupPassword,
      });
      showToast('District Super Admin account initialized and signed in.');
      redirectForRole(user.role);
    } catch (err: any) {
      setError(err.message || 'Could not initialize admin account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white border border-[#DDE5E0] rounded-xl p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Sign in to DYEOTHS</h1>
          <p className="text-sm text-[#5B6B7A] mt-1">
            Access your member career workspace or authorized administration panel.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F4F7F5] rounded-lg mb-6">
          <button
            type="button"
            onClick={() => { setTab('login'); setError(''); setInfo(''); }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'login' ? 'bg-white text-[#0A2B4C] shadow-sm' : 'text-[#5B6B7A]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setTab('forgot'); setError(''); setInfo(''); }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'forgot' ? 'bg-white text-[#0A2B4C] shadow-sm' : 'text-[#5B6B7A]'
            }`}
          >
            Reset Password
          </button>
          {adminStatus && !adminStatus.adminClaimed && (
            <button
              type="button"
              onClick={() => { setTab('setup'); setError(''); setInfo(''); }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                tab === 'setup' ? 'bg-white text-[#0A2B4C] shadow-sm' : 'text-[#0B4D26]'
              }`}
            >
              Admin Setup
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 px-3.5 py-2.5 text-sm text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg">
            {error}
          </div>
        )}
        {info && (
          <div className="mb-4 px-3.5 py-2.5 text-sm text-[#0A2B4C] bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg">
            {info}
          </div>
        )}

        {tab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className={labelCls} htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.rw"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={inputCls}
              />
            </div>
            <button type="submit" disabled={loading} className={`${navyBtnCls} w-full`}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}

        {tab === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label className={labelCls} htmlFor="forgot-email">Account Email</label>
              <input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.rw"
                className={inputCls}
              />
            </div>
            <button type="submit" disabled={loading} className={`${navyBtnCls} w-full`}>
              {loading ? 'Sending...' : 'Request Reset Link'}
            </button>
          </form>
        )}

        {tab === 'setup' && adminStatus && !adminStatus.adminClaimed && (
          <form onSubmit={handleBootstrap} className="space-y-4">
            <div className="p-3 bg-[#E8F5EC] border border-[#C4E4CE] rounded-lg text-xs text-[#0B4D26] flex gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <p>
                First-run setup: claim the initial District Super Admin password. This form locks permanently once submitted.
              </p>
            </div>
            <div>
              <label className={labelCls}>Administrator Name</label>
              <input
                type="text"
                required
                value={setupName}
                onChange={(e) => setSetupName(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Administrator Email</label>
              <input
                type="email"
                required
                value={setupEmail}
                onChange={(e) => setSetupEmail(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Create Admin Password (min. 8 characters)</label>
              <input
                type="password"
                required
                minLength={8}
                value={setupPassword}
                onChange={(e) => setSetupPassword(e.target.value)}
                className={inputCls}
              />
            </div>
            <button type="submit" disabled={loading} className={`${primaryBtnCls} w-full`}>
              {loading ? 'Configuring...' : 'Claim District Admin Account'}
            </button>
          </form>
        )}

        <p className="mt-6 text-xs text-[#5B6B7A] text-center">
          New youth member?{' '}
          <Link to="/register" className="font-semibold text-[#0B4D26] hover:underline">
            Create a free member account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sectors, setSectors] = useState<Sector[]>([]);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '+250 ',
    password: '',
    sectorId: '',
    educationLevel: 'TVET',
    professionalTitle: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<Sector[]>('/sectors')
      .then((list) => {
        const active = list.filter((s) => s.active);
        setSectors(active);
        if (active.length > 0) setForm((prev) => ({ ...prev, sectorId: prev.sectorId || active[0].id }));
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      showToast('Account created! Welcome to Youth Opportunities Hub.');
      navigate('/member');
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white border border-[#DDE5E0] rounded-xl p-8">
        <h1 className="text-2xl font-bold text-[#0A2B4C]">Join as a Youth Member</h1>
        <p className="text-sm text-[#5B6B7A] mt-1">
          Build your professional profile, create PDF CVs, and apply for verified Musanze District opportunities.
        </p>
        <p className="text-xs text-[#5B6B7A] mt-2">
          Public registration creates Member accounts only. Administrator accounts are assigned by the District Super Admin.
        </p>

        {error && (
          <div className="mt-4 px-3.5 py-2.5 text-sm text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className={labelCls}>Full Name</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g. Uwingabire Emmanuel"
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.rw"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Phone Number</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+250 788 000 000"
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Sector</label>
              <select
                required
                value={form.sectorId}
                onChange={(e) => setForm({ ...form, sectorId: e.target.value })}
                className={inputCls}
              >
                {sectors.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} Sector
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Education Level</label>
              <select
                value={form.educationLevel}
                onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}
                className={inputCls}
              >
                <option value="Secondary">Secondary</option>
                <option value="TVET">TVET</option>
                <option value="Diploma">Diploma</option>
                <option value="Bachelor's">Bachelor's</option>
                <option value="Master's+">Master's+</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Professional Title (optional)</label>
            <input
              type="text"
              value={form.professionalTitle}
              onChange={(e) => setForm({ ...form, professionalTitle: e.target.value })}
              placeholder="e.g. IT Support Specialist, Agronomist, Accountant"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Password (min. 8 characters)</label>
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Create a strong password"
              className={inputCls}
            />
          </div>
          <button type="submit" disabled={loading} className={`${primaryBtnCls} w-full`}>
            {loading ? 'Creating account...' : 'Create Member Account'}
          </button>
        </form>

        <p className="mt-6 text-xs text-[#5B6B7A] text-center">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#0A2B4C] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
