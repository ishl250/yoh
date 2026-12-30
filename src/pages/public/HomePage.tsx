import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  GraduationCap,
  Handshake,
  MapPin,
  Megaphone,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import {
  IMAGES,
  type Advertisement,
  type Announcement,
  type Opportunity,
  type Partner,
  type Training,
  type WebsiteSettings,
} from '../../types';
import { SmartImage } from '../../components/common/UI';
import { RealAdsBanner } from '../../components/common/RealAdsBanner';
import { AnimatedCounter, Reveal } from '../../components/common/Motion';

export function HomePage() {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [stats, setStats] = useState<{
    isBaselineDemo: boolean;
    display: { registeredYouth: number; opportunities: number; sectors: number; trainings: number; partners: number };
  } | null>(null);
  const [latestOpps, setLatestOpps] = useState<Opportunity[]>([]);
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [liveAds, setLiveAds] = useState<Advertisement[]>([]);

  useEffect(() => {
    Promise.all([
      apiRequest<WebsiteSettings>('/settings').catch(() => null),
      apiRequest('/stats').catch(() => null),
      apiRequest<Opportunity[]>('/opportunities').catch(() => []),
      apiRequest<Training[]>('/trainings').catch(() => []),
      apiRequest<Partner[]>('/partners').catch(() => []),
      apiRequest<Announcement[]>('/announcements').catch(() => []),
      apiRequest<Advertisement[]>('/advertisements').catch(() => []),
    ]).then(([s, st, opps, trns, pts, anns, ads]) => {
      if (s) setSettings(s);
      if (st) setStats(st);
      setLatestOpps((opps || []).slice(0, 3));
      setTrainings((trns || []).slice(0, 4));
      setPartners(pts || []);
      setAnnouncements((anns || []).slice(0, 3));
      setLiveAds(ads || []);
    });
  }, []);

  const kpiItems = [
    {
      label: 'Registered Youth',
      value: stats?.display.registeredYouth ?? 12680,
      suffix: '+',
      icon: Users,
      tileBg: 'bg-[#E8F5EC]',
      iconColor: 'text-[#1B7A3D]',
    },
    {
      label: 'Opportunities',
      value: stats?.display.opportunities ?? 2340,
      suffix: '+',
      icon: Briefcase,
      tileBg: 'bg-[#EBF3FA]',
      iconColor: 'text-[#0D62A8]',
    },
    {
      label: 'Sectors Connected',
      value: stats?.display.sectors ?? 15,
      suffix: '',
      icon: MapPin,
      tileBg: 'bg-[#EAEFF5]',
      iconColor: 'text-[#0A2B4C]',
    },
    {
      label: 'Training Programs',
      value: stats?.display.trainings ?? 86,
      suffix: '+',
      icon: GraduationCap,
      tileBg: 'bg-[#FEF5E6]',
      iconColor: 'text-[#D97706]',
    },
    {
      label: 'Partner Organizations',
      value: stats?.display.partners ?? 32,
      suffix: '+',
      icon: Handshake,
      tileBg: 'bg-[#E6F2EB]',
      iconColor: 'text-[#0B4D26]',
    },
  ];

  // 5 Action Cards strictly matching the MYON logo colors
  const quickActions = [
    {
      title: 'Find Opportunities',
      desc: 'Jobs, internships, scholarships and more.',
      cta: 'Explore Now',
      to: '/opportunities',
      icon: Search,
      cardBg: 'bg-[#F0F6FC] border-[#D3E4F3]',
      iconBg: 'bg-[#0D62A8]',
      btnBg: 'bg-[#0D62A8] hover:bg-[#0A4E86]',
    },
    {
      title: 'Build Your CV',
      desc: 'Create a professional CV in minutes.',
      cta: 'Start CV Builder',
      to: '/cv-builder',
      icon: FileText,
      cardBg: 'bg-[#EEF8F1] border-[#CEE8D6]',
      iconBg: 'bg-[#1B7A3D]',
      btnBg: 'bg-[#1B7A3D] hover:bg-[#0B4D26]',
    },
    {
      title: 'Request Employees',
      desc: 'Looking for qualified youth talent?',
      cta: 'Submit Request',
      to: '/request-employees',
      icon: Building2,
      cardBg: 'bg-[#EFF3F7] border-[#D4DDE8]',
      iconBg: 'bg-[#0A2B4C]',
      btnBg: 'bg-[#0A2B4C] hover:bg-[#123E6B]',
    },
    {
      title: 'Become a Partner',
      desc: 'Collaborate with us to empower youth.',
      cta: 'Apply to Partner',
      to: '/become-partner',
      icon: Handshake,
      cardBg: 'bg-[#FEF7EA] border-[#F8E0B5]',
      iconBg: 'bg-[#D97706]',
      btnBg: 'bg-[#D97706] hover:bg-[#B45309]',
    },
    {
      title: 'Advertise With Us',
      desc: 'Promote jobs, trainings, or events.',
      cta: 'Request Ad',
      to: '/advertise',
      icon: Megaphone,
      cardBg: 'bg-[#ECF4EF] border-[#C8DEC9]',
      iconBg: 'bg-[#0B4D26]',
      btnBg: 'bg-[#0B4D26] hover:bg-[#083A1C]',
    },
  ];

  const getCategoryAccent = (cat: string) => {
    const c = cat.toLowerCase();
    if (c.includes('scholar')) return { text: 'text-[#0D62A8]', iconBg: 'bg-[#EBF3FA] text-[#0D62A8]', btn: 'bg-[#1B7A3D] hover:bg-[#0B4D26]' };
    if (c.includes('intern')) return { text: 'text-[#0A2B4C]', iconBg: 'bg-[#EAEFF5] text-[#0A2B4C]', btn: 'bg-[#0A2B4C] hover:bg-[#123E6B]' };
    if (c.includes('grant')) return { text: 'text-[#B45309]', iconBg: 'bg-[#FEF5E6] text-[#D97706]', btn: 'bg-[#1B7A3D] hover:bg-[#0B4D26]' };
    return { text: 'text-[#0B4D26]', iconBg: 'bg-[#E8F5EC] text-[#1B7A3D]', btn: 'bg-[#1B7A3D] hover:bg-[#0B4D26]' };
  };

  return (
    <div className="bg-[#F4F7F5] overflow-x-clip">
      {/* Full-width Hero Banner matching mockup with MYON logo colors */}
      <section className="relative bg-[#0A2B4C] text-white overflow-hidden">
        {/* Background photography right-aligned with measured contrast scrim */}
        <div className="absolute inset-0">
          <SmartImage
            src={settings?.heroImageUrl || IMAGES.hero}
            alt="Young Rwandan professionals collaborating overlooking the green hills of Musanze"
            className="w-full h-full object-cover object-top animate-hero-kenburns"
            fallbackTitle="Musanze Youth Professionals"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061B31]/95 via-[#0A2B4C]/85 to-[#0A2B4C]/35" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:pt-16 lg:pt-20 lg:pb-28">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#86EFAC] uppercase animate-hero-in">
              Connect · Learn · Share · Grow
            </p>
            <h1 className="mt-3 text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] [text-wrap:balance] animate-hero-in animate-hero-delay-1">
              {settings?.heroHeadline ? (
                settings.heroHeadline.includes('Opportunities') ? (
                  <>
                    {settings.heroHeadline.split('Opportunities')[0]}
                    <span className="text-[#4ADE80]">Opportunities</span>
                    {settings.heroHeadline.split('Opportunities')[1]}
                  </>
                ) : (
                  settings.heroHeadline
                )
              ) : (
                <>
                  Empowering Youth Through{' '}
                  <span className="text-[#4ADE80]">Opportunities</span>
                </>
              )}
            </h1>
            <p className="mt-5 text-sm sm:text-lg text-white/85 leading-relaxed max-w-xl animate-hero-in animate-hero-delay-2">
              {settings?.heroDescription ||
                'Discover jobs, internships, scholarships, professional training, mentorship, and career development opportunities across our district.'}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 animate-hero-in animate-hero-delay-3">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1B7A3D] hover:bg-[#156632] border border-[#22A04A] rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                Join as Member
              </Link>
              <Link
                to="/cv-builder"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0A2B4C] bg-white hover:bg-[#F4F7F5] rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg whitespace-nowrap"
              >
                <FileText className="w-4 h-4 text-[#1B7A3D]" />
                Create Your CV
              </Link>
              <Link
                to="/opportunities"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/35 rounded-lg transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                Explore Opportunities
              </Link>
            </div>
          </div>
        </div>

        {/* Subtle green hillside accent wave inspired by MYON logo */}
        <svg
          viewBox="0 0 1440 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute bottom-0 left-0 right-0 w-full h-12 sm:h-16 pointer-events-none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 44C260 12 580 68 960 32C1180 12 1340 28 1440 42V72H0V44Z" fill="#1B7A3D" fillOpacity="0.92" />
          <path d="M0 58C320 34 720 74 1140 44C1290 34 1390 46 1440 54V72H0V58Z" fill="#F4F7F5" />
        </svg>
      </section>

      {/* Overlapping Floating Statistics Bar */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-12">
        <Reveal>
          <div className="bg-white border border-[#DDE5E0] rounded-2xl shadow-md px-5 py-5 sm:px-7 sm:py-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 sm:gap-6 lg:gap-4 lg:divide-x divide-[#DDE5E0]">
              {kpiItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-3 sm:gap-3.5 ${
                      idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                    } ${idx > 0 ? 'lg:pl-5' : ''}`}
                  >
                    <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full ${item.tileBg} flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-105`}>
                      <Icon className={`w-5 h-5 ${item.iconColor}`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xl sm:text-2xl font-extrabold text-[#0A2B4C] leading-none">
                        <AnimatedCounter value={item.value} suffix={item.suffix} />
                      </p>
                      <p className="text-xs text-[#5B6B7A] mt-1 leading-tight">{item.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            {stats?.isBaselineDemo && (
              <p className="mt-4 pt-3 border-t border-[#DDE5E0] text-[11px] text-[#5B6B7A] text-center sm:text-left">
                Showing demonstration Musanze District baseline figures alongside live database records managed by district administrators.
              </p>
            )}
          </div>
        </Reveal>
      </section>

      {/* Real Animated Advertisements Banner (managed by Admin) */}
      {liveAds.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <Reveal delay={80}>
            <RealAdsBanner ads={liveAds} />
          </Reveal>
        </section>
      )}

      {/* What Would You Like to Do? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
        <Reveal>
          <h2 className="text-2xl font-extrabold text-[#0A2B4C] tracking-tight mb-6">
            What Would You Like to Do?
          </h2>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {quickActions.map((card, idx) => {
            const Icon = card.icon;
            return (
              <Reveal key={card.title} delay={idx * 70} className="flex">
                <div
                  className={`border rounded-xl p-5 flex flex-col justify-between w-full card-lift group ${card.cardBg}`}
                >
                <div>
                  <div className={`w-10 h-10 rounded-lg ${card.iconBg} text-white flex items-center justify-center mb-4`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-[#0A2B4C]">{card.title}</h3>
                  <p className="text-xs text-[#5B6B7A] mt-1.5 leading-relaxed">{card.desc}</p>
                </div>
                <Link
                  to={card.to}
                  className={`mt-5 inline-flex items-center justify-between gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg transition-colors ${card.btnBg}`}
                >
                  <span className="truncate">{card.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Latest Opportunities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0A2B4C] tracking-tight">Latest Opportunities</h2>
              <p className="text-sm text-[#5B6B7A] mt-0.5">
                Verified openings across Musanze sectors and partner organizations.
              </p>
            </div>
            <Link
              to="/opportunities"
              className="text-sm font-semibold text-[#1B7A3D] hover:text-[#0B4D26] inline-flex items-center gap-1 whitespace-nowrap group"
            >
              View All Opportunities
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {latestOpps.map((opp, idx) => {
            const accent = getCategoryAccent(opp.category);
            return (
              <Reveal key={opp.id} delay={idx * 90} className="flex">
                <article
                  className="bg-white border border-[#DDE5E0] rounded-xl p-5 flex flex-col justify-between w-full hover:border-[#0B4D26]/40 card-lift shadow-xs"
                >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold ${accent.text}`}>
                        {opp.category} · {opp.sectorName}
                      </p>
                      <h3 className="text-base font-bold text-[#0A2B4C] mt-1 leading-snug">
                        {opp.title}
                      </h3>
                    </div>
                    <div className={`w-10 h-10 rounded-full ${accent.iconBg} flex items-center justify-center shrink-0`}>
                      <Briefcase className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs text-[#5B6B7A]">
                    <p className="font-medium text-[#1F2937]">{opp.organization}</p>
                    <p className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#5B6B7A]" />
                      {opp.location}
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-[#DC2626] font-semibold tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      Deadline: {opp.deadline}
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex justify-end">
                  <Link
                    to={`/opportunities/${opp.id}`}
                    className={`px-4 py-2 text-xs font-semibold text-white rounded-lg transition-colors ${accent.btn}`}
                  >
                    View & Apply
                  </Link>
                </div>
              </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Create a Professional CV in Minutes Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Reveal>
          <div className="bg-gradient-to-r from-[#E8F5EC] via-[#F2FAF4] to-[#EBF3FA] border border-[#CEE8D6] rounded-2xl p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A2B4C] leading-tight">
                Create a Professional CV in Minutes
              </h2>
              <p className="text-sm text-[#5B6B7A] mt-3 leading-relaxed">
                Build an employer-ready CV with live split-screen preview, cover letter studio, and instant PDF export.
              </p>
              <Link
                to="/cv-builder"
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B7A3D] hover:bg-[#0B4D26] rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                Build Your CV Now
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Crisp CSS Miniature CV Template Fan (zero broken images) */}
            <div className="lg:col-span-4 flex items-center justify-center py-2">
              <div className="relative flex items-center justify-center w-60 sm:w-64 h-44">
                <div className="absolute -left-2 top-3 w-32 sm:w-36 h-40 bg-white border border-[#DDE5E0] rounded-lg shadow-md p-2.5 animate-cv-float-left">
                <div className="h-5 bg-[#0A2B4C] rounded-sm mb-2" />
                <div className="h-1.5 bg-[#DDE5E0] rounded w-3/4 mb-1.5" />
                <div className="h-1.5 bg-[#DDE5E0] rounded w-1/2 mb-3" />
                <div className="h-1 bg-[#E5E7EB] rounded w-full mb-1" />
                <div className="h-1 bg-[#E5E7EB] rounded w-5/6 mb-1" />
                <div className="h-1 bg-[#E5E7EB] rounded w-4/5 mb-2.5" />
                <div className="h-1 bg-[#1B7A3D]/40 rounded w-2/5 mb-1" />
                <div className="h-1 bg-[#E5E7EB] rounded w-full mb-1" />
                <div className="h-1 bg-[#E5E7EB] rounded w-3/4" />
              </div>
              <div className="relative z-10 w-40 h-44 bg-white border border-[#0B4D26]/20 rounded-lg shadow-lg p-3">
                <div className="h-7 bg-[#0B4D26] rounded-sm mb-2 flex items-center px-2">
                  <div className="w-4 h-4 rounded-full bg-white/85 mr-1.5" />
                  <div className="flex-1 space-y-1">
                    <div className="h-1.5 bg-white/90 rounded w-4/5" />
                    <div className="h-1 bg-[#86EFAC] rounded w-1/2" />
                  </div>
                </div>
                <div className="h-1.5 bg-[#0A2B4C]/25 rounded w-1/3 mb-1.5" />
                <div className="h-1 bg-[#DDE5E0] rounded w-full mb-1" />
                <div className="h-1 bg-[#DDE5E0] rounded w-11/12 mb-1" />
                <div className="h-1 bg-[#DDE5E0] rounded w-3/4 mb-2.5" />
                <div className="h-1.5 bg-[#1B7A3D]/35 rounded w-2/5 mb-1.5" />
                <div className="h-1 bg-[#DDE5E0] rounded w-full mb-1" />
                <div className="h-1 bg-[#DDE5E0] rounded w-5/6 mb-1" />
                <div className="h-1 bg-[#DDE5E0] rounded w-2/3" />
              </div>
              <div className="absolute -right-2 top-3 w-32 sm:w-36 h-40 bg-white border border-[#DDE5E0] rounded-lg shadow-md p-2.5 animate-cv-float-right">
                <div className="h-5 bg-[#0D62A8] rounded-sm mb-2" />
                <div className="h-1.5 bg-[#DDE5E0] rounded w-2/3 mb-1.5" />
                <div className="h-1 bg-[#E5E7EB] rounded w-full mb-1" />
                <div className="h-1 bg-[#E5E7EB] rounded w-4/5 mb-2.5" />
                <div className="h-1 bg-[#E88F14]/50 rounded w-2/5 mb-1" />
                <div className="h-1 bg-[#E5E7EB] rounded w-full mb-1" />
                <div className="h-1 bg-[#E5E7EB] rounded w-3/4" />
              </div>
            </div>
          </div>

          <ul className="lg:col-span-4 space-y-3 text-sm font-medium text-[#0A2B4C]">
            {[
              'Four professional CV templates',
              'Live preview and 10-step editing',
              'Instant PDF download anytime',
              'Linked Cover Letter Studio included',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#1B7A3D] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        </Reveal>
      </section>

      {/* Upcoming Training Programs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0A2B4C] tracking-tight">
                Upcoming Training Programs
              </h2>
              <p className="text-sm text-[#5B6B7A] mt-0.5">
                Build digital, entrepreneurial, and leadership skills across Musanze District.
              </p>
            </div>
            <Link
              to="/training"
              className="text-sm font-semibold text-[#1B7A3D] hover:text-[#0B4D26] inline-flex items-center gap-1 whitespace-nowrap group"
            >
              View All Trainings
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {trainings.map((trn, idx) => (
            <Reveal key={trn.id} delay={idx * 80} className="flex">
              <article
                className="bg-white border border-[#DDE5E0] rounded-xl overflow-hidden flex flex-col w-full hover:border-[#0B4D26]/40 card-lift shadow-xs group"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#E8F3EC]">
                  <SmartImage
                    src={trn.imageUrl || IMAGES.training}
                    alt={trn.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    fallbackTitle={trn.category}
                  />
                </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#0A2B4C] leading-snug">{trn.title}</h3>
                  <p className="text-xs text-[#5B6B7A] mt-2 inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#1B7A3D]" />
                    Start: {trn.startDate}
                  </p>
                  <p className="text-xs text-[#5B6B7A] mt-1">
                    {trn.format} · {trn.enrolledCount}/{trn.capacity} seats
                  </p>
                </div>
                <Link
                  to="/training"
                  className="mt-4 inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold text-white bg-[#1B7A3D] hover:bg-[#0B4D26] rounded-lg transition-colors"
                >
                  Register Now
                </Link>
              </div>
            </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Our Partners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <h2 className="text-2xl font-extrabold text-[#0A2B4C] tracking-tight">Our Partners</h2>
            <Link
              to="/become-partner"
              className="text-sm font-semibold text-[#1B7A3D] hover:text-[#0B4D26] inline-flex items-center gap-1 group"
            >
              Become a Partner
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {partners.slice(0, 6).map((p, idx) => (
            <Reveal key={p.id} delay={idx * 55}>
              <div
                className="bg-white border border-[#DDE5E0] rounded-xl p-4 text-center flex flex-col justify-center min-h-[84px] card-lift hover:border-[#1B7A3D]/40"
              >
                <p className="text-xs font-bold text-[#0A2B4C] leading-snug">{p.name}</p>
                <p className="text-[11px] text-[#5B6B7A] mt-1">{p.category}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Announcements strip */}
      {announcements.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Reveal>
            <h2 className="text-xl font-bold text-[#0A2B4C] mb-4">Latest Announcements</h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {announcements.map((a, idx) => (
              <Reveal key={a.id} delay={idx * 80} className="flex">
                <article className="bg-white border border-[#DDE5E0] rounded-xl p-5 w-full card-lift">
                  <p className="text-[11px] text-[#5B6B7A] tabular-nums">{a.publishedAt} · {a.authorName}</p>
                  <h3 className="text-sm font-bold text-[#0A2B4C] mt-1">{a.title}</h3>
                  <p className="text-xs text-[#5B6B7A] mt-1.5 leading-relaxed">{a.summary}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Ready to Build Your Future CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <Reveal>
          <div className="relative rounded-2xl overflow-hidden border border-[#0B4D26]/30 shadow-md">
            <div className="absolute inset-0">
              <SmartImage src={IMAGES.hero} alt="Green hills of Musanze" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B4D26]/95 via-[#1B7A3D]/90 to-[#0A2B4C]/85" />
            </div>
            <div className="relative px-6 py-9 sm:px-10 sm:py-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 text-white">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Ready to Build Your Future?
                </h2>
                <p className="text-sm text-white/90 mt-2 max-w-xl">
                  Join youth across Musanze District accessing verified opportunities, training, mentorship, and career tools.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row sm:flex-wrap w-full lg:w-auto gap-3 shrink-0">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B4D26] bg-white hover:bg-[#F4F7F5] rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" />
                  Register Now
                </Link>
                <Link
                  to="/cv-builder"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white border border-white/50 hover:bg-white/15 rounded-lg transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <FileText className="w-4 h-4" />
                  Create CV
                </Link>
                <Link
                  to="/opportunities"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white border border-white/50 hover:bg-white/15 rounded-lg transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <Search className="w-4 h-4" />
                  Browse Opportunities
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
