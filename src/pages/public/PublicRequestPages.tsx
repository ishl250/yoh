import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { IMAGES, type Advertisement, type Opportunity, type Sector, type WebsiteSettings } from '../../types';
import { SmartImage, inputCls, labelCls, navyBtnCls, primaryBtnCls } from '../../components/common/UI';

function ReferenceConfirmation({ referenceNumber, message }: { referenceNumber: string; message: string }) {
  return (
    <div className="bg-[#E8F5EC] border border-[#C4E4CE] rounded-xl p-8 text-center">
      <CheckCircle2 className="w-10 h-10 text-[#1B7A3D] mx-auto mb-3" />
      <h2 className="text-xl font-bold text-[#0A2B4C]">Submission Received</h2>
      <p className="text-sm text-[#0B4D26] mt-2">{message}</p>
      <p className="mt-4 text-xs text-[#5B6B7A]">Reference Number</p>
      <p className="text-lg font-mono font-bold text-[#0A2B4C] mt-0.5 tabular-nums">{referenceNumber}</p>
    </div>
  );
}

export function RequestEmployeesPage() {
  const { showToast } = useToast();
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    contactName: '',
    organizationName: '',
    organizationType: 'Private Company',
    phone: '+250 ',
    email: '',
    jobTitle: '',
    positionsNeeded: 1,
    qualifications: '',
    skills: '',
    description: '',
    employmentType: 'Full-Time',
    location: 'Musanze District',
    sectorId: '',
    deadline: '2027-02-28',
  });

  useEffect(() => {
    apiRequest<Sector[]>('/sectors').then((list) => setSectors(list.filter((s) => s.active))).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ referenceNumber: string }>('/employer-requests', {
        method: 'POST',
        body: { ...form, sectorId: form.sectorId || undefined },
      });
      setSubmittedRef(res.referenceNumber);
      showToast(`Employer request ${res.referenceNumber} submitted.`);
    } catch (err: any) {
      showToast(err.message || 'Unable to submit request.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#0A2B4C] tracking-tight">Request Employees</h1>
        <p className="text-sm text-[#5B6B7A] mt-1">
          Connect your organization with qualified, talented and motivated young professionals. No account required.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        {[
          '01. Fill in the request form',
          '02. Our team reviews your request',
          '03. Approved opportunities are published',
          '04. Qualified youth apply',
        ].map((step) => (
          <div key={step} className="bg-white border border-[#DDE5E0] rounded-lg p-4 text-xs font-semibold text-[#0A2B4C]">
            {step}
          </div>
        ))}
      </div>

      {submittedRef ? (
        <ReferenceConfirmation
          referenceNumber={submittedRef}
          message="Our district employment team will verify your hiring request and publish it as an official opportunity."
        />
      ) : (
        <form onSubmit={handleSubmit} className="bg-white border border-[#DDE5E0] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Contact Person Name</label>
              <input required value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Organization Name</label>
              <input required value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Organization Type</label>
              <select value={form.organizationType} onChange={(e) => setForm({ ...form, organizationType: e.target.value })} className={inputCls}>
                <option>Private Company</option>
                <option>NGO / Non-Profit</option>
                <option>Government Institution</option>
                <option>Cooperative</option>
                <option>Private Healthcare</option>
                <option>Hospitality / Tourism</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Email Address</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Phone Number</label>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Job Title</label>
              <input required value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Number of Employees Needed</label>
              <input type="number" min={1} max={200} required value={form.positionsNeeded} onChange={(e) => setForm({ ...form, positionsNeeded: Number(e.target.value) })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Employment Type</label>
              <select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} className={inputCls}>
                <option>Full-Time</option>
                <option>Part-Time</option>
                <option>Internship</option>
                <option>Contract</option>
                <option>Temporary</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Location</label>
              <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Preferred Sector (optional)</label>
              <select value={form.sectorId} onChange={(e) => setForm({ ...form, sectorId: e.target.value })} className={inputCls}>
                <option value="">District-Wide</option>
                {sectors.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} Sector</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Required Qualifications</label>
              <input required value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} placeholder="e.g. TVET A1 or Bachelor in IT" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Application Deadline</label>
              <input type="date" required value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Required Skills</label>
            <input required value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="e.g. Networking, Excel, Customer Service" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Job Description</label>
            <textarea required minLength={10} rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" disabled={loading} className={primaryBtnCls}>
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      )}
    </div>
  );
}

