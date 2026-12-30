import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { Advertisement, WebsiteSettings } from '../../types';
import {
  inputCls,
  labelCls,
  primaryBtnCls,
  SmartImage,
} from '../../components/common/UI';
import { RealAdsBanner } from '../../components/common/RealAdsBanner';

const PACKAGES = [
  {
    id: 'spotlight',
    name: 'Homepage Banner',
    category: 'Event Advertisement',
    tagline: 'Direct full-width sliding placement on the main website homepage.',
    accent: 'border-[#CEE8D6] bg-[#EEF8F1]',
    badgeColor: 'text-[#0B4D26]',
    btnColor: 'bg-[#1B7A3D] hover:bg-[#0B4D26]',
    duration: '7–14 Days',
    features: [
      'Smooth sliding banner rotation',
      'Direct button link to your page or form',
      'Photo or gradient text campaign',
      'Automatic expiry on end date',
    ],
  },
  {
    id: 'featured',
    name: 'Featured Campaign',
    category: 'Training Advertisement',
    tagline: 'Ideal for hiring drives, training cohorts, and scholarship announcements.',
    accent: 'border-[#D3E4F3] bg-[#F0F6FC]',
    badgeColor: 'text-[#0D62A8]',
    btnColor: 'bg-[#0D62A8] hover:bg-[#0A4E86]',
    duration: '15–30 Days',
    features: [
      'Homepage + Advertising page placement',
      'Custom CTA label & destination link',
      'Mobile-responsive full-bleed artwork',
      'Verified & managed by District Admin',
    ],
  },
  {
    id: 'partner',
    name: 'District Partner Pack',
    category: 'Business Advertisement',
    tagline: 'Long-running promotion reaching youth, graduates, and employers.',
    accent: 'border-[#F8E0B5] bg-[#FEF7EA]',
    badgeColor: 'text-[#B45309]',
    btnColor: 'bg-[#D97706] hover:bg-[#B45309]',
    duration: '30–60 Days',
    features: [
      'Continuous rotation across active ads',
      'Direct Contact & Join action links',
      'Admin pause, edit & schedule controls',
      'Scheduled auto-expiry with audit log',
    ],
  },
];

