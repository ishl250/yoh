import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Phone } from 'lucide-react';
import type { Advertisement } from '../../types';
import { SmartImage } from './UI';

const TEXT_AD_GRADIENTS = [
  'bg-gradient-to-r from-[#061B31] via-[#0A2B4C] to-[#0B4D26]',
  'bg-gradient-to-r from-[#0B4D26] via-[#1B7A3D] to-[#0A2B4C]',
  'bg-gradient-to-r from-[#0A2B4C] via-[#0D62A8] to-[#061B31]',
  'bg-gradient-to-r from-[#78350F] via-[#B45309] to-[#0A2B4C]',
];

function isExternalUrl(url: string) {
  return /^https?:\/\//i.test(url);
}

function getSafeHref(url?: string) {
  if (!url) return '/register';
  const trimmed = url.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
  } catch {
    return '/register';
  }
  return '/register';
}

export function RealAdsBanner({
  ads,
  autoPlayMs = 5000,
}: {
  ads: Advertisement[];
  autoPlayMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = ads.length;

  useEffect(() => {
    if (index >= count && count > 0) setIndex(0);
  }, [count, index]);

  useEffect(() => {
    if (paused || count <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [paused, count, autoPlayMs]);

  if (count === 0) return null;

  const prev = () => setIndex((i) => (i - 1 + count) % count);
  const next = () => setIndex((i) => (i + 1) % count);

  return (
    <div
      className="relative w-full rounded-2xl overflow-hidden shadow-lg border border-[#DDE5E0] bg-[#061B31] group"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured advertisements"
    >
      {/* Smooth horizontal sliding track */}
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {ads.map((ad, idx) => {
          const href = getSafeHref(ad.ctaUrl);
          const external = isExternalUrl(href);
          const label = ad.ctaLabel || 'Join Now';
          const grad = TEXT_AD_GRADIENTS[idx % TEXT_AD_GRADIENTS.length];

          return (
            <div
              key={ad.id}
              className={`relative w-full shrink-0 min-h-[260px] sm:min-h-[290px] lg:min-h-[320px] flex items-center ${
                ad.imageUrl ? 'bg-[#061B31]' : grad
              }`}
              aria-hidden={idx !== index}
            >
              {ad.imageUrl && (
                <>
                  <SmartImage
                    src={ad.imageUrl}
                    alt={ad.title}
                    className={`absolute inset-0 w-full h-full object-cover object-top transition-transform duration-[5500ms] ease-out ${
                      idx === index ? 'scale-[1.04]' : 'scale-100'
                    }`}
                    fallbackTitle={ad.organization}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#061B31]/95 via-[#0A2B4C]/80 to-[#0A2B4C]/25" />
                </>
              )}

              <div className="relative z-10 w-full px-7 sm:px-12 lg:px-14 py-9 sm:py-10 flex flex-col justify-center">
                <div className="max-w-xl">
                  <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[#86EFAC]">
                    Sponsored · {ad.organization}
                  </p>
                  <h3 className="mt-2.5 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-white tracking-tight leading-[1.12] [text-wrap:balance]">
                    {ad.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-[15px] text-white/90 leading-relaxed line-clamp-2 sm:line-clamp-3">
                    {ad.description}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {external ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#1B7A3D] hover:bg-[#156632] rounded-lg transition-colors whitespace-nowrap shadow-sm"
                      >
                        {label}
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : (
                      <Link
                        to={href}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#1B7A3D] hover:bg-[#156632] rounded-lg transition-colors whitespace-nowrap shadow-sm"
                      >
                        {label}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}

                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-white/12 hover:bg-white/22 border border-white/30 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Contact
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Minimal Left / Right arrows */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous advertisement"
            className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#061B31]/55 hover:bg-[#061B31]/85 text-white flex items-center justify-center backdrop-blur-xs border border-white/20 cursor-pointer transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next advertisement"
            className="absolute right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#061B31]/55 hover:bg-[#061B31]/85 text-white flex items-center justify-center backdrop-blur-xs border border-white/20 cursor-pointer transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
    </div>
  );
}
