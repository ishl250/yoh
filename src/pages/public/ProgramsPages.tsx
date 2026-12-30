import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { IMAGES, type Mentor, type Training } from '../../types';
import {
  LoadingState,
  Modal,
  SmartImage,
  StatusLabel,
  inputCls,
  labelCls,
  primaryBtnCls,
} from '../../components/common/UI';

const TRAINING_CATS = ['All', 'Software Development', 'Entrepreneurship', 'Professional Development', 'Financial Literacy', 'Digital Skills'];

export function TrainingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [trainings, setTrainings] = useState<Training[]>([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    apiRequest<Training[]>(`/trainings${category !== 'All' ? `?category=${encodeURIComponent(category)}` : ''}`)
      .then((list) => setTrainings(list || []))
      .catch(() => setTrainings([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [category]);

  const handleRegister = async (t: Training) => {
    if (!user) {
      showToast('Sign in or create a member account to register for training.', 'info');
      navigate('/login');
      return;
    }
    setBusyId(t.id);
    try {
      await apiRequest(`/trainings/${t.id}/register`, { method: 'POST' });
      showToast(`Registered for ${t.title}.`);
      load();
    } catch (err: any) {
      showToast(err.message || 'Could not complete registration.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-[#0A2B4C] tracking-tight">Training Programmes</h1>
      <p className="text-sm text-[#5B6B7A] mt-1 mb-6">
        Practical cohorts building job-ready digital, technical, entrepreneurial, and leadership skills.
      </p>

      <div className="flex flex-wrap gap-1 p-1 bg-white border border-[#DDE5E0] rounded-lg w-fit mb-8">
        {TRAINING_CATS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
              category === cat ? 'bg-[#0A2B4C] text-white' : 'text-[#5B6B7A] hover:text-[#0A2B4C]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading trainings..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trainings.map((t) => (
            <article key={t.id} className="bg-white border border-[#DDE5E0] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#E8EEF7]">
                <SmartImage
                  src={t.imageUrl || IMAGES.training}
                  alt={t.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={t.category}
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#5B6B7A]">
                    <span>{t.category} · {t.format}</span>
                    <StatusLabel status={t.userRegistration ? 'Registered' : t.status} />
                  </div>
                  <h2 className="text-base font-bold text-[#0A2B4C] mt-2">{t.title}</h2>
                  <p className="text-xs font-medium text-[#1F2937] mt-0.5">{t.provider}</p>
                  <p className="text-xs text-[#5B6B7A] mt-2.5 leading-relaxed">{t.description}</p>
                  <div className="mt-4 space-y-1 text-xs text-[#5B6B7A] tabular-nums">
                    <p>{t.location}</p>
                    <p>{t.startDate} to {t.endDate} · {t.schedule}</p>
                    <p>{t.enrolledCount} / {t.capacity} seats filled</p>
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-[#DDE5E0]">
                  {t.userRegistration ? (
                    <span className="text-xs font-semibold text-[#0B4D26]">You are enrolled in this cohort</span>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === t.id || t.enrolledCount >= t.capacity}
                      onClick={() => handleRegister(t)}
                      className={`${primaryBtnCls} w-full text-xs py-2`}
                    >
                      {t.enrolledCount >= t.capacity ? 'Cohort Full' : busyId === t.id ? 'Registering...' : 'Register for Training'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function MentorshipPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Mentor | null>(null);
  const [goal, setGoal] = useState('');
  const [schedule, setSchedule] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest<Mentor[]>('/mentorship/mentors')
      .then((list) => setMentors(list || []))
      .catch(() => setMentors([]))
      .finally(() => setLoading(false));
  }, []);

  const openRequest = (mentor: Mentor) => {
    if (!user) {
      showToast('Please sign in to request mentorship.', 'info');
      navigate('/login');
      return;
    }
    setSelected(mentor);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    try {
      await apiRequest('/mentorship/requests', {
        method: 'POST',
        body: {
          mentorId: selected.id,
          category: selected.category,
          goal,
          preferredSchedule: schedule,
        },
      });
      showToast(`Mentorship request sent to ${selected.name}.`);
      setSelected(null);
      setGoal('');
      setSchedule('');
    } catch (err: any) {
      showToast(err.message || 'Unable to send request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-[#0A2B4C] tracking-tight">Mentorship Network</h1>
      <p className="text-sm text-[#5B6B7A] mt-1 mb-8 max-w-2xl">
        Learn directly from experienced technologists, founders, recruiters, and researchers across Musanze District and Rwanda.
      </p>

      {loading ? (
        <LoadingState label="Loading mentors..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mentors.map((m) => (
            <article key={m.id} className="bg-white border border-[#DDE5E0] rounded-xl p-6 flex flex-col sm:flex-row gap-5">
              <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-[#DDE5E0]">
                <SmartImage src={m.avatarUrl || IMAGES.mentorship} alt={m.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#5B6B7A]">{m.category} · {m.sectorName} Sector</p>
                  <h2 className="text-lg font-bold text-[#0A2B4C] mt-1">{m.name}</h2>
                  <p className="text-xs font-medium text-[#1F2937]">{m.title} · {m.organization}</p>
                  <p className="text-xs text-[#5B6B7A] mt-2 leading-relaxed">{m.bio}</p>
                  <p className="text-xs text-[#5B6B7A] mt-2">
                    Focus: <span className="text-[#1F2937]">{m.expertise.join(' · ')}</span>
                  </p>
                  <p className="text-xs text-[#5B6B7A] mt-1">Availability: {m.availability}</p>
                </div>
                <div className="mt-4">
                  <button type="button" onClick={() => openRequest(m)} className={primaryBtnCls}>
                    Request Mentorship
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Request Mentorship: ${selected.name}` : 'Request Mentorship'}
        subtitle={selected ? `${selected.title} · ${selected.category}` : undefined}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelCls}>What would you like help with?</label>
            <textarea
              required
              minLength={10}
              rows={4}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Share your career goals, upcoming interviews, or project questions."
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Preferred Day / Time</label>
            <input
              type="text"
              required
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="e.g. Thursday evenings after 18:00"
              className={inputCls}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setSelected(null)} className="px-4 py-2 text-sm text-[#5B6B7A]">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className={primaryBtnCls}>
              {submitting ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
