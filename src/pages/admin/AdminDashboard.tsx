import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiRequest } from '../../services/api';
import { LoadingState, StatCard } from '../../components/common/UI';

const CHART_COLORS = ['#0A2B4C', '#1B7A3D', '#0D62A8', '#E88F14', '#0B4D26', '#5B6B7A'];

interface ReportData {
  scope: 'district' | 'sector';
  totals: {
    members: number;
    sectors: number;
    sectorAdmins: number;
    opportunities: number;
    applications: number;
    trainings: number;
    pendingEmployerRequests: number;
    pendingPartnershipRequests: number;
    pendingAdRequests: number;
    shortlistedOrAccepted: number;
  };
  educationBreakdown: Array<{ name: string; value: number }>;
  employmentBreakdown: Array<{ name: string; value: number }>;
  categoryBreakdown: Array<{ name: string; value: number }>;
  bySector: Array<{ id: string; name: string; members: number; baselineMembers: number; opportunities: number; applications: number }>;
  recentActivities: Array<{ id: string; actorName: string; action: string; details: string; createdAt: string }>;
}

export function AdminDashboard({ mode }: { mode: 'district' | 'sector' }) {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest<ReportData>('/reports/overview')
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [mode]);

  if (loading) return <LoadingState label="Loading analytics..." />;
  if (!data) {
    return (
      <div className="bg-white border border-[#DDE5E0] rounded-xl p-8 text-center">
        <p className="text-base font-bold text-[#0A2B4C]">Unable to load dashboard analytics</p>
        <p className="text-sm text-[#5B6B7A] mt-1">Ensure your account has reporting permission for this sector or district.</p>
      </div>
    );
  }

  const basePath = mode === 'district' ? '/district-admin' : '/sector-admin';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2B4C] tracking-tight">
          {mode === 'district' ? 'Musanze District — District Dashboard' : 'Sector Administration Dashboard'}
        </h1>
        <p className="text-sm text-[#5B6B7A] mt-1">
          {mode === 'district'
            ? 'Live database aggregations across all active sectors, youth members, and incoming requests.'
            : 'Scoped strictly to your assigned sectors and granted permissions.'}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Registered Youth (DB)"
          value={data.totals.members}
          note={mode === 'district' ? 'Across active sectors' : 'In assigned sectors'}
        />
        <StatCard
          label="Active Sectors"
          value={data.totals.sectors}
          note={mode === 'district' ? `${data.totals.sectorAdmins} Sector Admin(s)` : 'Assigned scope'}
        />
        <StatCard
          label="Opportunities"
          value={data.totals.opportunities}
          note={`${data.totals.applications} total applications`}
        />
        <StatCard
          label="Training Programmes"
          value={data.totals.trainings}
          note={`${data.totals.shortlistedOrAccepted} shortlisted/interview`}
        />
      </div>

      {mode === 'district' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/district-admin/requests?tab=employer"
            className="bg-white border border-[#DDE5E0] hover:border-[#0A2B4C] rounded-xl p-5 transition-colors"
          >
            <p className="text-xs font-semibold text-[#5B6B7A]">Employer Requests</p>
            <p className="text-2xl font-bold text-[#0A2B4C] tabular-nums mt-1">{data.totals.pendingEmployerRequests} Pending</p>
            <p className="text-xs text-[#0B4D26] font-medium mt-2">Review & publish opportunities →</p>
          </Link>
          <Link
            to="/district-admin/requests?tab=partnership"
            className="bg-white border border-[#DDE5E0] hover:border-[#0A2B4C] rounded-xl p-5 transition-colors"
          >
            <p className="text-xs font-semibold text-[#5B6B7A]">Partnership Requests</p>
            <p className="text-2xl font-bold text-[#0A2B4C] tabular-nums mt-1">{data.totals.pendingPartnershipRequests} Pending</p>
            <p className="text-xs text-[#0B4D26] font-medium mt-2">Approve organizations →</p>
          </Link>
          <Link
            to="/district-admin/requests?tab=advertisement"
            className="bg-white border border-[#DDE5E0] hover:border-[#0A2B4C] rounded-xl p-5 transition-colors"
          >
            <p className="text-xs font-semibold text-[#5B6B7A]">Advertisement Requests</p>
            <p className="text-2xl font-bold text-[#0A2B4C] tabular-nums mt-1">{data.totals.pendingAdRequests} Pending</p>
            <p className="text-xs text-[#0B4D26] font-medium mt-2">Schedule promotions →</p>
          </Link>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DDE5E0] rounded-xl p-6">
          <h2 className="text-sm font-bold text-[#0A2B4C] mb-4">Youth & Opportunities by Sector</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.bySector}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDE5E0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#5B6B7A' }} />
                <YAxis tick={{ fontSize: 12, fill: '#5B6B7A' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="members" name="Members" fill="#0A2B4C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="opportunities" name="Opportunities" fill="#1B7A3D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="applications" name="Applications" fill="#0D62A8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#DDE5E0] rounded-xl p-6">
          <h2 className="text-sm font-bold text-[#0A2B4C] mb-4">Members by Education Level</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.educationBreakdown.filter((e) => e.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${name} ${Math.round((percent || 0) * 100)}%`}
                >
                  {data.educationBreakdown.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#DDE5E0] rounded-xl p-6">
          <h2 className="text-sm font-bold text-[#0A2B4C] mb-4">Opportunities by Category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryBreakdown} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDE5E0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#5B6B7A' }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={115} tick={{ fontSize: 11, fill: '#5B6B7A' }} />
                <Tooltip />
                <Bar dataKey="value" name="Listings" fill="#0A2B4C" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#DDE5E0] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0A2B4C]">Recent Activities</h2>
            {mode === 'district' && (
              <Link to={`${basePath}/audit-logs`} className="text-xs font-semibold text-[#0B4D26]">
                Full audit log
              </Link>
            )}
          </div>
          <div className="divide-y divide-[#DDE5E0] max-h-64 overflow-y-auto">
            {data.recentActivities.map((act) => (
              <div key={act.id} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-xs font-semibold text-[#0A2B4C]">{act.details}</p>
                <p className="text-[11px] text-[#5B6B7A] mt-0.5 tabular-nums">
                  {act.actorName} · {act.createdAt.slice(0, 16).replace('T', ' ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
