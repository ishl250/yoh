import React, { useEffect, useState } from 'react';
import { Download, Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest, downloadAuthenticatedCsv } from '../../services/api';
import { exportAnalyticsReportToPdf } from '../../services/pdf';
import { useToast } from '../../context/ToastContext';
import type { Announcement, Partner, Training, WebsiteSettings } from '../../types';
import {
  Modal,
  StatusLabel,
  inputCls,
  labelCls,
  navyBtnCls,
  outlineBtnCls,
  primaryBtnCls,
} from '../../components/common/UI';

export function AdminPartnersPage() {
  const { showToast } = useToast();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'NGO Partner', description: '', website: '' });

  const load = () => {
    apiRequest<Partner[]>('/partners').then(setPartners).catch(() => {});
  };
  useEffect(() => {
    load();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/partners', { method: 'POST', body: form });
    showToast('Partner added.');
    setOpen(false);
    setForm({ name: '', category: 'NGO Partner', description: '', website: '' });
    load();
  };

  const remove = async (id: string) => {
    await apiRequest(`/partners/${id}`, { method: 'DELETE' });
    showToast('Partner removed.');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Partners Directory</h1>
          <p className="text-sm text-[#5B6B7A]">Verified organizations supporting youth employment and skills.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className={primaryBtnCls}><Plus className="w-4 h-4" /> Add Partner</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {partners.map((p) => (
          <div key={p.id} className="bg-white border border-[#DDE5E0] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#5B6B7A]">{p.category}</p>
              <h2 className="text-base font-bold text-[#0A2B4C] mt-1">{p.name}</h2>
              <p className="text-xs text-[#5B6B7A] mt-1.5">{p.description}</p>
            </div>
            <button type="button" onClick={() => remove(p.id)} className="mt-4 text-xs font-semibold text-[#DC2626] self-start inline-flex items-center gap-1 cursor-pointer">
              <Trash2 className="w-3.5 h-3.5" /> Remove
            </button>
          </div>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Partner">
        <form onSubmit={add} className="space-y-4">
          <div><label className={labelCls}>Organization Name</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Category</label><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}><option>NGO Partner</option><option>Private Company</option><option>Training Institution</option><option>Government Institution</option><option>Development Partner</option></select></div>
          <div><label className={labelCls}>Website</label><input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Description</label><textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} /></div>
          <button type="submit" className={primaryBtnCls}>Save Partner</button>
        </form>
      </Modal>
    </div>
  );
}

export function AdminTrainingsPage() {
  const { showToast } = useToast();
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    provider: '',
    category: 'Digital Skills',
    format: 'In-Person',
    location: 'Murambi Youth Center',
    startDate: '2027-02-10',
    endDate: '2027-02-28',
    schedule: 'Tue & Thu · 09:00 – 12:00',
    capacity: 40,
    description: '',
  });

  const load = () => {
    apiRequest<Training[]>('/trainings').then(setTrainings).catch(() => {});
  };
  useEffect(() => {
    load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/trainings', { method: 'POST', body: form });
      showToast('Training programme created.');
      setOpen(false);
      load();
    } catch (err: any) {
      showToast(err.message || 'Unable to create training.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Training Management</h1>
          <p className="text-sm text-[#5B6B7A]">Create cohorts, manage capacity, and monitor youth participation.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className={primaryBtnCls}><Plus className="w-4 h-4" /> New Training</button>
      </div>
      <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
            <tr>
              <th className="px-5 py-3">Programme</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Dates</th>
              <th className="px-5 py-3">Enrollment</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE5E0]">
            {trainings.map((t) => (
              <tr key={t.id}>
                <td className="px-5 py-3.5"><p className="font-bold text-[#0A2B4C]">{t.title}</p><p className="text-xs text-[#5B6B7A]">{t.provider}</p></td>
                <td className="px-5 py-3.5 text-xs">{t.category}</td>
                <td className="px-5 py-3.5 text-xs tabular-nums">{t.startDate} – {t.endDate}</td>
                <td className="px-5 py-3.5 text-xs tabular-nums">{t.enrolledCount} / {t.capacity}</td>
                <td className="px-5 py-3.5"><StatusLabel status={t.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Create Training Programme">
        <form onSubmit={create} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={labelCls}>Title</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Provider</label><input required value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Category</label><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}><option>Digital Skills</option><option>Software Development</option><option>Entrepreneurship</option><option>Leadership</option><option>Financial Literacy</option><option>Professional Development</option></select></div>
            <div><label className={labelCls}>Format</label><select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as any })} className={inputCls}><option>In-Person</option><option>Online</option><option>Hybrid</option></select></div>
            <div><label className={labelCls}>Start Date</label><input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>End Date</label><input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Location</label><input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Capacity</label><input type="number" min={1} required value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className={inputCls} /></div>
          </div>
          <div><label className={labelCls}>Schedule</label><input required value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Description</label><textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} /></div>
          <button type="submit" className={primaryBtnCls}>Create Training</button>
        </form>
      </Modal>
    </div>
  );
}

