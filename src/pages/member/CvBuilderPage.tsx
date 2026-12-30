import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Copy, Download, Plus, Save, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';
import { exportCvToPdf } from '../../services/pdf';
import type { CVDocument, CvTemplateId } from '../../types';
import { EmptyState, inputCls, labelCls, navyBtnCls, outlineBtnCls, primaryBtnCls } from '../../components/common/UI';

const STEPS = [
  'Personal Info',
  'Summary',
  'Education',
  'Experience',
  'Skills',
  'Certifications',
  'Languages',
  'Projects',
  'References',
  'Final Review',
];

const TEMPLATES: Array<{ id: CvTemplateId; name: string; desc: string }> = [
  { id: 'modern', name: 'Modern Professional', desc: 'Dark navy header with bright green accent rule.' },
  { id: 'minimalist', name: 'Minimalist', desc: 'Clean typographic layout ideal for corporate roles.' },
  { id: 'academic', name: 'Academic', desc: 'Structured format prioritizing education and research.' },
  { id: 'technical', name: 'Technical / IT', desc: 'Highlights skills, GitHub links, and engineering projects.' },
];

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

function createEmptyCv(fullName = '', email = '', phone = '', location = 'Musanze, Rwanda'): CVDocument {
  return {
    id: '',
    title: 'My Professional CV',
    template: 'modern',
    personalInfo: {
      fullName: fullName || 'Uwingabire Emmanuel',
      professionalTitle: fullName ? '' : 'IT Support Specialist',
      phone: phone || '+250 788 000 000',
      email: email || 'emmanuel.u@example.rw',
      location,
      linkedIn: '',
      portfolio: '',
      github: '',
      website: '',
    },
    summary: fullName
      ? ''
      : 'Dedicated TVET Software Development graduate focused on workstation support, local area networking, and practical digital solutions.',
    education: fullName
      ? []
      : [
          {
            id: uid(),
            institution: 'IPRC Musanze',
            qualification: 'Advanced Diploma (TVET)',
            fieldOfStudy: 'Software Development',
            startYear: '2022',
            endYear: '2025',
            description: 'Web development, database fundamentals, and Linux system administration.',
          },
        ],
    experience: [],
    skills: fullName ? [] : [{ id: uid(), name: 'Network Troubleshooting', level: 'Advanced' }],
    certifications: [],
    languages: [{ id: uid(), name: 'Kinyarwanda', proficiency: 'Native' }],
    projects: [],
    references: [],
  };
}

