import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { apiRequest } from '../../services/api';
import type { Opportunity, Sector } from '../../types';
import { EmptyState, LoadingState, StatusLabel, inputCls } from '../../components/common/UI';

const TABS = ['All', 'Jobs', 'Internships', 'Scholarships', 'Trainings'];

export function OpportunitiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sectorId, setSectorId] = useState(searchParams.get('sectorId') || '');
  const [education, setEducation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    apiRequest<Sector[]>('/sectors').then(setSectors).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category && category !== 'All') params.set('category', category);
    if (sectorId) params.set('sectorId', sectorId);
    if (education) params.set('education', education);
    if (employmentType) params.set('employmentType', employmentType);

    apiRequest<Opportunity[]>(`/opportunities?${params.toString()}`)
      .then((list) => setOpportunities(list || []))
      .catch(() => setOpportunities([]))
      .finally(() => setLoading(false));
  }, [search, category, sectorId, education, employmentType]);

  const selectCategory = (cat: string) => {
    setCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#0A2B4C] tracking-tight">Opportunities</h1>
        <p className="text-sm text-[#5B6B7A] mt-1">
          Discover verified jobs, internships, scholarships, fellowships, grants, and trainings across Musanze District.
        </p>
      </div>

      {/* Search & Tabs */}
      <div className="bg-white border border-[#DDE5E0] rounded-xl p-5 mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5B6B7A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, organization or keyword."
              className={`${inputCls} pl-10`}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0A2B4C] border border-[#DDE5E0] hover:border-[#0A2B4C] rounded-lg cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F7F5] rounded-lg w-fit max-w-full overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => selectCategory(t)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === t ? 'bg-white text-[#0A2B4C] shadow-sm' : 'text-[#5B6B7A] hover:text-[#0A2B4C]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-[#DDE5E0]">
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1">Sector</label>
              <select value={sectorId} onChange={(e) => setSectorId(e.target.value)} className={inputCls}>
                <option value="">All Sectors</option>
                {sectors.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1">Category</label>
              <select value={category} onChange={(e) => selectCategory(e.target.value)} className={inputCls}>
                <option value="All">All Categories</option>
                <option value="Jobs">Jobs</option>
                <option value="Internships">Internships</option>
                <option value="Scholarships">Scholarships</option>
                <option value="Professional Training">Professional Training</option>
                <option value="Fellowships">Fellowships</option>
                <option value="Volunteering">Volunteering</option>
                <option value="Entrepreneurship">Entrepreneurship</option>
                <option value="Business Grants">Business Grants</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1">Education Level</label>
              <select value={education} onChange={(e) => setEducation(e.target.value)} className={inputCls}>
                <option value="">Any Education</option>
                <option value="Secondary">Secondary</option>
                <option value="TVET">TVET</option>
                <option value="Diploma">Diploma</option>
                <option value="Bachelor's">Bachelor's</option>
                <option value="Master's+">Master's+</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F2937] mb-1">Employment Type</label>
              <input
                type="text"
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                placeholder="e.g. Full-Time, Grant"
                className={inputCls}
              />
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <LoadingState label="Loading opportunities..." />
      ) : opportunities.length === 0 ? (
        <EmptyState
          title="No matching opportunities found"
          description="Try clearing your filters or searching with a broader keyword."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setSectorId('');
                setEducation('');
                setEmploymentType('');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0A2B4C] rounded-lg cursor-pointer"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-[#5B6B7A] tabular-nums">
            Showing {opportunities.length} verified {opportunities.length === 1 ? 'opportunity' : 'opportunities'}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {opportunities.map((opp) => (
              <article
                key={opp.id}
                className="bg-white border border-[#DDE5E0] rounded-xl p-6 flex flex-col justify-between hover:border-[#0A2B4C]/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5B6B7A]">
                    <span>
                      {opp.category} · {opp.sectorName} · Published {opp.publishedAt}
                    </span>
                    <StatusLabel status={opp.hasApplied ? opp.userApplicationStatus || 'Applied' : opp.status} />
                  </div>
                  <h2 className="text-lg font-bold text-[#0A2B4C] mt-2">{opp.title}</h2>
                  <p className="text-sm font-medium text-[#1F2937]">{opp.organization}</p>
                  <p className="text-sm text-[#5B6B7A] mt-2.5 line-clamp-2">{opp.description}</p>
                  <p className="text-xs text-[#5B6B7A] mt-4 tabular-nums">
                    {opp.location} · {opp.employmentType} · {opp.educationLevel} ·{' '}
                    <span className="text-[#DC2626] font-medium">Deadline: {opp.deadline}</span>
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#DDE5E0] flex items-center gap-3">
                  <Link
                    to={`/opportunities/${opp.id}`}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#1B7A3D] hover:bg-[#1B7A3D] rounded-lg transition-colors"
                  >
                    {opp.hasApplied ? 'View Application' : 'Apply Now'}
                  </Link>
                  <Link
                    to={`/opportunities/${opp.id}`}
                    className="px-4 py-2 text-xs font-semibold text-[#0A2B4C] border border-[#DDE5E0] hover:border-[#0A2B4C] rounded-lg transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
