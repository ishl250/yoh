import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';
import type { ApplicationRecord, NotificationItem } from '../../types';
import { EmptyState, LoadingState, StatusLabel, inputCls, labelCls, navyBtnCls, outlineBtnCls, primaryBtnCls } from '../../components/common/UI';

export function MyApplicationsPage() {
  const { showToast } = useToast();
  const [apps, setApps] = useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiRequest<ApplicationRecord[]>('/applications').then(setApps).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const withdraw = async (id: string) => {
    try {
      await apiRequest(`/applications/${id}/withdraw`, { method: 'POST' });
      showToast('Application withdrawn.');
      load();
    } catch (err: any) {
      showToast(err.message || 'Unable to withdraw application.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A2B4C]">My Applications</h1>
        <p className="text-sm text-[#5B6B7A] mt-0.5">Track review progress across all submitted applications.</p>
      </div>

      {loading ? (
        <LoadingState />
      ) : apps.length === 0 ? (
        <EmptyState
          title="No applications submitted yet"
          description="Explore open opportunities across Musanze District and submit your first application."
          action={<Link to="/opportunities" className={primaryBtnCls}>Browse Opportunities</Link>}
        />
      ) : (
        <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
              <tr>
                <th className="px-5 py-3">Opportunity</th>
                <th className="px-5 py-3">Organization</th>
                <th className="px-5 py-3">CV Used</th>
                <th className="px-5 py-3">Submitted</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE5E0]">
              {apps.map((a) => (
                <tr key={a.id} className="hover:bg-[#F4F7F5]/60">
                  <td className="px-5 py-3.5 font-semibold text-[#0A2B4C]">
                    <Link to={`/opportunities/${a.opportunityId}`} className="hover:underline">
                      {a.opportunityTitle}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-[#1F2937]">{a.organization}</td>
                  <td className="px-5 py-3.5 text-[#5B6B7A] text-xs">{a.cvTitle || 'Profile'}</td>
                  <td className="px-5 py-3.5 text-[#5B6B7A] text-xs tabular-nums">{a.submittedAt.slice(0, 10)}</td>
                  <td className="px-5 py-3.5"><StatusLabel status={a.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    {!['Withdrawn', 'Rejected', 'Accepted'].includes(a.status) && (
                      <button
                        type="button"
                        onClick={() => withdraw(a.id)}
                        className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                      >
                        Withdraw
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function MemberTrainingsPage() {
  const [regs, setRegs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<any[]>('/training-registrations').then(setRegs).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">My Trainings</h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">Enrolled cohorts, schedules, and completion status.</p>
        </div>
        <Link to="/training" className={primaryBtnCls}>Browse Trainings</Link>
      </div>
      {loading ? (
        <LoadingState />
      ) : regs.length === 0 ? (
        <EmptyState
          title="No active training enrollments"
          description="Register for upcoming digital skills, entrepreneurship, or interview readiness cohorts."
          action={<Link to="/training" className={primaryBtnCls}>Explore Trainings</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {regs.map((r) => (
            <div key={r.id} className="bg-white border border-[#DDE5E0] rounded-xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#5B6B7A]">{r.format} · {r.startDate}</span>
                <StatusLabel status={r.status} />
              </div>
              <h2 className="text-base font-bold text-[#0A2B4C] mt-2">{r.trainingTitle}</h2>
              <p className="text-xs text-[#5B6B7A] mt-1">{r.provider} · {r.location}</p>
              <p className="text-xs text-[#5B6B7A] mt-1">{r.schedule}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MemberMentorshipPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<any[]>('/mentorship/requests').catch(() => []),
      apiRequest<any[]>('/mentorship/sessions').catch(() => []),
    ])
      .then(([r, s]) => {
        setRequests(r || []);
        setSessions(s || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Mentorship</h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">Track mentor requests and upcoming 1-on-1 sessions.</p>
        </div>
        <Link to="/mentorship" className={primaryBtnCls}>Find a Mentor</Link>
      </div>
      {loading ? (
        <LoadingState />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#DDE5E0] rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0A2B4C] mb-4">Mentorship Requests</h2>
            {requests.length === 0 ? (
              <p className="text-xs text-[#5B6B7A]">No mentorship requests sent yet.</p>
            ) : (
              <div className="divide-y divide-[#DDE5E0]">
                {requests.map((r) => (
                  <div key={r.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0A2B4C]">{r.mentorName}</p>
                      <StatusLabel status={r.status} />
                    </div>
                    <p className="text-xs text-[#5B6B7A] mt-1">{r.goal}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="bg-white border border-[#DDE5E0] rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0A2B4C] mb-4">Scheduled Sessions</h2>
            {sessions.length === 0 ? (
              <p className="text-xs text-[#5B6B7A]">No sessions scheduled yet.</p>
            ) : (
              <div className="divide-y divide-[#DDE5E0]">
                {sessions.map((s) => (
                  <div key={s.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-[#0A2B4C]">{s.topic}</p>
                    <p className="text-xs text-[#5B6B7A] mt-0.5 tabular-nums">{s.mentorName} · {s.date.slice(0, 16).replace('T', ' ')} · {s.mode}</p>
                    {s.notes && <p className="text-xs text-[#5B6B7A] mt-1">{s.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function NotificationsPage() {
  const { refreshMe } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);

  const load = () => {
    apiRequest<NotificationItem[]>('/notifications').then(setItems).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id: string) => {
    await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
    load();
    refreshMe();
  };

  const markAll = async () => {
    await apiRequest('/notifications/read-all', { method: 'POST' });
    load();
    refreshMe();
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Notifications</h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">Updates on your applications, trainings, and mentorship.</p>
        </div>
        {items.some((i) => !i.read) && (
          <button type="button" onClick={markAll} className={outlineBtnCls}>
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState title="You're all caught up" description="New alerts about your applications and trainings will appear here." />
      ) : (
        <div className="bg-white border border-[#DDE5E0] rounded-xl divide-y divide-[#DDE5E0]">
          {items.map((n) => (
            <div key={n.id} className={`p-5 flex items-start justify-between gap-4 ${!n.read ? 'bg-[#E8F5EC]/50' : ''}`}>
              <div>
                <p className="text-sm font-bold text-[#0A2B4C]">{n.title}</p>
                <p className="text-sm text-[#5B6B7A] mt-1">{n.message}</p>
                <p className="text-[11px] text-[#94A3B8] mt-1.5 tabular-nums">{n.createdAt.slice(0, 16).replace('T', ' ')}</p>
              </div>
              {!n.read && (
                <button type="button" onClick={() => markRead(n.id)} className="text-xs font-semibold text-[#0B4D26] shrink-0 cursor-pointer">
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AccountSettingsPage() {
  const { showToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password changed successfully.');
    } catch (err: any) {
      showToast(err.message || 'Unable to change password.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A2B4C]">Account Settings</h1>
        <p className="text-sm text-[#5B6B7A] mt-0.5">Update your password and account security settings.</p>
      </div>
      <form onSubmit={handleSubmit} className="bg-white border border-[#DDE5E0] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0A2B4C]">Change Password</h2>
        <div>
          <label className={labelCls}>Current Password</label>
          <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>New Password (min. 8 characters)</label>
          <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputCls} />
        </div>
        <button type="submit" disabled={loading} className={navyBtnCls}>
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
