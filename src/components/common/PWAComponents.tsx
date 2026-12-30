import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

export function PWAInstallButton({
  variant = 'utility',
  label = 'Install App',
}: {
  variant?: 'utility' | 'sidebar' | 'mobile';
  label?: string;
}) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const btnCls =
    variant === 'sidebar'
      ? 'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#86EFAC] hover:bg-white/10 hover:text-white cursor-pointer transition-colors'
      : variant === 'mobile'
      ? 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B4D26] bg-[#E8F5EC] border border-[#C4E4CE] rounded-lg cursor-pointer transition-colors'
      : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold text-[#0A2B4C] bg-[#86EFAC] hover:bg-[#4ADE80] rounded transition-colors cursor-pointer whitespace-nowrap shrink-0';

  return (
    <>
      <button type="button" onClick={handleClick} className={btnCls}>
        <Download className={variant === 'utility' ? 'w-3 h-3 shrink-0' : 'w-4 h-4 shrink-0'} />
        <span>{isIOS && !isInstallable ? 'Install on iOS' : label}</span>
      </button>

      {showIOSGuide && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#061B31]/60 backdrop-blur-[2px] p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install DYEOTHS on iPhone or iPad"
            className="w-full max-w-sm bg-white border border-[#DDE5E0] rounded-2xl p-6 shadow-2xl text-[#1F2937]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#0A2B4C]">
                  Install DYEOTHS App
                </h3>
                <p className="text-xs text-[#5B6B7A] mt-0.5">
                  Add Youth Opportunities Hub to your home screen for quick access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 text-[#5B6B7A] hover:text-[#0A2B4C] rounded-lg hover:bg-[#F4F7F5] cursor-pointer"
                aria-label="Close installation guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="mt-4 space-y-2.5 text-sm text-[#1F2937]">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#E8F5EC] text-[#0B4D26] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Tap the <strong className="inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 text-[#0D62A8]" /> Share</strong> button in Safari.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#E8F5EC] text-[#0B4D26] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#E8F5EC] text-[#0B4D26] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  Tap <strong>Add</strong> to launch DYEOTHS like a native app.
                </span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full py-2.5 text-sm font-semibold text-white bg-[#1B7A3D] hover:bg-[#0B4D26] rounded-lg cursor-pointer transition-colors"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[65] inline-flex items-center gap-2 rounded-lg bg-[#D97706] px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — Showing cached content.</span>
    </div>
  );
}
