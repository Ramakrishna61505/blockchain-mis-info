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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/85 font-mono">
      <div
        className="bg-[#0B0B0B] border border-[#222222] rounded-xl max-w-lg w-full p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="border-b border-[#222222] pb-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-[#9A9B94]">
            <span className="px-2 py-0.5 rounded bg-[#1C1D18] text-[#F2F2F2] font-bold uppercase text-[10px]">
              {type}
            </span>
            {newsId !== undefined && (
              <span className="font-bold text-[#F2F2F2] tabular-nums">
                CLAIM #{String(newsId).padStart(4, '0')}
              </span>
            )}
          </div>
          {!isProcessing && (
            <button
              onClick={onClose}
              className="text-[#9A9B94] hover:text-[#F2F2F2] p-1 cursor-pointer"
              title="Close"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-[#F2F2F2] tracking-[-0.02em]">
          {title || 'Confirm Action'}
        </h3>

        {/* Headline Preview Box (if provided) */}
        {headline && (
          <div className="bg-[#111111] border border-[#222222] p-3.5 rounded-lg space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A9B94] block">
              Claim Statement Under Review
            </span>
            <p className="text-xs text-[#F2F2F2] line-clamp-3 leading-relaxed font-medium">
              "{headline}"
            </p>
          </div>
        )}

        {/* Verdict Highlight Pill (if evaluation action) */}
        {verdict && (
          <div className="flex items-center justify-between bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] p-3.5 rounded-lg text-xs">
            <span className="text-[#9A9B94]">Selected Verdict</span>
            <span
              className={`px-2.5 py-0.5 rounded font-bold ${
                isVerdictAuthentic
                  ? 'bg-[#B5C200] text-[#111111]'
                  : isVerdictFake
                  ? 'bg-[#EF4444]/15 text-[#FCA5A5] border border-[#EF4444]/40'
                  : 'text-[#F2F2F2]'
              }`}
            >
              {isVerdictAuthentic ? 'Verify Authentic' : isVerdictFake ? 'Flag Misinformation' : verdict}
            </span>
          </div>
        )}

        {/* Detailed Message / Description */}
        {message && (
          <p className="text-xs text-[#9A9B94] leading-relaxed">
            {message}
          </p>
        )}

        {/* Blockchain Notice */}
        {type === 'confirm' && (
          <div className="text-[11px] text-[#9A9B94] bg-[#1C1D18] px-3 py-2 rounded-lg">
            Submitting this action executes a state change committed to Ethereum via MetaMask.
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-3 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 border-t border-[#222222]">
          {type === 'confirm' && (
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="w-full sm:w-auto bg-[#0B0B0B] hover:bg-[#1C1D18] border-[1.5px] border-[#B5C200] text-[#F2F2F2] px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-40"
            >
              {cancelText.replace(/^\[|\]$/g, '').trim()}
            </button>
          )}

          <button
            type="button"
            onClick={onConfirm || onClose}
            disabled={isProcessing}
            className="w-full sm:w-auto bg-[#B5C200] hover:bg-[#C7D600] text-[#111111] font-bold px-5 py-2 rounded-lg text-xs transition-colors cursor-pointer disabled:opacity-40"
          >
            {isProcessing ? processingText : confirmText.replace(/^\[|\]$/g, '').replace(/\/$/, '').trim()}
          </button>
        </div>
      </div>
    </div>
  );
}