export function AdminMentorshipPage() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState<any[]>([]);

  const load = () => {
    apiRequest<any[]>('/mentorship/requests').then(setRequests).catch(() => {});
  };
  useEffect(() => {
    load();
  }, []);

  const update = async (id: string, status: string) => {
    try {
      await apiRequest(`/mentorship/requests/${id}`, {
        method: 'PATCH',
        body: {
          status,
          scheduleDate: status === 'Approved' ? '2027-01-22T17:00:00.000Z' : undefined,
        },
      });
      showToast(`Mentorship request marked ${status}.`);
      load();
    } catch (err: any) {
      showToast(err.message || 'Unable to update request.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#0A2B4C]">Mentorship Requests</h1>
      <div className="space-y-3">
        {requests.map((r) => (
          <div key={r.id} className="bg-white border border-[#DDE5E0] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#5B6B7A]">{r.category} · Preferred: {r.preferredSchedule}</p>
              <p className="text-sm font-bold text-[#0A2B4C] mt-0.5">{r.memberName} → {r.mentorName}</p>
              <p className="text-xs text-[#374151] mt-1">{r.goal}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <StatusLabel status={r.status} />
              {r.status === 'Pending' && (
                <>
                  <button type="button" onClick={() => update(r.id, 'Approved')} className={primaryBtnCls}>Approve</button>
                  <button type="button" onClick={() => update(r.id, 'Rejected')} className={outlineBtnCls}>Reject</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminAnnouncementsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Announcement[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', summary: '', body: '', pinned: false });

  const load = () => {
    apiRequest<Announcement[]>('/announcements').then(setItems).catch(() => {});
  };
  useEffect(() => {
    load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/announcements', { method: 'POST', body: form });
    showToast('Announcement published.');
    setOpen(false);
    setForm({ title: '', summary: '', body: '', pinned: false });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#0A2B4C]">Announcements</h1>
        <button type="button" onClick={() => setOpen(true)} className={primaryBtnCls}><Plus className="w-4 h-4" /> Post Announcement</button>
      </div>
      <div className="space-y-3">
        {items.map((a) => (
          <div key={a.id} className="bg-white border border-[#DDE5E0] rounded-xl p-5">
            <p className="text-xs text-[#5B6B7A]">{a.publishedAt} · {a.authorName}</p>
            <h2 className="text-base font-bold text-[#0A2B4C] mt-1">{a.title}</h2>
            <p className="text-sm text-[#374151] mt-1">{a.summary}</p>
          </div>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Post Announcement">
        <form onSubmit={create} className="space-y-4">
          <div><label className={labelCls}>Title</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Summary</label><input required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Full Message</label><textarea required rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className={inputCls} /></div>
          <button type="submit" className={primaryBtnCls}>Publish</button>
        </form>
      </Modal>
    </div>
  );
}

export function AdminReportsPage() {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiRequest<any>('/reports/overview').then(setData).catch(() => {});
  }, []);

  const exportCsv = async () => {
    try {
      await downloadAuthenticatedCsv('/reports/export-csv', `dyeoths-members-${new Date().toISOString().slice(0, 10)}.csv`);
      showToast('CSV report exported.');
    } catch (err: any) {
      showToast(err.message || 'Export failed.', 'error');
    }
  };

  const exportPdf = () => {
    if (!data) return;
    exportAnalyticsReportToPdf(
      'Employment & Talent Analytics Report',
      data.scope === 'district' ? 'Musanze District' : 'Assigned Sector Scope',
      data.totals,
      data.bySector
    );
    showToast('PDF report exported.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Reports & Analytics Exports</h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">All exports are dynamically computed from live database records.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportCsv} className={navyBtnCls}><Download className="w-4 h-4" /> Export CSV (Excel)</button>
          <button type="button" onClick={exportPdf} className={primaryBtnCls}><Download className="w-4 h-4" /> Export PDF</button>
        </div>
      </div>

      {data && (
        <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
              <tr>
                <th className="px-5 py-3">Sector</th>
                <th className="px-5 py-3 text-right">Members (DB)</th>
                <th className="px-5 py-3 text-right">Baseline Youth</th>
                <th className="px-5 py-3 text-right">Opportunities</th>
                <th className="px-5 py-3 text-right">Applications</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE5E0]">
              {data.bySector.map((s: any) => (
                <tr key={s.id}>
                  <td className="px-5 py-3.5 font-bold text-[#0A2B4C]">{s.name}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">{s.members}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums text-[#5B6B7A]">{s.baselineMembers.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">{s.opportunities}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">{s.applications}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminCmsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState<WebsiteSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<WebsiteSettings>('/settings').then(setForm).catch(() => {});
  }, []);

  if (!form) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiRequest<WebsiteSettings>('/settings', { method: 'PUT', body: form });
      setForm(updated);
      showToast('Public website content updated.');
    } catch (err: any) {
      showToast(err.message || 'Unable to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A2B4C]">Website Management CMS</h1>
        <p className="text-sm text-[#5B6B7A] mt-0.5">Edit homepage hero copy, baseline statistics visibility, contact info, and footer text.</p>
      </div>
      <form onSubmit={save} className="bg-white border border-[#DDE5E0] rounded-xl p-6 space-y-4">
        <div>
          <label className={labelCls}>Homepage Hero Headline</label>
          <input value={form.heroHeadline} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Homepage Hero Description</label>
          <textarea rows={3} value={form.heroDescription} onChange={(e) => setForm({ ...form, heroDescription: e.target.value })} className={inputCls} />
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-[#1F2937]">
          <input
            type="checkbox"
            checked={form.showDemoBaseline}
            onChange={(e) => setForm({ ...form, showDemoBaseline: e.target.checked })}
          />
          Display demonstration district baseline figures (12,680+ youth) on homepage until full rollout
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className={labelCls}>Contact Email</label><input value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Contact Phone</label><input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className={inputCls} /></div>
        </div>
        <div><label className={labelCls}>Office Address</label><input value={form.contactAddress} onChange={(e) => setForm({ ...form, contactAddress: e.target.value })} className={inputCls} /></div>
        <div><label className={labelCls}>Footer Summary</label><textarea rows={2} value={form.footerSummary} onChange={(e) => setForm({ ...form, footerSummary: e.target.value })} className={inputCls} /></div>
        <button type="submit" disabled={saving} className={primaryBtnCls}>
          <Save className="w-4 h-4" /> {saving ? 'Publishing...' : 'Publish Changes'}
        </button>
      </form>
    </div>
  );
}

export function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  useEffect(() => {
    apiRequest<any[]>('/audit-logs').then(setLogs).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A2B4C]">Audit Logs</h1>
        <p className="text-sm text-[#5B6B7A]">Chronological trail of administrative actions across Musanze District.</p>
      </div>
      <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
            <tr>
              <th className="px-5 py-3">Timestamp</th>
              <th className="px-5 py-3">Actor</th>
              <th className="px-5 py-3">Action</th>
              <th className="px-5 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE5E0]">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-5 py-3 text-xs tabular-nums text-[#5B6B7A] whitespace-nowrap">{l.createdAt.slice(0, 19).replace('T', ' ')}</td>
                <td className="px-5 py-3 text-xs"><span className="font-semibold text-[#0A2B4C]">{l.actorName}</span> · {l.actorRole}</td>
                <td className="px-5 py-3 text-xs font-mono text-[#1F2937]">{l.action}</td>
                <td className="px-5 py-3 text-xs text-[#5B6B7A]">{l.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
