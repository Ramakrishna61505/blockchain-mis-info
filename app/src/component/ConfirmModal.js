import React, { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * High-Contrast Light & Obsidian Confirmation Modal
 */
export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'confirm', // 'confirm' | 'success' | 'danger' | 'warning' | 'info'
  confirmText = 'Confirm & Sign',
  cancelText = 'Cancel',
  headline,
  newsId,
  verdict, // 'AUTHENTIC' | 'FAKE' | null
  isProcessing = false,
  processingText = 'Signing transaction on MetaMask...',
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isProcessing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const isVerdictFake = verdict === 'FAKE' || verdict?.toLowerCase().includes('fake');
  const isVerdictAuthentic = verdict === 'AUTHENTIC' || verdict?.toLowerCase().includes('authentic');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040805]/80 font-mono">
      <div
        className="bg-[#0A120D] border border-[#163320] rounded-xl max-w-lg w-full p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="border-b border-[#163320] pb-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-[#7A9984]">
            <span className="px-2 py-0.5 rounded bg-[#070D09] text-[#E6F4EA] font-bold uppercase text-[10px]">
              {type}
            </span>
            {newsId !== undefined && (
              <span className="font-bold text-[#E6F4EA] tabular-nums">
                CLAIM #{String(newsId).padStart(4, '0')}
              </span>
            )}
          </div>
          {!isProcessing && (
            <button
              onClick={onClose}
              className="text-[#7A9984] hover:text-[#E6F4EA] p-1 cursor-pointer"
              title="Close"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-[#E6F4EA] tracking-[-0.02em]">
          {title || 'Confirm Action'}
        </h3>

        {/* Headline Preview Box (if provided) */}
        {headline && (
          <div className="bg-[#040805] border border-[#163320] p-3.5 rounded-lg space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A9984] block">
              Claim Statement Under Review
            </span>
            <p className="text-xs text-[#E6F4EA] line-clamp-3 leading-relaxed font-medium">
              "{headline}"
            </p>
          </div>
        )}

        {/* Verdict Highlight Pill (if evaluation action) */}
        {verdict && (
          <div className="flex items-center justify-between bg-[#0B1910] border border-[#163320] text-[#E6F4EA] p-3.5 rounded-lg text-xs">
            <span className="text-[#7A9984]">Selected Verdict</span>
            <span
              className={`px-2.5 py-0.5 rounded font-bold ${
                isVerdictAuthentic
                  ? 'bg-[#22FF77] text-[#040805]'
                  : isVerdictFake
                  ? 'bg-[#EF4444]/15 text-[#FCA5A5] border border-[#EF4444]/40'
                  : 'text-[#E6F4EA]'
              }`}
            >
              {isVerdictAuthentic ? 'Verify Authentic' : isVerdictFake ? 'Flag Misinformation' : verdict}
            </span>
          </div>
        )}

        {/* Detailed Message / Description */}
        {message && (
          <p className="text-xs text-[#7A9984] leading-relaxed">
            {message}
          </p>
        )}

        {/* Blockchain Notice */}
        {type === 'confirm' && (
          <div className="text-[11px] text-[#7A9984] bg-[#070D09] px-3 py-2 rounded-lg">
            Submitting this action executes a state change committed to Ethereum via MetaMask.
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-3 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 border-t border-[#163320]">
          {type === 'confirm' && (
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="w-full sm:w-auto bg-[#0A120D] hover:bg-[#070D09] border-[1.5px] border-[#22FF77] text-[#E6F4EA] px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-40"
            >
              {cancelText.replace(/^\[|\]$/g, '').trim()}
            </button>
          )}

          <button
            type="button"
            onClick={onConfirm || onClose}
            disabled={isProcessing}
            className="w-full sm:w-auto bg-[#22FF77] hover:bg-[#3DFF88] text-[#040805] font-bold px-5 py-2 rounded-lg text-xs transition-colors cursor-pointer disabled:opacity-40"
          >
            {isProcessing ? processingText : confirmText.replace(/^\[|\]$/g, '').replace(/\/$/, '').trim()}
          </button>
        </div>
      </div>
    </div>
  );
}
