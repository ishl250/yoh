import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import type { ApplicationRecord, CVDocument, NotificationItem, Opportunity } from '../../types';
import { StatCard, StatusLabel, navyBtnCls, outlineBtnCls, primaryBtnCls } from '../../components/common/UI';

export function MemberDashboard() {
  const { user, profileCompletion } = useAuth();
  const [cvs, setCvs] = useState<CVDocument[]>([]);
  const [apps, setApps] = useState<ApplicationRecord[]>([]);
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [trainingsCount, setTrainingsCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    Promise.all([
      apiRequest<CVDocument[]>('/cvs').catch(() => []),
      apiRequest<ApplicationRecord[]>('/applications').catch(() => []),
      apiRequest<Opportunity[]>('/opportunities').catch(() => []),
      apiRequest<any[]>('/training-registrations').catch(() => []),
      apiRequest<NotificationItem[]>('/notifications').catch(() => []),
    ]).then(([cvList, appList, oppList, trList, ntfList]) => {
      setCvs(cvList || []);
      setApps(appList || []);
      setOpps((oppList || []).slice(0, 4));
      setTrainingsCount((trList || []).length);
      setNotifications((ntfList || []).slice(0, 4));
    });
  }, []);

  const firstName = user?.fullName?.split(' ')[0] || 'Member';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2B4C] tracking-tight">
            Welcome back, {firstName}!
          </h1>
          <p className="text-sm text-[#5B6B7A] mt-1">
            Build your career, apply for opportunities and grow your skills.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/member/cv-builder" className={primaryBtnCls}>Create New CV</Link>
          <Link to="/opportunities" className={navyBtnCls}>Find Opportunities</Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Profile Completion" value={`${profileCompletion}%`} note="Complete education & skills" />
        <StatCard label="My CVs" value={cvs.length} note="Saved PDF-ready templates" />
        <StatCard label="Applications" value={apps.length} note="Active & historical submissions" />
        <StatCard label="Active Trainings" value={trainingsCount} note="Enrolled cohorts" />
      </div>

      {/* Profile progress bar */}
      <div className="bg-white border border-[#DDE5E0] rounded-xl p-5">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-[#0A2B4C]">Profile Completion Progress</span>
          <span className="tabular-nums font-bold text-[#0B4D26]">{profileCompletion}%</span>
        </div>
        <div className="w-full h-2.5 bg-[#DDE5E0] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#1B7A3D] transition-all"
            style={{ width: `${profileCompletion}%` }}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/member/profile" className={outlineBtnCls}>Update Profile</Link>
          <Link to="/member/cv-builder" className={outlineBtnCls}>Create New CV</Link>
          <Link to="/member/cover-letters" className={outlineBtnCls}>Write Cover Letter</Link>
          <Link to="/member/mentorship" className={outlineBtnCls}>Find a Mentor</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#DDE5E0] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0A2B4C]">Recommended Opportunities</h2>
            <Link to="/opportunities" className="text-xs font-semibold text-[#0B4D26] inline-flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#DDE5E0]">
            {opps.map((o) => (
              <Link
                key={o.id}
                to={`/opportunities/${o.id}`}
                className="block py-3.5 first:pt-0 last:pb-0 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#0A2B4C] group-hover:text-[#0B4D26]">{o.title}</p>
                  <StatusLabel status={o.hasApplied ? o.userApplicationStatus || 'Applied' : o.status} />
                </div>
                <p className="text-xs text-[#5B6B7A] mt-0.5 tabular-nums">
                  {o.organization} · {o.sectorName} · Deadline {o.deadline}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DDE5E0] rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#0A2B4C]">Recent Applications</h2>
              <Link to="/member/applications" className="text-xs font-semibold text-[#0B4D26]">View all</Link>
            </div>
            {apps.length === 0 ? (
              <p className="text-xs text-[#5B6B7A]">You haven't submitted any applications yet.</p>
            ) : (
              <div className="divide-y divide-[#DDE5E0]">
                {apps.slice(0, 4).map((a) => (
                  <div key={a.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1F2937] truncate">{a.opportunityTitle}</p>
                      <p className="text-xs text-[#5B6B7A] truncate">{a.organization}</p>
                    </div>
                    <StatusLabel status={a.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#DDE5E0] rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#0A2B4C]">Notifications</h2>
              <Link to="/member/notifications" className="text-xs font-semibold text-[#0B4D26]">Open inbox</Link>
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-[#5B6B7A]">No recent notifications.</p>
            ) : (
              <div className="divide-y divide-[#DDE5E0]">
                {notifications.map((n) => (
                  <div key={n.id} className="py-2.5 first:pt-0 last:pb-0">
                    <p className="text-xs font-semibold text-[#0A2B4C]">{n.title}</p>
                    <p className="text-xs text-[#5B6B7A] mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
