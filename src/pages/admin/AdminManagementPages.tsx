import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { ApplicationRecord, Opportunity, PermissionKey, SafeUser, Sector } from '../../types';
import {
  LoadingState,
  Modal,
  StatusLabel,
  inputCls,
  labelCls,
  navyBtnCls,
  outlineBtnCls,
  primaryBtnCls,
} from '../../components/common/UI';

// ============================================================
// SECTORS MANAGEMENT
// ============================================================

export function SectorsPage() {
  const { showToast } = useToast();
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    code: 'MSZ-',
    coordinatorName: '',
    email: '',
    phone: '+250 ',
    baselineYouthCount: 0,
  });

  const load = () => {
    apiRequest<Sector[]>('/sectors').then(setSectors).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const createSector = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/sectors', { method: 'POST', body: form });
      showToast(`Sector ${form.name} created.`);
      setOpen(false);
      setForm({ name: '', code: 'MSZ-', coordinatorName: '', email: '', phone: '+250 ', baselineYouthCount: 0 });
      load();
    } catch (err: any) {
      showToast(err.message || 'Unable to create sector.', 'error');
    }
  };

  const toggleActive = async (sec: Sector) => {
    await apiRequest(`/sectors/${sec.id}`, { method: 'PUT', body: { active: !sec.active } });
    showToast(`${sec.name} Sector ${sec.active ? 'deactivated' : 'activated'}.`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Sector Management</h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">Create, edit, activate, and monitor sectors across Musanze District.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className={primaryBtnCls}>
          <Plus className="w-4 h-4" /> Create Sector
        </button>
      </div>

      <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
            <tr>
              <th className="px-5 py-3">Sector</th>
              <th className="px-5 py-3">Code</th>
              <th className="px-5 py-3">Coordinator</th>
              <th className="px-5 py-3">Members (DB)</th>
              <th className="px-5 py-3">Opportunities</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE5E0]">
            {sectors.map((s) => (
              <tr key={s.id}>
                <td className="px-5 py-3.5 font-bold text-[#0A2B4C]">{s.name}</td>
                <td className="px-5 py-3.5 font-mono text-xs text-[#5B6B7A]">{s.code}</td>
                <td className="px-5 py-3.5">
                  <p className="text-[#1F2937]">{s.coordinatorName}</p>
                  <p className="text-xs text-[#5B6B7A]">{s.email}</p>
                </td>
                <td className="px-5 py-3.5 tabular-nums">{s.memberCount ?? 0}</td>
                <td className="px-5 py-3.5 tabular-nums">{s.opportunityCount ?? 0}</td>
                <td className="px-5 py-3.5"><StatusLabel status={s.active ? 'Active' : 'Closed'} /></td>
                <td className="px-5 py-3.5 text-right">
                  <button type="button" onClick={() => toggleActive(s)} className="text-xs font-semibold text-[#0A2B4C] hover:underline cursor-pointer">
                    {s.active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create New Sector">
        <form onSubmit={createSector} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className={labelCls}>Sector Name</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Sector Code</label><input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Coordinator Name</label><input required value={form.coordinatorName} onChange={(e) => setForm({ ...form, coordinatorName: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Email</label><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Phone</label><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Baseline Youth Estimate</label><input type="number" min={0} value={form.baselineYouthCount} onChange={(e) => setForm({ ...form, baselineYouthCount: Number(e.target.value) })} className={inputCls} /></div>
          </div>
          <button type="submit" className={primaryBtnCls}>Create Sector</button>
        </form>
      </Modal>
    </div>
  );
}

// ============================================================
// SECTOR ADMINISTRATORS & GRANULAR PERMISSIONS
// ============================================================

export function AdministratorsPage() {
  const { showToast } = useToast();
  const [admins, setAdmins] = useState<SafeUser[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [permCatalog, setPermCatalog] = useState<Array<{ key: PermissionKey; label: string; description: string }>>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '+250 ',
    password: '',
    assignedSectorIds: [] as string[],
    permissions: ['view_sector_dashboard', 'manage_sector_members', 'manage_applications'] as PermissionKey[],
  });

  const load = () => {
    Promise.all([
      apiRequest<SafeUser[]>('/administrators'),
      apiRequest<Sector[]>('/sectors'),
      apiRequest<any[]>('/permissions'),
    ]).then(([a, s, p]) => {
      setAdmins(a || []);
      setSectors(s || []);
      setPermCatalog(p || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const toggleArr = <T extends string>(arr: T[], val: T) =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/administrators', { method: 'POST', body: form });
      showToast('Sector Administrator account created.');
      setOpen(false);
      setForm({ fullName: '', email: '', phone: '+250 ', password: '', assignedSectorIds: [], permissions: ['view_sector_dashboard'] });
      load();
    } catch (err: any) {
      showToast(err.message || 'Unable to create administrator.', 'error');
    }
  };

  const toggleStatus = async (admin: SafeUser) => {
    await apiRequest(`/administrators/${admin.id}`, {
      method: 'PUT',
      body: { status: admin.status === 'active' ? 'suspended' : 'active' },
    });
    showToast(`Updated ${admin.fullName}.`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Sector Administrators</h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">
            Create Sector Admin accounts, assign one or multiple sectors, and enforce granular permissions.
          </p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className={primaryBtnCls}>
          <Plus className="w-4 h-4" /> Create Sector Admin
        </button>
      </div>

      <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
            <tr>
              <th className="px-5 py-3">Administrator</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Assigned Sectors</th>
              <th className="px-5 py-3">Permissions</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE5E0]">
            {admins.map((a) => (
              <tr key={a.id}>
                <td className="px-5 py-3.5">
                  <p className="font-bold text-[#0A2B4C]">{a.fullName}</p>
                  <p className="text-xs text-[#5B6B7A]">{a.email}</p>
                </td>
                <td className="px-5 py-3.5 text-xs font-semibold text-[#1F2937]">{a.role}</td>
                <td className="px-5 py-3.5 text-xs text-[#5B6B7A]">
                  {a.role === 'DISTRICT_SUPER_ADMIN'
                    ? 'All District Sectors'
                    : a.assignedSectorIds
                        .map((sid) => sectors.find((s) => s.id === sid)?.name || sid)
                        .join(', ')}
                </td>
                <td className="px-5 py-3.5 text-xs tabular-nums text-[#5B6B7A]">{a.permissions.length} granted</td>
                <td className="px-5 py-3.5"><StatusLabel status={a.status} /></td>
                <td className="px-5 py-3.5 text-right">
                  {a.role === 'SECTOR_ADMIN' && (
                    <button type="button" onClick={() => toggleStatus(a)} className="text-xs font-semibold text-[#0A2B4C] hover:underline cursor-pointer">
                      {a.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Sector Administrator" maxWidth="max-w-2xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className={labelCls}>Full Name</label><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Email</label><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Phone</label><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Temporary Password (min 8)</label><input type="password" minLength={8} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls} /></div>
          </div>

          <div>
            <label className={labelCls}>Assign Sector(s)</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {sectors.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-xs p-2 border border-[#DDE5E0] rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.assignedSectorIds.includes(s.id)}
                    onChange={() => setForm({ ...form, assignedSectorIds: toggleArr(form.assignedSectorIds, s.id) })}
                  />
                  {s.name}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>Granular Permissions</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1">
              {permCatalog.map((p) => (
                <label key={p.key} className="flex items-start gap-2 text-xs p-2 border border-[#DDE5E0] rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={form.permissions.includes(p.key)}
                    onChange={() => setForm({ ...form, permissions: toggleArr(form.permissions, p.key) })}
                  />
                  <span>
                    <span className="font-semibold text-[#0A2B4C] block">{p.label}</span>
                    <span className="text-[#5B6B7A]">{p.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className={primaryBtnCls}>Create Administrator</button>
        </form>
      </Modal>
    </div>
  );
}

export function PermissionsMatrixPage() {
  const rows = [
    ['Manage personal profile & CVs', 'Yes', 'Yes', 'Yes'],
    ['Apply for opportunities', 'Yes', 'Yes', 'Yes'],
    ['Manage sector members', 'No', 'Assigned sectors', 'All district sectors'],
    ['Publish opportunities', 'No', 'If authorized', 'Yes'],
    ['Manage sector training', 'No', 'If authorized', 'Yes'],
    ['Create sectors', 'No', 'No', 'Yes'],
    ['Create Sector Administrators', 'No', 'No', 'Yes'],
    ['Assign permissions', 'No', 'No', 'Yes'],
    ['View district reports & audit logs', 'No', 'No', 'Yes'],
    ['Manage website CMS & settings', 'No', 'No', 'Yes'],
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A2B4C]">Permissions & Roles Matrix</h1>
        <p className="text-sm text-[#5B6B7A] mt-0.5">All access checks are enforced server-side with sector isolation middleware.</p>
      </div>
      <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
            <tr>
              <th className="px-5 py-3">Capability</th>
              <th className="px-5 py-3">Member</th>
              <th className="px-5 py-3">Sector Admin</th>
              <th className="px-5 py-3">District Super Admin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE5E0]">
            {rows.map(([cap, m, s, d]) => (
              <tr key={cap}>
                <td className="px-5 py-3 font-medium text-[#1F2937]">{cap}</td>
                <td className="px-5 py-3 text-xs text-[#5B6B7A]">{m}</td>
                <td className="px-5 py-3 text-xs text-[#0A2B4C] font-medium">{s}</td>
                <td className="px-5 py-3 text-xs text-[#0B4D26] font-semibold">{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================
// MEMBERS MANAGEMENT
// ============================================================

export function MembersManagementPage() {
  const { showToast } = useToast();
  const [members, setMembers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiRequest<any[]>(`/members?search=${encodeURIComponent(search)}`)
      .then(setMembers)
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [search]);

  const updateMember = async (id: string, body: { verified?: boolean; status?: 'active' | 'suspended' }) => {
    try {
      await apiRequest(`/members/${id}/status`, { method: 'PATCH', body });
      showToast('Member updated.');
      load();
    } catch (err: any) {
      showToast(err.message || 'Action denied.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Youth Members</h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">Verify member profiles and manage account status within your authorized sector scope.</p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, or sector..."
          className={`${inputCls} max-w-xs`}
        />
      </div>

      {loading ? (
        <LoadingState />
      ) : (
        <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
              <tr>
                <th className="px-5 py-3">Member</th>
                <th className="px-5 py-3">Sector</th>
                <th className="px-5 py-3">Education</th>
                <th className="px-5 py-3">Employment</th>
                <th className="px-5 py-3">Profile</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE5E0]">
              {members.map((m) => (
                <tr key={m.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-[#0A2B4C]">{m.fullName}</p>
                    <p className="text-xs text-[#5B6B7A]">{m.professionalTitle} · {m.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs">{m.sectorName}</td>
                  <td className="px-5 py-3.5 text-xs">{m.educationLevel}</td>
                  <td className="px-5 py-3.5 text-xs">{m.employmentStatus}</td>
                  <td className="px-5 py-3.5 text-xs tabular-nums">{m.completion}%</td>
                  <td className="px-5 py-3.5"><StatusLabel status={m.verified ? 'Verified' : m.status} /></td>
                  <td className="px-5 py-3.5 text-right space-x-3 whitespace-nowrap">
                    <button type="button" onClick={() => updateMember(m.id, { verified: !m.verified })} className="text-xs font-semibold text-[#0B4D26] cursor-pointer">
                      {m.verified ? 'Unverify' : 'Verify'}
                    </button>
                    <button type="button" onClick={() => updateMember(m.id, { status: m.status === 'active' ? 'suspended' : 'active' })} className="text-xs font-semibold text-[#DC2626] cursor-pointer">
                      {m.status === 'active' ? 'Suspend' : 'Reactivate'}
                    </button>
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

// ============================================================
// OPPORTUNITIES & APPLICATIONS ADMIN
// ============================================================

export function AdminOpportunitiesPage() {
  const { showToast } = useToast();
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    organization: '',
    category: 'Jobs',
    sectorId: '',
    location: 'Musanze District',
    educationLevel: 'TVET',
    qualification: '',
    employmentType: 'Full-Time',
    deadline: '2027-02-28',
    description: '',
    featured: false,
  });

  const load = () => {
    Promise.all([
      apiRequest<Opportunity[]>('/opportunities'),
      apiRequest<Sector[]>('/sectors'),
    ]).then(([o, s]) => {
      setOpps(o || []);
      setSectors(s || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/opportunities', { method: 'POST', body: form });
      showToast('Opportunity published.');
      setOpen(false);
      load();
    } catch (err: any) {
      showToast(err.message || 'Unable to publish opportunity.', 'error');
    }
  };

  const remove = async (id: string) => {
    try {
      await apiRequest(`/opportunities/${id}`, { method: 'DELETE' });
      showToast('Opportunity removed.');
      load();
    } catch (err: any) {
      showToast(err.message || 'Permission denied.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Opportunities Management</h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">Publish and manage jobs, internships, scholarships, and grants.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className={primaryBtnCls}>
          <Plus className="w-4 h-4" /> Publish Opportunity
        </button>
      </div>

      <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
            <tr>
              <th className="px-5 py-3">Opportunity</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Sector</th>
              <th className="px-5 py-3">Deadline</th>
              <th className="px-5 py-3">Applicants</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE5E0]">
            {opps.map((o) => (
              <tr key={o.id}>
                <td className="px-5 py-3.5">
                  <p className="font-bold text-[#0A2B4C]">{o.title}</p>
                  <p className="text-xs text-[#5B6B7A]">{o.organization}</p>
                </td>
                <td className="px-5 py-3.5 text-xs">{o.category}</td>
                <td className="px-5 py-3.5 text-xs">{o.sectorName}</td>
                <td className="px-5 py-3.5 text-xs tabular-nums">{o.deadline}</td>
                <td className="px-5 py-3.5 text-xs tabular-nums">{o.applicationCount ?? 0}</td>
                <td className="px-5 py-3.5 text-right">
                  <button type="button" onClick={() => remove(o.id)} className="text-xs font-semibold text-[#DC2626] inline-flex items-center gap-1 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Publish Opportunity" maxWidth="max-w-2xl">
        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className={labelCls}>Title</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Organization</label><input required value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className={inputCls} /></div>
            <div>
              <label className={labelCls}>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                <option>Jobs</option><option>Internships</option><option>Scholarships</option><option>Professional Training</option><option>Fellowships</option><option>Volunteering</option><option>Entrepreneurship</option><option>Business Grants</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Sector</label>
              <select value={form.sectorId} onChange={(e) => setForm({ ...form, sectorId: e.target.value })} className={inputCls}>
                <option value="">District-Wide</option>
                {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div><label className={labelCls}>Location</label><input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Deadline</label><input type="date" required value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Employment Type</label><input required value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} className={inputCls} /></div>
            <div>
              <label className={labelCls}>Education Level</label>
              <select value={form.educationLevel} onChange={(e) => setForm({ ...form, educationLevel: e.target.value })} className={inputCls}>
                <option>Any</option><option>Secondary</option><option>TVET</option><option>Diploma</option><option>Bachelor's</option><option>Master's+</option>
              </select>
            </div>
          </div>
          <div><label className={labelCls}>Qualification Summary</label><input required value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Description</label><textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} /></div>
          <label className="flex items-center gap-2 text-xs font-medium text-[#1F2937]">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
            Feature on homepage
          </label>
          <button type="submit" className={primaryBtnCls}>Publish Opportunity</button>
        </form>
      </Modal>
    </div>
  );
}

export function AdminApplicationsPage() {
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

  const changeStatus = async (id: string, status: string) => {
    try {
      await apiRequest(`/applications/${id}/status`, { method: 'PATCH', body: { status } });
      showToast(`Application moved to ${status}.`);
      load();
    } catch (err: any) {
      showToast(err.message || 'Unable to update application.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A2B4C]">Applications & CV Reviews</h1>
        <p className="text-sm text-[#5B6B7A] mt-0.5">Advance applicants through the review pipeline and notify members automatically.</p>
      </div>
      {loading ? (
        <LoadingState />
      ) : (
        <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
              <tr>
                <th className="px-5 py-3">Applicant</th>
                <th className="px-5 py-3">Opportunity</th>
                <th className="px-5 py-3">CV</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Update Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE5E0]">
              {apps.map((a) => (
                <tr key={a.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-[#0A2B4C]">{a.applicantName}</p>
                    <p className="text-xs text-[#5B6B7A]">{a.applicantEmail}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-[#1F2937] font-medium">{a.opportunityTitle}</p>
                    <p className="text-xs text-[#5B6B7A]">{a.sectorName}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#5B6B7A]">{a.cvTitle || 'Profile'}</td>
                  <td className="px-5 py-3.5"><StatusLabel status={a.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <select
                      value={a.status}
                      onChange={(e) => changeStatus(a.id, e.target.value)}
                      className="px-2.5 py-1.5 text-xs bg-white border border-[#DDE5E0] rounded-lg"
                    >
                      <option value="Submitted">Submitted</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Interview">Interview</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Rejected">Rejected</option>
                    </select>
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

// ============================================================
// INCOMING PUBLIC REQUESTS (EMPLOYER / PARTNERSHIP / ADS)
// ============================================================

export function AdminRequestsPage({ mode }: { mode: 'district' | 'sector' }) {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<'employer' | 'partnership' | 'advertisement'>(
    (searchParams.get('tab') as any) || 'employer'
  );
  const [employers, setEmployers] = useState<any[]>([]);
  const [partnerships, setPartnerships] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);

  const load = () => {
    apiRequest<any[]>('/employer-requests').then(setEmployers).catch(() => {});
    if (mode === 'district') {
      apiRequest<any[]>('/partnership-requests').then(setPartnerships).catch(() => {});
      apiRequest<any[]>('/advertisement-requests').then(setAds).catch(() => {});
    }
  };

  useEffect(() => {
    load();
  }, [mode]);

  const reviewEmployer = async (id: string, status: string, convertToOpportunity = false) => {
    try {
      await apiRequest(`/employer-requests/${id}/review`, {
        method: 'PATCH',
        body: { status, convertToOpportunity },
      });
      showToast(convertToOpportunity ? 'Approved and published as opportunity.' : `Request marked ${status}.`);
      load();
    } catch (err: any) {
      showToast(err.message || 'Unable to review request.', 'error');
    }
  };

  const reviewPartnership = async (id: string, status: string) => {
    await apiRequest(`/partnership-requests/${id}/review`, { method: 'PATCH', body: { status } });
    showToast(status === 'Approved' ? 'Approved and added to Partner Directory.' : `Partnership marked ${status}.`);
    load();
  };

  const reviewAd = async (id: string, status: string) => {
    await apiRequest(`/advertisement-requests/${id}/review`, { method: 'PATCH', body: { status } });
    showToast(status === 'Approved' ? 'Approved and published as active advertisement.' : `Advertisement marked ${status}.`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A2B4C]">Incoming Public Requests</h1>
        <p className="text-sm text-[#5B6B7A] mt-0.5">
          Review unauthenticated submissions and convert approved items into live opportunities, partners, or campaigns.
        </p>
      </div>

      {mode === 'district' && (
        <div className="flex gap-1 p-1 bg-white border border-[#DDE5E0] rounded-lg w-fit">
          {(['employer', 'partnership', 'advertisement'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                tab === t ? 'bg-[#0A2B4C] text-white' : 'text-[#5B6B7A]'
              }`}
            >
              {t} Requests
            </button>
          ))}
        </div>
      )}

      {tab === 'employer' && (
        <div className="space-y-4">
          {employers.map((r) => (
            <div key={r.id} className="bg-white border border-[#DDE5E0] rounded-xl p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-mono text-[#5B6B7A]">{r.referenceNumber} · {r.organizationName} ({r.organizationType})</p>
                <StatusLabel status={r.status} />
              </div>
              <h2 className="text-lg font-bold text-[#0A2B4C]">{r.jobTitle} ({r.positionsNeeded} position{r.positionsNeeded > 1 ? 's' : ''})</h2>
              <p className="text-sm text-[#374151]">{r.description}</p>
              <p className="text-xs text-[#5B6B7A]">
                Contact: {r.contactName} ({r.email}, {r.phone}) · Deadline: {r.deadline}
              </p>
              {r.status === 'Pending' && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <button type="button" onClick={() => reviewEmployer(r.id, 'Approved', true)} className={primaryBtnCls}>
                    Approve & Publish Opportunity
                  </button>
                  <button type="button" onClick={() => reviewEmployer(r.id, 'Needs Info')} className={outlineBtnCls}>
                    Request Info
                  </button>
                  <button type="button" onClick={() => reviewEmployer(r.id, 'Rejected')} className="px-4 py-2 text-xs font-semibold text-[#DC2626] border border-[#FECACA] rounded-lg cursor-pointer">
                    Reject
                  </button>
                </div>
              )}
              {r.convertedOpportunityId && (
                <p className="text-xs font-semibold text-[#0B4D26]">Published as Opportunity ID: {r.convertedOpportunityId}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {mode === 'district' && tab === 'partnership' && (
        <div className="space-y-4">
          {partnerships.map((r) => (
            <div key={r.id} className="bg-white border border-[#DDE5E0] rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-mono text-[#5B6B7A]">{r.referenceNumber} · {r.category}</p>
                <StatusLabel status={r.status} />
              </div>
              <h2 className="text-lg font-bold text-[#0A2B4C]">{r.organizationName}</h2>
              <p className="text-sm text-[#374151]">{r.message}</p>
              <p className="text-xs text-[#5B6B7A]">{r.contactPerson} · {r.email} · {r.phone}</p>
              {r.status === 'Pending' && (
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => reviewPartnership(r.id, 'Approved')} className={primaryBtnCls}>
                    Approve & Add to Partners
                  </button>
                  <button type="button" onClick={() => reviewPartnership(r.id, 'Rejected')} className="px-4 py-2 text-xs font-semibold text-[#DC2626] border border-[#FECACA] rounded-lg cursor-pointer">
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {mode === 'district' && tab === 'advertisement' && (
        <div className="space-y-4">
          {ads.map((r) => (
            <div key={r.id} className="bg-white border border-[#DDE5E0] rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-mono text-[#5B6B7A]">{r.referenceNumber} · {r.category}</p>
                <StatusLabel status={r.status} />
              </div>
              <h2 className="text-lg font-bold text-[#0A2B4C]">{r.title}</h2>
              <p className="text-sm text-[#374151]">{r.description}</p>
              <p className="text-xs text-[#5B6B7A] tabular-nums">{r.organization} · Campaign: {r.startDate} to {r.endDate}</p>
              {r.status === 'Pending' && (
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => reviewAd(r.id, 'Approved')} className={primaryBtnCls}>
                    Approve & Publish Ad
                  </button>
                  <button type="button" onClick={() => reviewAd(r.id, 'Rejected')} className="px-4 py-2 text-xs font-semibold text-[#DC2626] border border-[#FECACA] rounded-lg cursor-pointer">
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Keep unused imports clean
export { navyBtnCls };