export function BecomePartnerPage() {
  const { showToast } = useToast();
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    organizationName: '',
    contactPerson: '',
    organizationType: 'NGO Partner',
    website: '',
    email: '',
    phone: '+250 ',
    category: 'NGO Partner',
    message: '',
    supportingDocName: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ referenceNumber: string }>('/partnership-requests', {
        method: 'POST',
        body: form,
      });
      setSubmittedRef(res.referenceNumber);
      showToast(`Partnership request ${res.referenceNumber} submitted.`);
    } catch (err: any) {
      showToast(err.message || 'Unable to submit request.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-[#0A2B4C] tracking-tight">Become a Partner</h1>
      <p className="text-sm text-[#5B6B7A] mt-1 mb-8">
        Partner with us to empower youth through employment, education and professional development.
      </p>

      {submittedRef ? (
        <ReferenceConfirmation
          referenceNumber={submittedRef}
          message="Your partnership proposal has been routed to the District Super Admin team for review and MOU follow-up."
        />
      ) : (
        <form onSubmit={handleSubmit} className="bg-white border border-[#DDE5E0] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Organization Name</label>
              <input required value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Contact Person</label>
              <input required value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Partnership Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, organizationType: e.target.value })} className={inputCls}>
                <option>NGO Partner</option>
                <option>Private Company</option>
                <option>Training Institution</option>
                <option>Government Institution</option>
                <option>Development Partner</option>
                <option>University / School</option>
                <option>Community Organization</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Website (optional)</label>
              <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Email Address</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Phone Number</label>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Supporting Document Reference (optional)</label>
            <input value={form.supportingDocName} onChange={(e) => setForm({ ...form, supportingDocName: e.target.value })} placeholder="e.g. Organization_Profile_2027.pdf" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Partnership Proposal Message</label>
            <textarea required minLength={10} rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" disabled={loading} className={primaryBtnCls}>
            {loading ? 'Submitting...' : 'Submit Partnership Request'}
          </button>
        </form>
      )}
    </div>
  );
}

