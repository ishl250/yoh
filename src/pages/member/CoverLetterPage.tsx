import React, { useEffect, useState } from 'react';
import { Download, Save, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';
import { exportCoverLetterToPdf } from '../../services/pdf';
import type { CVDocument, CoverLetter } from '../../types';
import { inputCls, labelCls, navyBtnCls, outlineBtnCls, primaryBtnCls } from '../../components/common/UI';

function buildDraftFromFacts(params: {
  template: CoverLetter['template'];
  recipientName: string;
  organizationName: string;
  jobTitle: string;
  opportunityDescription: string;
  senderName: string;
  linkedCv?: CVDocument;
}) {
  const { template, recipientName, organizationName, jobTitle, opportunityDescription, senderName, linkedCv } = params;
  const greeting = `Dear ${recipientName || 'Hiring Committee'},`;
  const cvEducation = linkedCv?.education?.[0]
    ? `${linkedCv.education[0].qualification} in ${linkedCv.education[0].fieldOfStudy} from ${linkedCv.education[0].institution}`
    : '[insert your qualification and institution]';
  const cvSkills = linkedCv?.skills?.length
    ? linkedCv.skills.slice(0, 4).map((s) => s.name).join(', ')
    : '[insert your relevant skills]';
  const cvExp = linkedCv?.experience?.[0]
    ? `During my role as ${linkedCv.experience[0].position} at ${linkedCv.experience[0].organization}, ${linkedCv.experience[0].responsibilities || '[describe your responsibilities]'}`
    : 'I would like to highlight my practical preparation in [describe your relevant project, internship, or academic work].';

  if (template === 'entry-level') {
    return `${greeting}\n\nI am writing to apply for the ${jobTitle || '[Job Title]'} opportunity at ${organizationName || '[Organization Name]'}. With my background holding ${cvEducation}, I am eager to contribute reliably to your team.\n\n${opportunityDescription ? `This opportunity appeals to me because it involves ${opportunityDescription}\n\n` : ''}My core strengths include ${cvSkills}. ${cvExp}\n\nThank you for your time and consideration. I welcome the chance to discuss how I can support ${organizationName || 'your organization'}.\n\nSincerely,\n${senderName || '[Your Full Name]'}`;
  }
  return `${greeting}\n\nPlease accept this letter as my formal application for the ${jobTitle || '[Job Title]'} position at ${organizationName || '[Organization Name]'}. My academic foundation (${cvEducation}) and practical capabilities in ${cvSkills} align closely with the role.\n\n${cvExp}\n\n${opportunityDescription ? `I am particularly motivated by your focus on ${opportunityDescription}\n\n` : ''}Thank you for considering my application. I look forward to hearing from you regarding next steps.\n\nKind regards,\n${senderName || '[Your Full Name]'}`;
}

export function CoverLetterPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [cvs, setCvs] = useState<CVDocument[]>([]);
  const [saved, setSaved] = useState<CoverLetter[]>([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<CoverLetter>({
    id: '',
    title: 'New Cover Letter',
    cvId: '',
    recipientName: 'Hiring Committee',
    recipientTitle: 'Human Resources',
    organizationName: '',
    organizationAddress: 'Musanze District, Rwanda',
    jobTitle: '',
    opportunityDescription: '',
    template: 'formal',
    content: '',
  });

  const load = () => {
    Promise.all([
      apiRequest<CVDocument[]>('/cvs').catch(() => []),
      apiRequest<CoverLetter[]>('/cover-letters').catch(() => []),
    ]).then(([cvList, letterList]) => {
      setCvs(cvList || []);
      setSaved(letterList || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const insertStructuredTemplate = () => {
    const linkedCv = cvs.find((c) => c.id === form.cvId);
    const content = buildDraftFromFacts({
      template: form.template,
      recipientName: form.recipientName,
      organizationName: form.organizationName,
      jobTitle: form.jobTitle,
      opportunityDescription: form.opportunityDescription,
      senderName: user?.fullName || linkedCv?.personalInfo.fullName || '',
      linkedCv,
    });
    setForm((prev) => ({
      ...prev,
      title: prev.jobTitle && prev.organizationName ? `${prev.jobTitle} — ${prev.organizationName}` : prev.title,
      content,
    }));
    showToast('Template drafted strictly from your saved CV facts. Review and edit before saving.');
  };

  const handleSave = async () => {
    if (!form.organizationName || !form.jobTitle || !form.content.trim()) {
      showToast('Enter organization name, job title, and letter content before saving.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (form.id) {
        await apiRequest(`/cover-letters/${form.id}`, { method: 'PUT', body: form });
        showToast('Cover letter updated.');
      } else {
        const created = await apiRequest<CoverLetter>('/cover-letters', { method: 'POST', body: form });
        setForm(created);
        showToast('Cover letter saved.');
      }
      load();
    } catch (err: any) {
      showToast(err.message || 'Unable to save cover letter.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    await apiRequest(`/cover-letters/${id}`, { method: 'DELETE' });
    showToast('Cover letter deleted.');
    if (form.id === id) setForm({ ...form, id: '' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A2B4C]">Cover Letter Studio</h1>
          <p className="text-sm text-[#5B6B7A] mt-0.5">
            Draft truthful, role-specific cover letters directly from your saved CVs without invented qualifications.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleSave} disabled={saving} className={navyBtnCls}>
            <Save className="w-4 h-4" /> Save Letter
          </button>
          <button
            type="button"
            onClick={() => exportCoverLetterToPdf(form, user?.fullName, `${user?.email || ''} · ${user?.phone || ''}`)}
            className={primaryBtnCls}
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#DDE5E0] rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Link Existing CV</label>
              <select value={form.cvId || ''} onChange={(e) => setForm({ ...form, cvId: e.target.value })} className={inputCls}>
                <option value="">Select CV (optional)</option>
                {cvs.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Template Style</label>
              <select value={form.template} onChange={(e) => setForm({ ...form, template: e.target.value as any })} className={inputCls}>
                <option value="formal">Formal Professional</option>
                <option value="modern">Modern Concise</option>
                <option value="entry-level">Entry-Level / Graduate</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Organization Name</label>
              <input value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} placeholder="e.g. Rwanda Tech Solutions" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Job Title</label>
              <input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} placeholder="e.g. ICT Officer" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Recipient Name</label>
              <input value={form.recipientName} onChange={(e) => setForm({ ...form, recipientName: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Recipient Title</label>
              <input value={form.recipientTitle} onChange={(e) => setForm({ ...form, recipientTitle: e.target.value })} className={inputCls} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Key Opportunity Focus (optional)</label>
            <input value={form.opportunityDescription} onChange={(e) => setForm({ ...form, opportunityDescription: e.target.value })} placeholder="e.g. LAN troubleshooting, staff training, and software upkeep" className={inputCls} />
          </div>

          <div className="flex justify-between items-center pt-1">
            <label className={labelCls}>Letter Body</label>
            <button type="button" onClick={insertStructuredTemplate} className={outlineBtnCls}>
              Fill From Selected CV Template
            </button>
          </div>
          <textarea
            rows={12}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="Write or refine your cover letter here..."
            className={`${inputCls} leading-relaxed`}
          />
        </div>

        <aside className="lg:col-span-4 bg-white border border-[#DDE5E0] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0A2B4C]">Saved Cover Letters ({saved.length})</h2>
            <button
              type="button"
              onClick={() =>
                setForm({
                  id: '',
                  title: 'New Cover Letter',
                  cvId: '',
                  recipientName: 'Hiring Committee',
                  recipientTitle: 'Human Resources',
                  organizationName: '',
                  organizationAddress: 'Musanze District, Rwanda',
                  jobTitle: '',
                  opportunityDescription: '',
                  template: 'formal',
                  content: '',
                })
              }
              className="text-xs font-semibold text-[#0B4D26] cursor-pointer"
            >
              + New
            </button>
          </div>
          {saved.length === 0 ? (
            <p className="text-xs text-[#5B6B7A]">No saved cover letters yet.</p>
          ) : (
            <div className="space-y-2.5 divide-y divide-[#DDE5E0]">
              {saved.map((l) => (
                <div key={l.id} className="pt-2.5 first:pt-0">
                  <button
                    type="button"
                    onClick={() => setForm(l)}
                    className="text-left w-full group cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[#0A2B4C] group-hover:text-[#0B4D26] truncate">{l.title}</p>
                    <p className="text-xs text-[#5B6B7A] truncate">{l.organizationName} · {l.jobTitle}</p>
                  </button>
                  <div className="flex gap-3 mt-1.5">
                    <button type="button" onClick={() => exportCoverLetterToPdf(l, user?.fullName)} className="text-[11px] font-medium text-[#0A2B4C] cursor-pointer">PDF</button>
                    <button type="button" onClick={() => remove(l.id)} className="text-[11px] font-medium text-[#DC2626] inline-flex items-center gap-1 cursor-pointer">
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