export function AdvertisePage() {
  const { showToast } = useToast();
  const [liveAds, setLiveAds] = useState<Advertisement[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    advertiserName: '',
    organization: '',
    email: '',
    phone: '+250 ',
    category: 'Training Advertisement',
    title: '',
    description: '',
    imageUrl: '',
    ctaLabel: 'Join Now',
    ctaUrl: '/register',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '2027-03-31',
  });

  useEffect(() => {
    apiRequest<Advertisement[]>('/advertisements').then(setLiveAds).catch(() => {});
    apiRequest<WebsiteSettings>('/settings').then(setSettings).catch(() => {});
  }, []);

  const handleSelectPackage = (category: string) => {
    setForm((prev) => ({ ...prev, category }));
    document.getElementById('book-campaign')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ referenceNumber: string }>('/advertisement-requests', {
        method: 'POST',
        body: {
          ...form,
          imageUrl: form.imageUrl.trim() || undefined,
          ctaLabel: form.ctaLabel.trim() || undefined,
          ctaUrl: form.ctaUrl.trim() || undefined,
        },
      });
      setSubmittedRef(res.referenceNumber);
      showToast(`Advertisement request ${res.referenceNumber} submitted.`);
    } catch (err: any) {
      showToast(err.message || 'Unable to submit request.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F4F7F5]">
      {/* Executive Header + Live Real Ads Banner */}
      <section className="bg-gradient-to-b from-[#0A2B4C] via-[#0A2B4C] to-[#F4F7F5] pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 text-white">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-[#86EFAC]">
                <Megaphone className="w-3.5 h-3.5" />
                DYEOTHS · Official Advertising
              </p>
              <h1 className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.12]">
                Real Campaign Banners Reaching{' '}
                <span className="text-[#4ADE80]">Musanze Youth</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">
                Promote jobs, trainings, scholarships, events, and businesses through clean, rotating commercial banners managed directly by district administrators.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="#book-campaign"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#1B7A3D] hover:bg-[#156632] rounded-lg transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                Book a Campaign
              </a>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0A2B4C] bg-white hover:bg-[#F4F7F5] rounded-lg transition-colors whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4 text-[#1B7A3D]" />
                Join
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white border border-white/35 hover:bg-white/15 rounded-lg transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4" />
                Contact
              </Link>
            </div>
          </div>

          {liveAds.length > 0 && <RealAdsBanner ads={liveAds} />}
        </div>
      </section>

      {/* Reach KPI Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <div className="bg-white border border-[#DDE5E0] rounded-2xl shadow-sm p-5 grid grid-cols-2 lg:grid-cols-4 gap-5 lg:divide-x divide-[#DDE5E0]">
          {[
            { label: 'Youth Reach', value: '12,680+', icon: Users, color: 'text-[#1B7A3D] bg-[#E8F5EC]' },
            { label: 'Connected Sectors', value: '15', icon: MapPin, color: 'text-[#0A2B4C] bg-[#EAEFF5]' },
            { label: 'Live Active Ads', value: `${liveAds.length}`, icon: Megaphone, color: 'text-[#0D62A8] bg-[#EBF3FA]' },
            { label: 'Auto-Expiry Control', value: '100%', icon: TrendingUp, color: 'text-[#D97706] bg-[#FEF5E6]' },
          ].map((k, idx) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className={`flex items-center gap-3 ${idx > 0 ? 'lg:pl-5' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${k.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-[#0A2B4C] tabular-nums leading-none">
                    {k.value}
                  </p>
                  <p className="text-xs text-[#5B6B7A] mt-1">{k.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Placement Packages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-[#0A2B4C] tracking-tight">
            Advertising Placements
          </h2>
          <p className="text-sm text-[#5B6B7A] mt-0.5">
            Every approved campaign is published directly to the live rotating banner carousel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className={`border rounded-2xl p-6 flex flex-col justify-between ${pkg.accent}`}
            >
              <div>
                <p className={`text-xs font-bold uppercase tracking-wide ${pkg.badgeColor}`}>
                  {pkg.duration}
                </p>
                <h3 className="text-xl font-extrabold text-[#0A2B4C] mt-1">{pkg.name}</h3>
                <p className="text-xs text-[#5B6B7A] mt-2 leading-relaxed">{pkg.tagline}</p>
                <ul className="mt-5 space-y-2.5 text-xs font-medium text-[#1F2937]">
                  {pkg.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1B7A3D] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => handleSelectPackage(pkg.category)}
                className={`mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors cursor-pointer ${pkg.btnColor}`}
              >
                Request {pkg.name}
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Active Promotions Grid */}
      {liveAds.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-5">
            <h2 className="text-2xl font-extrabold text-[#0A2B4C] tracking-tight">
              Currently Running Advertisements
            </h2>
            <p className="text-sm text-[#5B6B7A] mt-0.5">
              Live campaigns actively displayed on the platform right now.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {liveAds.map((ad) => {
              const target = ad.ctaUrl || '/register';
              const external = /^https?:\/\//i.test(target);
              return (
                <article
                  key={ad.id}
                  className="bg-white border border-[#DDE5E0] rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs hover:border-[#1B7A3D]/50 transition-colors"
                >
                  {ad.imageUrl ? (
                    <div className="aspect-[16/9] bg-[#E8F3EC] overflow-hidden">
                      <SmartImage
                        src={ad.imageUrl}
                        alt={ad.title}
                        className="w-full h-full object-cover object-top"
                        fallbackTitle={ad.category}
                      />
                    </div>
                  ) : (
                    <div className="h-32 bg-gradient-to-r from-[#061B31] via-[#0A2B4C] to-[#0B4D26] p-5 flex items-end">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#86EFAC]">
                        {ad.organization}
                      </p>
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-[#0B4D26]">{ad.category}</p>
                      <h3 className="text-base font-bold text-[#0A2B4C] mt-1 leading-snug">
                        {ad.title}
                      </h3>
                      <p className="text-xs text-[#5B6B7A] mt-1">{ad.organization}</p>
                      <p className="text-xs text-[#5B6B7A] mt-2 leading-relaxed">{ad.description}</p>
                      <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#D97706] tabular-nums">
                        <Calendar className="w-3.5 h-3.5" />
                        Valid until {ad.endDate}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#DDE5E0] flex items-center gap-2">
                      {external ? (
                        <a
                          href={target}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#1B7A3D] hover:bg-[#0B4D26] rounded-lg transition-colors"
                        >
                          {ad.ctaLabel || 'Open Link'}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <Link
                          to={target}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#1B7A3D] hover:bg-[#0B4D26] rounded-lg transition-colors"
                        >
                          {ad.ctaLabel || 'Join Now'}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                      <Link
                        to="/contact"
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-[#0A2B4C] border border-[#DDE5E0] hover:border-[#0A2B4C] rounded-lg transition-colors"
                      >
                        Contact
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Campaign Booking Form + Exact Live Banner Preview */}
      <section id="book-campaign" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-20">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-[#0A2B4C] tracking-tight">
            Submit an Advertisement Request
          </h2>
          <p className="text-sm text-[#5B6B7A] mt-0.5">
            District administrators review and publish approved campaigns directly into the rotating banner.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            {submittedRef ? (
              <div className="bg-[#E8F5EC] border border-[#C4E4CE] rounded-2xl p-8 text-center">
                <CheckCircle2 className="w-11 h-11 text-[#1B7A3D] mx-auto mb-3" />
                <h3 className="text-xl font-extrabold text-[#0A2B4C]">Campaign Request Received</h3>
                <p className="text-sm text-[#5B6B7A] mt-2 max-w-md mx-auto">
                  District administrators will review your campaign copy, action link, and schedule before publishing it live.
                </p>
                <p className="mt-4 inline-block px-4 py-1.5 bg-white border border-[#DDE5E0] rounded-lg text-sm font-mono font-semibold text-[#0A2B4C]">
                  Reference: {submittedRef}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={() => setSubmittedRef(null)} className={primaryBtnCls}>
                    Submit Another Campaign
                  </button>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0A2B4C] bg-white border border-[#DDE5E0] hover:border-[#0A2B4C] rounded-lg"
                  >
                    Contact Media Team
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-white border border-[#DDE5E0] rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Advertiser Name</label>
                    <input
                      required
                      value={form.advertiserName}
                      onChange={(e) => setForm({ ...form, advertiserName: e.target.value })}
                      placeholder="Full name"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Organization / Business</label>
                    <input
                      required
                      value={form.organization}
                      onChange={(e) => setForm({ ...form, organization: e.target.value })}
                      placeholder="Company or institution"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Email Address</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@organization.rw"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Phone Number</label>
                    <input
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Campaign Category</label>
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
                    <label className={labelCls}>Banner Headline</label>
                    <input
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g. Digital Marketing Workshop"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Button Label (optional)</label>
                    <input
                      value={form.ctaLabel}
                      onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                      placeholder="Join Now"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Button Link URL (optional)</label>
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
                </div>
                <div>
                  <label className={labelCls}>Banner Image URL (optional — leave blank for gradient banner)</label>
                  <input
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://example.com/banner.jpg"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Campaign Message</label>
                  <textarea
                    required
                    minLength={10}
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Write a clear short message explaining your offer, deadline, and who should respond..."
                    className={inputCls}
                  />
                </div>
                <button type="submit" disabled={loading} className={primaryBtnCls}>
                  {loading ? 'Submitting...' : 'Submit Advertisement Request'}
                </button>
              </form>
            )}
          </div>

          {/* Exact Banner Live Preview */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs font-bold uppercase tracking-wide text-[#0A2B4C] mb-2.5">
              Live Banner Preview
            </p>
            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-[#DDE5E0] bg-gradient-to-r from-[#061B31] via-[#0A2B4C] to-[#0B4D26] min-h-[260px] flex items-center">
              {form.imageUrl.trim() && (
                <>
                  <SmartImage
                    src={form.imageUrl.trim()}
                    alt="Live advertisement banner preview"
                    className="absolute inset-0 w-full h-full object-cover object-top"
                    fallbackTitle="Preview Image"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#061B31]/95 via-[#0A2B4C]/80 to-[#0A2B4C]/30" />
                </>
              )}
              <div className="relative z-10 p-6 sm:p-7">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#86EFAC]">
                  Sponsored · {form.organization || 'Your Organization'}
                </p>
                <p className="mt-2 text-xl sm:text-2xl font-extrabold text-white leading-tight">
                  {form.title || 'Your Banner Headline Appears Here'}
                </p>
                <p className="mt-2.5 text-xs sm:text-sm text-white/90 leading-relaxed line-clamp-3">
                  {form.description ||
                    'Type your headline, message, and optional image URL to preview the exact sliding banner.'}
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#1B7A3D] rounded-lg">
                    {form.ctaLabel || 'Join Now'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-white/12 border border-white/30 rounded-lg">
                    Contact
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Contact Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="bg-[#0A2B4C] text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold">Need Help Launching Your Campaign?</h2>
            <div className="mt-2 flex flex-wrap gap-5 text-xs text-white/85">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#4ADE80]" />
                {settings?.contactPhone || '+250 788 000 142'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#4ADE80]" />
                {settings?.contactEmail || 'info@dyeoths.rw'}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#0A2B4C] bg-white hover:bg-[#F4F7F5] rounded-lg whitespace-nowrap"
            >
              Contact Desk
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#1B7A3D] hover:bg-[#156632] rounded-lg whitespace-nowrap"
            >
              Join Network
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