export function AdvertisePage() {
  const { showToast } = useToast();
  const [liveAds, setLiveAds] = useState<Advertisement[]>([]);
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
    startDate: '2027-01-05',
    endDate: '2027-02-28',
  });

  useEffect(() => {
    apiRequest<Advertisement[]>('/advertisements').then(setLiveAds).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ referenceNumber: string }>('/advertisement-requests', {
        method: 'POST',
        body: { ...form, imageUrl: form.imageUrl || undefined },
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold text-[#0A2B4C] tracking-tight">Advertise With Us</h1>
        <p className="text-sm text-[#5B6B7A] mt-1">
          Reach ambitious young professionals, students and graduates through our opportunities network. Expired promotions deactivate automatically.
        </p>
      </div>

      {liveAds.length > 0 && (
        <section>
          <h2 className="text-base font-bold text-[#0A2B4C] mb-3">Currently Active Promotions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {liveAds.map((ad) => (
              <div key={ad.id} className="bg-white border border-[#DDE5E0] rounded-xl p-5 flex gap-4">
                {ad.imageUrl && (
                  <div className="w-24 h-20 rounded-lg overflow-hidden shrink-0 border border-[#DDE5E0]">
                    <SmartImage src={ad.imageUrl} alt={ad.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div>
                  <p className="text-[11px] text-[#5B6B7A]">{ad.category} · Valid until {ad.endDate}</p>
                  <p className="text-sm font-bold text-[#0A2B4C] mt-0.5">{ad.title}</p>
                  <p className="text-xs text-[#5B6B7A] mt-1">{ad.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {submittedRef ? (
        <ReferenceConfirmation
          referenceNumber={submittedRef}
          message="Administrators will review your campaign copy and schedule before publishing it on the hub."
        />
      ) : (
        <form onSubmit={handleSubmit} className="bg-white border border-[#DDE5E0] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Advertiser Name</label>
              <input required value={form.advertiserName} onChange={(e) => setForm({ ...form, advertiserName: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Organization</label>
              <input required value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Email</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Phone</label>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Advertisement Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                <option>Job Advertisement</option>
                <option>Training Advertisement</option>
                <option>Event Advertisement</option>
                <option>Business Advertisement</option>
                <option>Service Advertisement</option>
                <option>Educational Advertisement</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Advertisement Title</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Start Date</label>
              <input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>End Date</label>
              <input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Banner Image URL (optional)</label>
            <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <textarea required minLength={10} rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" disabled={loading} className={primaryBtnCls}>
            {loading ? 'Submitting...' : 'Submit Advertisement Request'}
          </button>
        </form>
      )}
    </div>
  );
}

export function EntrepreneurshipPage() {
  const [grants, setGrants] = useState<Opportunity[]>([]);

  useEffect(() => {
    apiRequest<Opportunity[]>('/opportunities?category=Business%20Grants')
      .then((list) => setGrants(list || []))
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <h1 className="text-3xl font-extrabold text-[#0A2B4C] tracking-tight">Youth Entrepreneurship Hub</h1>
          <p className="text-sm text-[#5B6B7A] mt-3 leading-relaxed">
            Access micro-enterprise grants, agribusiness cooperative advisory, digital bookkeeping workshops, and founder mentorship tailored for young innovators in Musanze District.
          </p>
          <div className="mt-6 flex gap-3">
            <Link to="/opportunities?category=Business%20Grants" className={primaryBtnCls}>
              Explore Business Grants
            </Link>
            <Link to="/mentorship" className={navyBtnCls}>
              Meet Business Mentors
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#DDE5E0] min-h-[260px]">
          <SmartImage
            src={IMAGES.entrepreneurship}
            alt="Young Rwandan entrepreneurs examining coffee cooperative inventory"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#0A2B4C]">Open Grants & Funding</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {grants.map((g) => (
            <div key={g.id} className="bg-white border border-[#DDE5E0] rounded-xl p-6">
              <p className="text-xs text-[#5B6B7A]">{g.sectorName} · Deadline: {g.deadline}</p>
              <h3 className="text-lg font-bold text-[#0A2B4C] mt-1">{g.title}</h3>
              <p className="text-sm text-[#5B6B7A] mt-2">{g.description}</p>
              <Link to={`/opportunities/${g.id}`} className="inline-block mt-4 text-xs font-semibold text-[#0B4D26]">
                View Grant Details →
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    apiRequest<WebsiteSettings>('/settings').then(setSettings).catch(() => {});
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-[#0A2B4C] tracking-tight mb-2">Contact District Office</h1>
      <p className="text-sm text-[#5B6B7A] mb-8">
        Reach the Murambi Youth Opportunity Network and Musanze District youth employment desk.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5 bg-white border border-[#DDE5E0] rounded-xl p-6 space-y-4 text-sm">
          <div>
            <p className="text-xs text-[#5B6B7A]">Office Address</p>
            <p className="font-medium text-[#1F2937] mt-0.5">{settings?.contactAddress || 'Musanze District Office, Muhoza Sector, Rwanda'}</p>
          </div>
          <div>
            <p className="text-xs text-[#5B6B7A]">Email</p>
            <p className="font-medium text-[#1F2937] mt-0.5">{settings?.contactEmail || 'info@dyeoths.rw'}</p>
          </div>
          <div>
            <p className="text-xs text-[#5B6B7A]">Phone</p>
            <p className="font-medium text-[#1F2937] tabular-nums mt-0.5">{settings?.contactPhone || '+250 788 000 142'}</p>
          </div>
          <div>
            <p className="text-xs text-[#5B6B7A]">Office Hours</p>
            <p className="font-medium text-[#1F2937] mt-0.5">{settings?.officeHours || 'Mon – Fri · 08:00 – 17:00 CAT'}</p>
          </div>
        </div>
        <div className="md:col-span-7 bg-white border border-[#DDE5E0] rounded-xl p-6">
          {sent ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="w-8 h-8 text-[#1B7A3D] mx-auto mb-2" />
              <p className="text-base font-bold text-[#0A2B4C]">Inquiry Recorded</p>
              <p className="text-sm text-[#5B6B7A] mt-1">Our sector coordinators respond within 2 business days.</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
                showToast('Message received by Musanze District desk.');
              }}
              className="space-y-4"
            >
              <div>
                <label className={labelCls}>Your Name</label>
                <input required className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Email Address</label>
                <input type="email" required className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Subject</label>
                <input required className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Message</label>
                <textarea required rows={4} className={inputCls} />
              </div>
              <button type="submit" className={navyBtnCls}>Send Message</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
