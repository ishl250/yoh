import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Image as ImageIcon, X, XCircle } from 'lucide-react';

export const MYON_LOGO_SRC = '/assets/aistudio/image_4cdcdde3.png';

export function BrandLogo({
  size = 'md',
  dark = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  dark?: boolean;
}) {
  const imgSize = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const titleSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-[15px]';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap">
      <span
        className={`${imgSize} rounded-full overflow-hidden bg-white border border-[#0B4D26]/20 shrink-0 flex items-center justify-center shadow-xs`}
      >
        <img
          src={MYON_LOGO_SRC}
          alt="Murambi Youth Opportunity Network (MYON) logo"
          className="w-full h-full object-contain"
        />
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`${titleSize} font-extrabold tracking-tight font-display ${
            dark ? 'text-white' : 'text-[#0A2B4C]'
          }`}
        >
          Youth Opportunities Hub
        </span>
        <span
          className={`text-[10.5px] font-semibold tracking-wide ${
            dark ? 'text-[#86EFAC]' : 'text-[#0B4D26]'
          }`}
        >
          DYEOTHS · MYON
        </span>
      </span>
    </span>
  );
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#E8F3EC] text-[#0B4D26] p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-7 h-7 opacity-60 mb-1.5" />
        {fallbackTitle && <span className="text-xs font-medium text-center opacity-80">{fallbackTitle}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function StatusLabel({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  if (['open', 'accepted', 'approved', 'active', 'completed', 'verified'].includes(normalized)) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B4D26] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#1B7A3D]" />
        {status}
      </span>
    );
  }
  if (['closing soon', 'rejected', 'suspended', 'closed', 'withdrawn', 'cancelled'].includes(normalized)) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        {status}
      </span>
    );
  }
  if (['shortlisted', 'interview', 'under review', 'needs info', 'ongoing'].includes(normalized)) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D62A8] whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        {status}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6B7A] whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      {status}
    </span>
  );
}

export function LoadingState({ label = 'Loading records...' }: { label?: string }) {
  return (
    <div className="py-16 flex flex-col items-center justify-center text-[#5B6B7A]">
      <div className="w-7 h-7 border-2 border-[#DDE5E0] border-t-[#0B4D26] rounded-full animate-spin mb-3" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-14 px-6 text-center bg-white border border-[#DDE5E0] rounded-xl">
      <h3 className="text-base font-semibold text-[#0A2B4C]">{title}</h3>
      <p className="text-sm text-[#5B6B7A] mt-1 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-xl',
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A2B4C]/45 backdrop-blur-[2px]">
      <div
        className={`w-full ${maxWidth} bg-white border border-[#DDE5E0] rounded-xl shadow-xl max-h-[90vh] flex flex-col`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#DDE5E0]">
          <div>
            <h2 className="text-lg font-bold text-[#0A2B4C]">{title}</h2>
            {subtitle && <p className="text-sm text-[#5B6B7A] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#5B6B7A] hover:text-[#1F2937] rounded-lg hover:bg-[#F4F7F5]"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  note,
  onClick,
}: {
  label: string;
  value: string | number;
  note?: string;
  onClick?: () => void;
}) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left bg-white border border-[#DDE5E0] rounded-xl p-5 transition-colors ${
        onClick ? 'hover:border-[#0B4D26] cursor-pointer w-full' : ''
      }`}
    >
      <p className="text-xs font-medium text-[#5B6B7A]">{label}</p>
      <p className="text-2xl font-bold text-[#0A2B4C] tabular-nums mt-1.5">{value}</p>
      {note && <p className="text-xs text-[#5B6B7A] mt-1">{note}</p>}
    </Tag>
  );
}

export const inputCls =
  'w-full px-3.5 py-2.5 text-sm bg-white border border-[#DDE5E0] rounded-lg text-[#1F2937] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1B7A3D]/25 focus:border-[#1B7A3D] transition-colors';

export const labelCls = 'block text-xs font-semibold text-[#0A2B4C] mb-1.5';

export const primaryBtnCls =
  'inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B7A3D] hover:bg-[#0B4D26] rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0';

export const navyBtnCls =
  'inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0A2B4C] hover:bg-[#123E6B] rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0';

export const outlineBtnCls =
  'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-[#0A2B4C] bg-white border border-[#DDE5E0] hover:border-[#0B4D26] rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0';
