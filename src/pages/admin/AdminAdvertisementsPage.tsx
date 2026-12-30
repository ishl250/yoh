import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit2,
  ExternalLink,
  PauseCircle,
  PlayCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { IMAGES, type Advertisement } from '../../types';
import {
  EmptyState,
  inputCls,
  labelCls,
  LoadingState,
  Modal,
  primaryBtnCls,
  SmartImage,
  StatusLabel,
} from '../../components/common/UI';

const BLANK_FORM = {
  title: '',
  organization: '',
  category: 'Event Advertisement',
  description: '',
  imageUrl: '',
  ctaLabel: 'Join Now',
  ctaUrl: '/register',
  contactPhone: '+250 ',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: '2027-03-31',
  active: true,
};

const QUICK_IMAGES = [
  { label: 'Youth Team', url: IMAGES.hero },
  { label: 'Digital Training', url: IMAGES.training },
  { label: 'Mentorship', url: IMAGES.mentorship },
  { label: 'Entrepreneurship', url: IMAGES.entrepreneurship },
];

export function AdminAdvertisementsPage() {
  const { showToast } = useToast();
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(BLANK_FORM);

  const load = () => {
    setLoading(true);
    apiRequest<Advertisement[]>('/advertisements/all')
      .then((list) => setAds(list || []))
      .catch((err) => showToast(err.message || 'Unable to load advertisements.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(BLANK_FORM);
    setModalOpen(true);
  };

  const openEdit = (ad: Advertisement) => {
    setEditingId(ad.id);
    setForm({
      title: ad.title,
      organization: ad.organization,
      category: ad.category,
      description: ad.description,
      imageUrl: ad.imageUrl || '',
      ctaLabel: ad.ctaLabel || 'Join Now',
      ctaUrl: ad.ctaUrl || '/register',
      contactPhone: ad.contactPhone || '',
      startDate: ad.startDate,
      endDate: ad.endDate,
      active: ad.active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        imageUrl: form.imageUrl.trim() || undefined,
        ctaLabel: form.ctaLabel.trim() || 'Join Now',
        ctaUrl: form.ctaUrl.trim() || '/register',
        contactPhone: form.contactPhone.trim() || undefined,
      };
      if (editingId) {
        await apiRequest(`/advertisements/${editingId}`, { method: 'PATCH', body: payload });
        showToast('Advertisement updated.');
      } else {
        await apiRequest('/advertisements', { method: 'POST', body: payload });
        showToast('Advertisement published.');
      }
      setModalOpen(false);
      load();
    } catch (err: any) {
      showToast(err.message || 'Failed to save advertisement.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (ad: Advertisement) => {
    try {
      await apiRequest(`/advertisements/${ad.id}`, {
        method: 'PATCH',
        body: { active: !ad.active },
      });
      showToast(ad.active ? 'Advertisement paused.' : 'Advertisement activated.');
      load();
    } catch (err: any) {
      showToast(err.message || 'Failed to update status.', 'error');
    }
  };

  const removeAd = async (ad: Advertisement) => {
    try {
      await apiRequest(`/advertisements/${ad.id}`, { method: 'DELETE' });
      showToast('Advertisement deleted.');
      load();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete advertisement.', 'error');
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const getAdStatus = (ad: Advertisement) => {
    if (ad.endDate && ad.endDate < today) return 'Closed';
    if (!ad.active) return 'Pending';
    if (ad.startDate && ad.startDate > today) return 'Under Review';
    return 'Active';
  };

  const activeCount = ads.filter((a) => getAdStatus(a) === 'Active').length;
  const expiredCount = ads.filter((a) => getAdStatus(a) === 'Closed').length;
  const pausedCount = ads.filter((a) => getAdStatus(a) === 'Pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A2B4C] tracking-tight">
            Advertisements Management
          </h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">
            Create, edit, schedule, pause, or delete the live rotating banners shown on the website.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/district-admin/requests"
            className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-[#0A2B4C] bg-white border border-[#DDE5E0] hover:border-[#0A2B4C] rounded-lg whitespace-nowrap"
          >
            Review Pending Requests
          </Link>
          <button type="button" onClick={openCreate} className={primaryBtnCls}>
            <Plus className="w-4 h-4" />
            New Advertisement
          </button>
        </div>
      </div>

      {/* Compact Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Ads', value: ads.length },
          { label: 'Active Live', value: activeCount },
          { label: 'Paused', value: pausedCount },
          { label: 'Expired', value: expiredCount },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-[#DDE5E0] rounded-xl p-4">
            <p className="text-xs font-medium text-[#5B6B7A]">{s.label}</p>
            <p className="text-2xl font-extrabold text-[#0A2B4C] tabular-nums mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading advertisements..." />
      ) : ads.length === 0 ? (
        <EmptyState
          title="No advertisements yet"
          description="Publish your first banner advertisement to display it in the homepage and advertising carousels."
          action={
            <button type="button" onClick={openCreate} className={primaryBtnCls}>
              Create Advertisement
            </button>
          }
        />
      ) : (
        <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[780px]">
            <thead className="bg-[#F4F7F5] border-b border-[#DDE5E0] text-xs font-semibold text-[#5B6B7A]">
              <tr>
                <th className="px-5 py-3.5">Banner & Details</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Action Link</th>
                <th className="px-4 py-3.5">Schedule</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE5E0]">
              {ads.map((ad) => {
                const st = getAdStatus(ad);
                return (
                  <tr key={ad.id} className="hover:bg-[#F9FBFA]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <div className="w-20 h-12 rounded-lg overflow-hidden bg-[#0A2B4C] shrink-0 border border-[#DDE5E0]">
                          {ad.imageUrl ? (
                            <SmartImage
                              src={ad.imageUrl}
                              alt={ad.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-r from-[#0B4D26] to-[#0A2B4C] flex items-center justify-center text-[10px] font-bold text-[#86EFAC]">
                              TEXT
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 max-w-[260px]">
                          <p className="font-bold text-[#0A2B4C] truncate">{ad.title}</p>
                          <p className="text-xs text-[#5B6B7A] truncate">{ad.organization}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5B6B7A] whitespace-nowrap">
                      {ad.category}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-[#0B4D26]">{ad.ctaLabel || 'Join Now'}</p>
                      <p className="text-[#5B6B7A] font-mono truncate max-w-[160px] flex items-center gap-1">
                        {ad.ctaUrl || '/register'}
                        {ad.ctaUrl?.startsWith('http') && <ExternalLink className="w-3 h-3 shrink-0" />}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5B6B7A] tabular-nums whitespace-nowrap">
                      {ad.startDate} → {ad.endDate}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusLabel status={st === 'Pending' ? 'Paused' : st === 'Under Review' ? 'Scheduled' : st} />
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleActive(ad)}
                          title={ad.active ? 'Pause advertisement' : 'Activate advertisement'}
                          className="p-2 rounded-lg text-[#0A2B4C] hover:bg-[#E8F3EC] cursor-pointer"
                        >
                          {ad.active ? (
                            <PauseCircle className="w-4 h-4 text-[#D97706]" />
                          ) : (
                            <PlayCircle className="w-4 h-4 text-[#1B7A3D]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(ad)}
                          title="Edit advertisement"
                          className="p-2 rounded-lg text-[#0A2B4C] hover:bg-[#E8F3EC] cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeAd(ad)}
                          title="Delete advertisement"
                          className="p-2 rounded-lg text-[#DC2626] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Advertisement' : 'Create Advertisement'}
        subtitle="Changes go live immediately across the homepage and advertising page banners."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelCls}>Banner Headline</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Musanze Career Fair 2027"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Organization / Sponsor</label>
              <input
                required
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputCls}
              >
                <option>Job Advertisement</option>
                <option>Training Advertisement</option>
                <option>Event Advertisement</option>
                <option>Business Advertisement</option>
                <option>Service Advertisement</option>
                <option>Educational Advertisement</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Button Label</label>
              <input
                value={form.ctaLabel}
                onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                placeholder="Join Now / Apply Now"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Button Destination Link</label>
              <input
                value={form.ctaUrl}
                onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
                placeholder="/register or https://..."
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Start Date</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>End Date (auto-expires)</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Banner Image URL (optional — leave empty for gradient banner)</label>
              <input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://... or choose a preset below"
                className={inputCls}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {QUICK_IMAGES.map((img) => (
                  <button
                    key={img.url}
                    type="button"
                    onClick={() => setForm({ ...form, imageUrl: img.url })}
                    className="px-2.5 py-1 text-[11px] font-medium bg-[#F4F7F5] hover:bg-[#E8F3EC] text-[#0A2B4C] border border-[#DDE5E0] rounded-md cursor-pointer"
                  >
                    Use: {img.label}
                  </button>
                ))}
                {form.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, imageUrl: '' })}
                    className="px-2.5 py-1 text-[11px] font-medium text-[#DC2626] hover:bg-red-50 border border-[#DDE5E0] rounded-md cursor-pointer"
                  >
                    Clear Image
                  </button>
                )}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Description</label>
              <textarea
                required
                minLength={10}
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={inputCls}
              />
            </div>
            <label className="sm:col-span-2 inline-flex items-center gap-2 text-sm font-medium text-[#0A2B4C] cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="w-4 h-4 accent-[#1B7A3D]"
              />
              Active (show in live rotating banners)
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-[#0A2B4C] border border-[#DDE5E0] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className={primaryBtnCls}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Advertisement'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
