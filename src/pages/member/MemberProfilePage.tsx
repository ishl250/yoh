import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';
import type { Sector } from '../../types';
import { inputCls, labelCls, primaryBtnCls } from '../../components/common/UI';

export function MemberProfilePage() {
  const { user, profile, refreshMe } = useAuth();
  const { showToast } = useToast();
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    sectorId: user?.sectorId || '',
    professionalTitle: profile?.professionalTitle || '',
    summary: profile?.summary || '',
    location: profile?.location || 'Musanze, Rwanda',
    educationLevel: profile?.educationLevel || 'TVET',
    employmentStatus: profile?.employmentStatus || 'Seeking Employment',
    ageGroup: profile?.ageGroup || '21-25',
    gender: profile?.gender || '',
    linkedIn: profile?.linkedIn || '',
    github: profile?.github || '',
    portfolio: profile?.portfolio || '',
    skillsText: (profile?.skills || []).map((s) => s.name).join(', '),
  });

  useEffect(() => {
    apiRequest<Sector[]>('/sectors').then(setSectors).catch(() => {});
  }, []);

  useEffect(() => {
    if (user || profile) {
      setForm({
        fullName: user?.fullName || '',
        phone: user?.phone || '',
        sectorId: user?.sectorId || '',
        professionalTitle: profile?.professionalTitle || '',
        summary: profile?.summary || '',
        location: profile?.location || 'Musanze, Rwanda',
        educationLevel: profile?.educationLevel || 'TVET',
        employmentStatus: profile?.employmentStatus || 'Seeking Employment',
        ageGroup: profile?.ageGroup || '21-25',
        gender: profile?.gender || '',
        linkedIn: profile?.linkedIn || '',
        github: profile?.github || '',
        portfolio: profile?.portfolio || '',
        skillsText: (profile?.skills || []).map((s) => s.name).join(', '),
      });
    }
  }, [user, profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skills = form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name, idx) => ({ id: `sk_${idx}_${Date.now()}`, name, level: 'Intermediate' }));

      await apiRequest('/profiles/me', {
        method: 'PUT',
        body: {
          fullName: form.fullName,
          phone: form.phone,
          sectorId: form.sectorId,
          professionalTitle: form.professionalTitle,
          summary: form.summary,
          location: form.location,
          educationLevel: form.educationLevel,
          employmentStatus: form.employmentStatus,
          ageGroup: form.ageGroup,
          gender: form.gender || undefined,
          linkedIn: form.linkedIn,
          github: form.github,
          portfolio: form.portfolio,
          skills,
        },
      });
      await refreshMe();
      showToast('Profile saved and completion updated.');
    } catch (err: any) {
      showToast(err.message || 'Unable to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A2B4C]">My Professional Profile</h1>
        <p className="text-sm text-[#5B6B7A] mt-0.5">
          Keep your education, skills, and sector accurate so employers and mentors can match with you.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#DDE5E0] rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Full Name</label>
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Professional Title</label>
            <input value={form.professionalTitle} onChange={(e) => setForm({ ...form, professionalTitle: e.target.value })} placeholder="e.g. IT Support Specialist" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Phone Number</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Sector</label>
            <select value={form.sectorId} onChange={(e) => setForm({ ...form, sectorId: e.target.value })} className={inputCls}>
              {sectors.map((s) => (
                <option key={s.id} value={s.id}>{s.name} Sector</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Education Level</label>
            <select value={form.educationLevel} onChange={(e) => setForm({ ...form, educationLevel: e.target.value as any })} className={inputCls}>
              <option value="Secondary">Secondary</option>
              <option value="TVET">TVET</option>
              <option value="Diploma">Diploma</option>
              <option value="Bachelor's">Bachelor's</option>
              <option value="Master's+">Master's+</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Employment Status</label>
            <select value={form.employmentStatus} onChange={(e) => setForm({ ...form, employmentStatus: e.target.value as any })} className={inputCls}>
              <option value="Seeking Employment">Seeking Employment</option>
              <option value="Employed">Employed</option>
              <option value="Self-Employed">Self-Employed</option>
              <option value="Intern">Intern</option>
              <option value="Student">Student</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Age Group (optional)</label>
            <select value={form.ageGroup} onChange={(e) => setForm({ ...form, ageGroup: e.target.value })} className={inputCls}>
              <option value="18-20">18-20</option>
              <option value="21-25">21-25</option>
              <option value="26-30">26-30</option>
              <option value="31-35">31-35</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Gender (optional, voluntary)</label>
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className={inputCls}>
              <option value="">Prefer not to say</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>Location</label>
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputCls} />
        </div>

        <div>
          <label className={labelCls}>Professional Summary</label>
          <textarea rows={4} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className={inputCls} />
        </div>

        <div>
          <label className={labelCls}>Skills (comma-separated)</label>
          <input value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} placeholder="Networking, React, Excel, Communication" className={inputCls} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>LinkedIn URL</label>
            <input value={form.linkedIn} onChange={(e) => setForm({ ...form, linkedIn: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>GitHub URL</label>
            <input value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Portfolio URL</label>
            <input value={form.portfolio} onChange={(e) => setForm({ ...form, portfolio: e.target.value })} className={inputCls} />
          </div>
        </div>

        <button type="submit" disabled={saving} className={primaryBtnCls}>
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
