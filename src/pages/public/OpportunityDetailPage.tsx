import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { CVDocument, CoverLetter, Opportunity } from '../../types';
import {
  LoadingState,
  Modal,
  StatusLabel,
  inputCls,
  labelCls,
  navyBtnCls,
  primaryBtnCls,
} from '../../components/common/UI';

export function OpportunityDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [opp, setOpp] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyOpen, setApplyOpen] = useState(false);
  const [cvs, setCvs] = useState<CVDocument[]>([]);
  const [letters, setLetters] = useState<CoverLetter[]>([]);
  const [cvId, setCvId] = useState('');
  const [coverLetterId, setCoverLetterId] = useState('');
  const [supportingDocName, setSupportingDocName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiRequest<Opportunity>(`/opportunities/${id}`)
      .then((data) => setOpp(data))
      .catch(() => setOpp(null))
      .finally(() => setLoading(false));
  }, [id]);

  const openApply = async () => {
    if (!user) {
      showToast('Please sign in or register as a member to apply.', 'info');
      navigate('/login');
      return;
    }
    setApplyOpen(true);
    try {
      const [cvList, clList] = await Promise.all([
        apiRequest<CVDocument[]>('/cvs'),
        apiRequest<CoverLetter[]>('/cover-letters'),
      ]);
      setCvs(cvList || []);
      setLetters(clList || []);
      if (cvList && cvList.length > 0) setCvId(cvList[0].id);
    } catch {
      // ignore
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opp) return;
    setSubmitting(true);
    try {
      await apiRequest('/applications', {
        method: 'POST',
        body: {
          opportunityId: opp.id,
          cvId: cvId || undefined,
          coverLetterId: coverLetterId || undefined,
          supportingDocName: supportingDocName || undefined,
          message,
        },
      });
      setSubmittedSuccess(true);
      setApplyOpen(false);
      showToast('Application submitted successfully.');
      const refreshed = await apiRequest<Opportunity>(`/opportunities/${opp.id}`);
      setOpp(refreshed);
    } catch (err: any) {
      showToast(err.message || 'Unable to submit application.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading opportunity details..." />;
  if (!opp) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#0A2B4C]">Opportunity not found</h1>
        <Link to="/opportunities" className="mt-4 inline-flex text-sm font-semibold text-[#0B4D26]">
          Back to Opportunities
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/opportunities"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B6B7A] hover:text-[#0A2B4C] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Opportunities
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-[#DDE5E0] rounded-xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#5B6B7A]">
              <span>
                {opp.category} · {opp.sectorName} Sector · Published {opp.publishedAt}
              </span>
              <StatusLabel status={opp.status} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A2B4C] mt-2">{opp.title}</h1>
            <p className="text-base font-medium text-[#1F2937] mt-1">{opp.organization}</p>
            <p className="text-sm text-[#5B6B7A] mt-2 tabular-nums">
              {opp.location} · {opp.employmentType} · {opp.educationLevel} ·{' '}
              <span className="text-[#DC2626] font-semibold">Deadline: {opp.deadline}</span>
            </p>

            {(opp.hasApplied || submittedSuccess) && (
              <div className="mt-5 p-3.5 bg-[#E8F5EC] border border-[#C4E4CE] rounded-lg flex items-center gap-2.5 text-sm text-[#0B4D26]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Application recorded ({opp.userApplicationStatus || 'Submitted'}). Track progress inside{' '}
                  <Link to="/member/applications" className="underline font-semibold">
                    My Applications
                  </Link>
                  .
                </span>
              </div>
            )}

            <div className="mt-6 space-y-6 text-sm text-[#1F2937] leading-relaxed">
              <section>
                <h2 className="text-base font-bold text-[#0A2B4C] mb-2">Description</h2>
                <p className="text-[#374151]">{opp.description}</p>
              </section>

              {opp.responsibilities.length > 0 && (
                <section>
                  <h2 className="text-base font-bold text-[#0A2B4C] mb-2">Responsibilities</h2>
                  <ul className="list-disc pl-5 space-y-1.5 text-[#374151]">
                    {opp.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </section>
              )}

              {opp.requirements.length > 0 && (
                <section>
                  <h2 className="text-base font-bold text-[#0A2B4C] mb-2">Requirements</h2>
                  <ul className="list-disc pl-5 space-y-1.5 text-[#374151]">
                    {opp.requirements.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </section>
              )}

              {opp.benefits.length > 0 && (
                <section>
                  <h2 className="text-base font-bold text-[#0A2B4C] mb-2">Benefits</h2>
                  <ul className="list-disc pl-5 space-y-1.5 text-[#374151]">
                    {opp.benefits.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                </section>
              )}

              <section>
                <h2 className="text-base font-bold text-[#0A2B4C] mb-2">Application Instructions</h2>
                <p className="text-[#374151]">{opp.instructions}</p>
              </section>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#DDE5E0] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0A2B4C]">Quick Overview</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#5B6B7A]">Qualification</dt>
                <dd className="font-medium text-[#1F2937]">{opp.qualification}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5B6B7A]">Experience</dt>
                <dd className="font-medium text-[#1F2937]">{opp.experience}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5B6B7A]">Employment Type</dt>
                <dd className="font-medium text-[#1F2937]">{opp.employmentType}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5B6B7A]">Application Deadline</dt>
                <dd className="font-semibold text-[#DC2626] tabular-nums">{opp.deadline}</dd>
              </div>
            </dl>
            <div className="pt-2 space-y-2.5">
              {opp.hasApplied ? (
                <Link to="/member/applications" className={`${navyBtnCls} w-full`}>
                  Track Application
                </Link>
              ) : (
                <button type="button" onClick={openApply} className={`${primaryBtnCls} w-full`}>
                  Apply Now
                </button>
              )}
              <Link
                to="/cv-builder"
                className="block text-center px-4 py-2 text-xs font-semibold text-[#0A2B4C] border border-[#DDE5E0] hover:border-[#0A2B4C] rounded-lg"
              >
                Build / Update CV First
              </Link>
            </div>
          </div>

          <div className="bg-white border border-[#DDE5E0] rounded-xl p-6">
            <h2 className="text-sm font-bold text-[#0A2B4C] mb-2">About {opp.organization}</h2>
            <p className="text-xs text-[#5B6B7A] leading-relaxed">{opp.organizationInfo}</p>
          </div>

          {opp.related && opp.related.length > 0 && (
            <div className="bg-white border border-[#DDE5E0] rounded-xl p-6">
              <h2 className="text-sm font-bold text-[#0A2B4C] mb-3">Related Opportunities</h2>
              <div className="space-y-3 divide-y divide-[#DDE5E0]">
                {opp.related.map((r) => (
                  <Link key={r.id} to={`/opportunities/${r.id}`} className="block pt-3 first:pt-0 group">
                    <p className="text-sm font-semibold text-[#0A2B4C] group-hover:text-[#0B4D26]">{r.title}</p>
                    <p className="text-xs text-[#5B6B7A]">{r.organization} · {r.deadline}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={`Apply for ${opp.title}`}
        subtitle={`${opp.organization} · Deadline ${opp.deadline}`}
      >
        <form onSubmit={handleSubmitApplication} className="space-y-4">
          <div>
            <label className={labelCls}>Select Saved CV</label>
            {cvs.length > 0 ? (
              <select value={cvId} onChange={(e) => setCvId(e.target.value)} className={inputCls}>
                {cvs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.template})
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-xs text-[#5B6B7A] p-3 bg-[#F4F7F5] rounded-lg">
                No saved CV yet — you can apply with your profile summary or{' '}
                <Link to="/member/cv-builder" className="text-[#0B4D26] font-semibold underline">
                  create a CV first
                </Link>
                .
              </p>
            )}
          </div>

          {letters.length > 0 && (
            <div>
              <label className={labelCls}>Attach Cover Letter (optional)</label>
              <select value={coverLetterId} onChange={(e) => setCoverLetterId(e.target.value)} className={inputCls}>
                <option value="">None</option>
                {letters.map((l) => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className={labelCls}>Supporting Document Reference (optional)</label>
            <input
              type="text"
              value={supportingDocName}
              onChange={(e) => setSupportingDocName(e.target.value)}
              placeholder="e.g. Academic_Transcript.pdf or Certificate"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Application Message (optional)</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Highlight relevant experience, qualifications, or availability."
              className={inputCls}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setApplyOpen(false)}
              className="px-4 py-2 text-sm font-medium text-[#5B6B7A] hover:text-[#1F2937]"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className={primaryBtnCls}>
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