function CvLivePreview({ cv }: { cv: CVDocument }) {
  const isDarkHeader = cv.template === 'modern' || cv.template === 'technical';
  const isAcademic = cv.template === 'academic';

  return (
    <div className="bg-white border border-[#DDE5E0] rounded-xl overflow-hidden shadow-sm text-[#1F2937] text-[12.5px] leading-relaxed">
      {isDarkHeader ? (
        <div
          className={`px-7 py-6 text-white ${
            cv.template === 'technical' ? 'bg-[#061B31]' : 'bg-[#0A2B4C]'
          } border-b-4 border-[#1B7A3D]`}
        >
          <h2 className="text-2xl font-extrabold tracking-tight">{cv.personalInfo.fullName || 'Your Name'}</h2>
          <p className="text-sm text-white/85 font-medium mt-0.5">{cv.personalInfo.professionalTitle || 'Professional Title'}</p>
          <p className="text-[11px] text-white/75 mt-2">
            {[cv.personalInfo.email, cv.personalInfo.phone, cv.personalInfo.location].filter(Boolean).join(' · ')}
          </p>
          {[cv.personalInfo.linkedIn, cv.personalInfo.github, cv.personalInfo.portfolio].some(Boolean) && (
            <p className="text-[11px] text-[#86EFAC] mt-1">
              {[cv.personalInfo.linkedIn, cv.personalInfo.github, cv.personalInfo.portfolio].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      ) : (
        <div className={`px-7 pt-7 pb-4 border-b ${isAcademic ? 'border-[#0A2B4C]' : 'border-[#C9D5CE]'}`}>
          <h2 className={`text-2xl font-bold text-[#0A2B4C] ${isAcademic ? 'text-center' : ''}`}>
            {cv.personalInfo.fullName || 'Your Name'}
          </h2>
          <p className={`text-sm text-[#5B6B7A] mt-0.5 ${isAcademic ? 'text-center' : ''}`}>
            {cv.personalInfo.professionalTitle || 'Professional Title'}
          </p>
          <p className={`text-[11px] text-[#5B6B7A] mt-2 ${isAcademic ? 'text-center' : ''}`}>
            {[cv.personalInfo.email, cv.personalInfo.phone, cv.personalInfo.location, cv.personalInfo.linkedIn]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      )}

      <div className="px-7 py-6 space-y-5">
        {cv.summary && (
          <section>
            <h3 className="text-[11px] font-bold tracking-wider uppercase text-[#0A2B4C] border-b border-[#DDE5E0] pb-1 mb-2">
              Professional Summary
            </h3>
            <p className="text-[#374151]">{cv.summary}</p>
          </section>
        )}

        {isAcademic && cv.education.length > 0 && (
          <section>
            <h3 className="text-[11px] font-bold tracking-wider uppercase text-[#0A2B4C] border-b border-[#DDE5E0] pb-1 mb-2">
              Education
            </h3>
            <div className="space-y-2.5">
              {cv.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex justify-between gap-2">
                    <p className="font-bold text-[#1F2937]">{edu.qualification} — {edu.fieldOfStudy}</p>
                    <p className="text-[11px] text-[#5B6B7A] tabular-nums shrink-0">{edu.startYear} – {edu.endYear}</p>
                  </div>
                  <p className="text-[#5B6B7A] text-[11.5px]">{edu.institution}</p>
                  {edu.description && <p className="text-[#374151] mt-0.5">{edu.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {cv.experience.length > 0 && (
          <section>
            <h3 className="text-[11px] font-bold tracking-wider uppercase text-[#0A2B4C] border-b border-[#DDE5E0] pb-1 mb-2">
              Work Experience
            </h3>
            <div className="space-y-3">
              {cv.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between gap-2">
                    <p className="font-bold text-[#1F2937]">{exp.position} · {exp.organization}</p>
                    <p className="text-[11px] text-[#5B6B7A] tabular-nums shrink-0">{exp.startDate} – {exp.endDate || 'Present'}</p>
                  </div>
                  {exp.responsibilities && <p className="text-[#374151] mt-1">{exp.responsibilities}</p>}
                  {exp.achievements && <p className="text-[#0B4D26] mt-0.5 text-[11.5px]">Achievement: {exp.achievements}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {!isAcademic && cv.education.length > 0 && (
          <section>
            <h3 className="text-[11px] font-bold tracking-wider uppercase text-[#0A2B4C] border-b border-[#DDE5E0] pb-1 mb-2">
              Education
            </h3>
            <div className="space-y-2.5">
              {cv.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex justify-between gap-2">
                    <p className="font-bold text-[#1F2937]">{edu.qualification} — {edu.fieldOfStudy}</p>
                    <p className="text-[11px] text-[#5B6B7A] tabular-nums shrink-0">{edu.startYear} – {edu.endYear}</p>
                  </div>
                  <p className="text-[#5B6B7A] text-[11.5px]">{edu.institution}</p>
                  {edu.description && <p className="text-[#374151] mt-0.5">{edu.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {cv.skills.length > 0 && (
          <section>
            <h3 className="text-[11px] font-bold tracking-wider uppercase text-[#0A2B4C] border-b border-[#DDE5E0] pb-1 mb-2">
              Skills
            </h3>
            <p className="text-[#374151]">
              {cv.skills.map((s) => `${s.name} (${s.level})`).join(' · ')}
            </p>
          </section>
        )}

        {cv.projects.length > 0 && (
          <section>
            <h3 className="text-[11px] font-bold tracking-wider uppercase text-[#0A2B4C] border-b border-[#DDE5E0] pb-1 mb-2">
              Projects
            </h3>
            <div className="space-y-2">
              {cv.projects.map((p) => (
                <div key={p.id}>
                  <p className="font-bold text-[#1F2937]">
                    {p.title} {p.role ? `— ${p.role}` : ''}
                  </p>
                  <p className="text-[#374151]">{p.description}</p>
                  {p.link && <p className="text-[11px] text-[#0A2B4C] font-mono">{p.link}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {cv.certifications.length > 0 && (
          <section>
            <h3 className="text-[11px] font-bold tracking-wider uppercase text-[#0A2B4C] border-b border-[#DDE5E0] pb-1 mb-2">
              Certifications
            </h3>
            <ul className="space-y-1 text-[#374151]">
              {cv.certifications.map((c) => (
                <li key={c.id}>{c.name} — {c.issuer} ({c.year})</li>
              ))}
            </ul>
          </section>
        )}

        {cv.languages.length > 0 && (
          <section>
            <h3 className="text-[11px] font-bold tracking-wider uppercase text-[#0A2B4C] border-b border-[#DDE5E0] pb-1 mb-2">
              Languages
            </h3>
            <p className="text-[#374151]">
              {cv.languages.map((l) => `${l.name}: ${l.proficiency}`).join(' · ')}
            </p>
          </section>
        )}

        {cv.references.length > 0 && (
          <section>
            <h3 className="text-[11px] font-bold tracking-wider uppercase text-[#0A2B4C] border-b border-[#DDE5E0] pb-1 mb-2">
              References
            </h3>
            <div className="space-y-1.5 text-[#374151]">
              {cv.references.map((r) => (
                <p key={r.id}>
                  <span className="font-semibold">{r.name}</span> — {r.title}, {r.organization} · {r.contact}
                </p>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export function CvBuilderPage({ standalone = false }: { standalone?: boolean }) {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('id');

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [cv, setCv] = useState<CVDocument>(() =>
    createEmptyCv(
      user?.fullName || '',
      user?.email || '',
      user?.phone || '',
      profile?.location || 'Musanze, Rwanda'
    )
  );

  useEffect(() => {
    if (editId && user) {
      apiRequest<CVDocument[]>('/cvs')
        .then((list) => {
          const found = list.find((c) => c.id === editId);
          if (found) setCv(found);
        })
        .catch(() => {});
    } else if (user && !cv.id) {
      setCv((prev) => ({
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          location: profile?.location || prev.personalInfo.location,
          professionalTitle: profile?.professionalTitle || prev.personalInfo.professionalTitle,
        },
        summary: profile?.summary || prev.summary,
      }));
    }
  }, [editId, user]);

  const handleSave = async () => {
    if (!user) {
      showToast('Sign in to save your CV to your account. You can still download PDF now.', 'info');
      return;
    }
    setSaving(true);
    try {
      if (cv.id) {
        const updated = await apiRequest<CVDocument>(`/cvs/${cv.id}`, {
          method: 'PUT',
          body: cv,
        });
        setCv(updated);
        showToast('CV updated and saved.');
      } else {
        const created = await apiRequest<CVDocument>('/cvs', {
          method: 'POST',
          body: cv,
        });
        setCv(created);
        showToast('CV saved to My CVs.');
      }
    } catch (err: any) {
      showToast(err.message || 'Unable to save CV.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = () => {
    exportCvToPdf(cv);
    showToast(`Downloaded ${cv.title}.pdf`);
  };

  return (
    <div className={standalone ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10' : ''}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2B4C] tracking-tight">
            CV Builder — Create a Professional CV in Minutes
          </h1>
          <p className="text-sm text-[#5B6B7A] mt-1">
            Edit on the left, review live updates on the right, pick from 4 templates, and export directly to PDF.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button type="button" onClick={handleSave} disabled={saving} className={navyBtnCls}>
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : user ? 'Save CV' : 'Sign In to Save'}
          </button>
          <button type="button" onClick={handleDownloadPdf} className={primaryBtnCls}>
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Step selector */}
      <div className="flex flex-wrap gap-1.5 mb-6 bg-white border border-[#DDE5E0] rounded-xl p-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap transition-colors ${
              step === idx ? 'bg-[#0A2B4C] text-white' : 'text-[#5B6B7A] hover:bg-[#F4F7F5] hover:text-[#0A2B4C]'
            }`}
          >
            {idx + 1}. {label}
          </button>
        ))}
      </div>

      {/* Split screen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white border border-[#DDE5E0] rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#DDE5E0]">
            <div>
              <label className={labelCls}>CV Document Name</label>
              <input
                value={cv.title}
                onChange={(e) => setCv({ ...cv, title: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Template</label>
              <select
                value={cv.template}
                onChange={(e) => setCv({ ...cv, template: e.target.value as CvTemplateId })}
                className={inputCls}
              >
                {TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>

          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-[#0A2B4C]">Personal Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input value={cv.personalInfo.fullName} onChange={(e) => setCv({ ...cv, personalInfo: { ...cv.personalInfo, fullName: e.target.value } })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Professional Title</label>
                  <input value={cv.personalInfo.professionalTitle} onChange={(e) => setCv({ ...cv, personalInfo: { ...cv.personalInfo, professionalTitle: e.target.value } })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Phone</label>
                  <input value={cv.personalInfo.phone} onChange={(e) => setCv({ ...cv, personalInfo: { ...cv.personalInfo, phone: e.target.value } })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Email</label>
                  <input value={cv.personalInfo.email} onChange={(e) => setCv({ ...cv, personalInfo: { ...cv.personalInfo, email: e.target.value } })} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Location</label>
                  <input value={cv.personalInfo.location} onChange={(e) => setCv({ ...cv, personalInfo: { ...cv.personalInfo, location: e.target.value } })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>LinkedIn</label>
                  <input value={cv.personalInfo.linkedIn || ''} onChange={(e) => setCv({ ...cv, personalInfo: { ...cv.personalInfo, linkedIn: e.target.value } })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>GitHub</label>
                  <input value={cv.personalInfo.github || ''} onChange={(e) => setCv({ ...cv, personalInfo: { ...cv.personalInfo, github: e.target.value } })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Portfolio</label>
                  <input value={cv.personalInfo.portfolio || ''} onChange={(e) => setCv({ ...cv, personalInfo: { ...cv.personalInfo, portfolio: e.target.value } })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Website</label>
                  <input value={cv.personalInfo.website || ''} onChange={(e) => setCv({ ...cv, personalInfo: { ...cv.personalInfo, website: e.target.value } })} className={inputCls} />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              <h2 className="text-base font-bold text-[#0A2B4C]">Professional Summary</h2>
              <textarea
                rows={5}
                value={cv.summary}
                onChange={(e) => setCv({ ...cv, summary: e.target.value })}
                placeholder="Write a concise 2–4 sentence summary of your training, strengths, and career direction."
                className={inputCls}
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0A2B4C]">Education</h2>
                <button
                  type="button"
                  onClick={() =>
                    setCv({
                      ...cv,
                      education: [
                        ...cv.education,
                        { id: uid(), institution: '', qualification: '', fieldOfStudy: '', startYear: '', endYear: '', description: '' },
                      ],
                    })
                  }
                  className={outlineBtnCls}
                >
                  <Plus className="w-4 h-4" /> Add Education
                </button>
              </div>
              {cv.education.map((edu, idx) => (
                <div key={edu.id} className="p-4 bg-[#F4F7F5] rounded-lg space-y-3 border border-[#DDE5E0]">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-[#0A2B4C]">Record {idx + 1}</span>
                    <button type="button" onClick={() => setCv({ ...cv, education: cv.education.filter((e) => e.id !== edu.id) })} className="text-[#DC2626]"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input placeholder="Institution" value={edu.institution} onChange={(e) => setCv({ ...cv, education: cv.education.map((x) => x.id === edu.id ? { ...x, institution: e.target.value } : x) })} className={inputCls} />
                    <input placeholder="Qualification" value={edu.qualification} onChange={(e) => setCv({ ...cv, education: cv.education.map((x) => x.id === edu.id ? { ...x, qualification: e.target.value } : x) })} className={inputCls} />
                    <input placeholder="Field of Study" value={edu.fieldOfStudy} onChange={(e) => setCv({ ...cv, education: cv.education.map((x) => x.id === edu.id ? { ...x, fieldOfStudy: e.target.value } : x) })} className={inputCls} />
                    <div className="grid grid-cols-2 gap-2">
                      <input placeholder="Start" value={edu.startYear} onChange={(e) => setCv({ ...cv, education: cv.education.map((x) => x.id === edu.id ? { ...x, startYear: e.target.value } : x) })} className={inputCls} />
                      <input placeholder="End" value={edu.endYear} onChange={(e) => setCv({ ...cv, education: cv.education.map((x) => x.id === edu.id ? { ...x, endYear: e.target.value } : x) })} className={inputCls} />
                    </div>
                  </div>
                  <textarea rows={2} placeholder="Description / Highlights" value={edu.description} onChange={(e) => setCv({ ...cv, education: cv.education.map((x) => x.id === edu.id ? { ...x, description: e.target.value } : x) })} className={inputCls} />
                </div>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0A2B4C]">Work Experience</h2>
                <button
                  type="button"
                  onClick={() =>
                    setCv({
                      ...cv,
                      experience: [
                        ...cv.experience,
                        { id: uid(), organization: '', position: '', employmentType: 'Full-Time', startDate: '', endDate: '', responsibilities: '', achievements: '' },
                      ],
                    })
                  }
                  className={outlineBtnCls}
                >
                  <Plus className="w-4 h-4" /> Add Experience
                </button>
              </div>
              {cv.experience.map((exp, idx) => (
                <div key={exp.id} className="p-4 bg-[#F4F7F5] rounded-lg space-y-3 border border-[#DDE5E0]">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-[#0A2B4C]">Role {idx + 1}</span>
                    <button type="button" onClick={() => setCv({ ...cv, experience: cv.experience.filter((e) => e.id !== exp.id) })} className="text-[#DC2626]"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input placeholder="Organization" value={exp.organization} onChange={(e) => setCv({ ...cv, experience: cv.experience.map((x) => x.id === exp.id ? { ...x, organization: e.target.value } : x) })} className={inputCls} />
                    <input placeholder="Position" value={exp.position} onChange={(e) => setCv({ ...cv, experience: cv.experience.map((x) => x.id === exp.id ? { ...x, position: e.target.value } : x) })} className={inputCls} />
                    <input placeholder="Start Date (e.g. June 2024)" value={exp.startDate} onChange={(e) => setCv({ ...cv, experience: cv.experience.map((x) => x.id === exp.id ? { ...x, startDate: e.target.value } : x) })} className={inputCls} />
                    <input placeholder="End Date / Present" value={exp.endDate} onChange={(e) => setCv({ ...cv, experience: cv.experience.map((x) => x.id === exp.id ? { ...x, endDate: e.target.value } : x) })} className={inputCls} />
                  </div>
                  <textarea rows={2} placeholder="Responsibilities" value={exp.responsibilities} onChange={(e) => setCv({ ...cv, experience: cv.experience.map((x) => x.id === exp.id ? { ...x, responsibilities: e.target.value } : x) })} className={inputCls} />
                  <input placeholder="Key Achievement" value={exp.achievements} onChange={(e) => setCv({ ...cv, experience: cv.experience.map((x) => x.id === exp.id ? { ...x, achievements: e.target.value } : x) })} className={inputCls} />
                </div>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0A2B4C]">Skills</h2>
                <button
                  type="button"
                  onClick={() => setCv({ ...cv, skills: [...cv.skills, { id: uid(), name: '', level: 'Intermediate' }] })}
                  className={outlineBtnCls}
                >
                  <Plus className="w-4 h-4" /> Add Skill
                </button>
              </div>
              {cv.skills.map((s) => (
                <div key={s.id} className="flex gap-2 items-center">
                  <input placeholder="Skill name" value={s.name} onChange={(e) => setCv({ ...cv, skills: cv.skills.map((x) => x.id === s.id ? { ...x, name: e.target.value } : x) })} className={inputCls} />
                  <select value={s.level} onChange={(e) => setCv({ ...cv, skills: cv.skills.map((x) => x.id === s.id ? { ...x, level: e.target.value as any } : x) })} className="px-3 py-2.5 text-sm bg-white border border-[#DDE5E0] rounded-lg">
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                    <option>Expert</option>
                  </select>
                  <button type="button" onClick={() => setCv({ ...cv, skills: cv.skills.filter((x) => x.id !== s.id) })} className="p-2 text-[#DC2626]"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0A2B4C]">Certifications</h2>
                <button type="button" onClick={() => setCv({ ...cv, certifications: [...cv.certifications, { id: uid(), name: '', issuer: '', year: '' }] })} className={outlineBtnCls}>
                  <Plus className="w-4 h-4" /> Add Certification
                </button>
              </div>
              {cv.certifications.map((c) => (
                <div key={c.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input placeholder="Certificate Name" value={c.name} onChange={(e) => setCv({ ...cv, certifications: cv.certifications.map((x) => x.id === c.id ? { ...x, name: e.target.value } : x) })} className={`${inputCls} sm:col-span-5`} />
                  <input placeholder="Issuer" value={c.issuer} onChange={(e) => setCv({ ...cv, certifications: cv.certifications.map((x) => x.id === c.id ? { ...x, issuer: e.target.value } : x) })} className={`${inputCls} sm:col-span-4`} />
                  <input placeholder="Year" value={c.year} onChange={(e) => setCv({ ...cv, certifications: cv.certifications.map((x) => x.id === c.id ? { ...x, year: e.target.value } : x) })} className={`${inputCls} sm:col-span-2`} />
                  <button type="button" onClick={() => setCv({ ...cv, certifications: cv.certifications.filter((x) => x.id !== c.id) })} className="text-[#DC2626] flex justify-center"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0A2B4C]">Languages</h2>
                <button type="button" onClick={() => setCv({ ...cv, languages: [...cv.languages, { id: uid(), name: '', proficiency: 'Professional' }] })} className={outlineBtnCls}>
                  <Plus className="w-4 h-4" /> Add Language
                </button>
              </div>
              {cv.languages.map((l) => (
                <div key={l.id} className="flex gap-2 items-center">
                  <input placeholder="Language" value={l.name} onChange={(e) => setCv({ ...cv, languages: cv.languages.map((x) => x.id === l.id ? { ...x, name: e.target.value } : x) })} className={inputCls} />
                  <input placeholder="Proficiency" value={l.proficiency} onChange={(e) => setCv({ ...cv, languages: cv.languages.map((x) => x.id === l.id ? { ...x, proficiency: e.target.value } : x) })} className={inputCls} />
                  <button type="button" onClick={() => setCv({ ...cv, languages: cv.languages.filter((x) => x.id !== l.id) })} className="p-2 text-[#DC2626]"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0A2B4C]">Projects</h2>
                <button type="button" onClick={() => setCv({ ...cv, projects: [...cv.projects, { id: uid(), title: '', role: '', link: '', description: '' }] })} className={outlineBtnCls}>
                  <Plus className="w-4 h-4" /> Add Project
                </button>
              </div>
              {cv.projects.map((p) => (
                <div key={p.id} className="p-4 bg-[#F4F7F5] rounded-lg space-y-2 border border-[#DDE5E0]">
                  <div className="flex justify-end">
                    <button type="button" onClick={() => setCv({ ...cv, projects: cv.projects.filter((x) => x.id !== p.id) })} className="text-[#DC2626]"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input placeholder="Project Title" value={p.title} onChange={(e) => setCv({ ...cv, projects: cv.projects.map((x) => x.id === p.id ? { ...x, title: e.target.value } : x) })} className={inputCls} />
                    <input placeholder="Role" value={p.role} onChange={(e) => setCv({ ...cv, projects: cv.projects.map((x) => x.id === p.id ? { ...x, role: e.target.value } : x) })} className={inputCls} />
                  </div>
                  <input placeholder="Link (optional)" value={p.link} onChange={(e) => setCv({ ...cv, projects: cv.projects.map((x) => x.id === p.id ? { ...x, link: e.target.value } : x) })} className={inputCls} />
                  <textarea rows={2} placeholder="Description" value={p.description} onChange={(e) => setCv({ ...cv, projects: cv.projects.map((x) => x.id === p.id ? { ...x, description: e.target.value } : x) })} className={inputCls} />
                </div>
              ))}
            </div>
          )}

          {step === 8 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0A2B4C]">References</h2>
                <button type="button" onClick={() => setCv({ ...cv, references: [...cv.references, { id: uid(), name: '', title: '', organization: '', contact: '' }] })} className={outlineBtnCls}>
                  <Plus className="w-4 h-4" /> Add Reference
                </button>
              </div>
              {cv.references.map((r) => (
                <div key={r.id} className="p-4 bg-[#F4F7F5] rounded-lg space-y-2 border border-[#DDE5E0]">
                  <div className="flex justify-end">
                    <button type="button" onClick={() => setCv({ ...cv, references: cv.references.filter((x) => x.id !== r.id) })} className="text-[#DC2626]"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input placeholder="Full Name" value={r.name} onChange={(e) => setCv({ ...cv, references: cv.references.map((x) => x.id === r.id ? { ...x, name: e.target.value } : x) })} className={inputCls} />
                    <input placeholder="Title" value={r.title} onChange={(e) => setCv({ ...cv, references: cv.references.map((x) => x.id === r.id ? { ...x, title: e.target.value } : x) })} className={inputCls} />
                    <input placeholder="Organization" value={r.organization} onChange={(e) => setCv({ ...cv, references: cv.references.map((x) => x.id === r.id ? { ...x, organization: e.target.value } : x) })} className={inputCls} />
                    <input placeholder="Email or Phone" value={r.contact} onChange={(e) => setCv({ ...cv, references: cv.references.map((x) => x.id === r.id ? { ...x, contact: e.target.value } : x) })} className={inputCls} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 9 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-[#0A2B4C]">Final Review & Template</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCv({ ...cv, template: t.id })}
                    className={`text-left p-3.5 rounded-lg border cursor-pointer transition-colors ${
                      cv.template === t.id ? 'border-[#1B7A3D] bg-[#E8F5EC]' : 'border-[#DDE5E0] hover:border-[#0A2B4C]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#0A2B4C]">{t.name}</p>
                    <p className="text-[11px] text-[#5B6B7A] mt-0.5">{t.desc}</p>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button type="button" onClick={handleSave} disabled={saving} className={navyBtnCls}>
                  <Save className="w-4 h-4" /> Save to Account
                </button>
                <button type="button" onClick={handleDownloadPdf} className={primaryBtnCls}>
                  <Download className="w-4 h-4" /> Export PDF
                </button>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#DDE5E0] flex justify-between">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="px-4 py-2 text-xs font-semibold text-[#0A2B4C] border border-[#DDE5E0] rounded-lg disabled:opacity-40 cursor-pointer"
            >
              Previous Step
            </button>
            <button
              type="button"
              disabled={step === STEPS.length - 1}
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0A2B4C] rounded-lg disabled:opacity-40 cursor-pointer"
            >
              Next Step
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 lg:sticky lg:top-20">
          <div className="mb-2 flex items-center justify-between text-xs text-[#5B6B7A]">
            <span>Live Preview ({TEMPLATES.find((t) => t.id === cv.template)?.name})</span>
            <span>A4 PDF Format</span>
          </div>
          <CvLivePreview cv={cv} />
        </div>
      </div>
    </div>
  );
}

export function MyCvsPage() {
  const { showToast } = useToast();
  const [cvs, setCvs] = useState<CVDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiRequest<CVDocument[]>('/cvs').then(setCvs).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const duplicate = async (id: string) => {
    await apiRequest(`/cvs/${id}/duplicate`, { method: 'POST' });
    showToast('CV duplicated.');
    load();
  };

  const remove = async (id: string) => {
    await apiRequest(`/cvs/${id}`, { method: 'DELETE' });
    showToast('CV deleted.');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">My CVs</h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">Manage, duplicate, edit, and export your saved CV documents.</p>
        </div>
        <Link to="/member/cv-builder" className={primaryBtnCls}>
          <Plus className="w-4 h-4" /> Create New CV
        </Link>
      </div>

      {!loading && cvs.length === 0 ? (
        <EmptyState
          title="No saved CVs yet"
          description="Create your first professional CV with our live split-screen builder and export it as PDF."
          action={<Link to="/member/cv-builder" className={primaryBtnCls}>Open CV Builder</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cvs.map((cv) => (
            <div key={cv.id} className="bg-white border border-[#DDE5E0] rounded-xl p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#5B6B7A] capitalize">Template: {cv.template} · Updated {cv.updatedAt?.slice(0, 10)}</p>
                <h2 className="text-lg font-bold text-[#0A2B4C] mt-1">{cv.title}</h2>
                <p className="text-xs text-[#5B6B7A] mt-1">{cv.personalInfo.fullName} · {cv.personalInfo.professionalTitle}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#DDE5E0] flex flex-wrap gap-2">
                <Link to={`/member/cv-builder?id=${cv.id}`} className={outlineBtnCls}>Edit</Link>
                <button type="button" onClick={() => exportCvToPdf(cv)} className={outlineBtnCls}>
                  <Download className="w-3.5 h-3.5" /> PDF
                </button>
                <button type="button" onClick={() => duplicate(cv.id)} className={outlineBtnCls}>
                  <Copy className="w-3.5 h-3.5" /> Duplicate
                </button>
                <button type="button" onClick={() => remove(cv.id)} className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#DC2626] border border-[#FECACA] rounded-lg cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
