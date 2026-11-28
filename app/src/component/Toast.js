import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export function showToast(message, variant = 'success') {
  window.dispatchEvent(
    new CustomEvent('appToast', {
      detail: { id: Date.now() + Math.random(), message, variant },
    })
  );
}

export default function ToastHost() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (e) => {
      const toast = e.detail;
      setToasts((prev) => [...prev.slice(-2), toast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, 2800);
    };
    window.addEventListener('appToast', handler);
    return () => window.removeEventListener('appToast', handler);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none font-mono no-print">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto bg-[#12131A] text-[#FFFFFF] border border-[#232530] rounded-xl px-4 py-3 flex items-center justify-between gap-3 animate-fade-in"
        >
          <div className="flex items-center gap-2.5 text-xs">
            {t.variant === 'success' ? (
              <span className="h-5 w-5 rounded-full bg-[#D8F3DC] text-[#1B4332] flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
            ) : (
              <span className="h-5 w-5 rounded-full bg-[#232530] text-[#FFFFFF] flex items-center justify-center flex-shrink-0">
                <Info className="h-3.5 w-3.5" strokeWidth={1.75} />
              </span>
            )}
            <span className="font-medium leading-snug">{t.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
            className="text-[#8E92A4] hover:text-[#FFFFFF] cursor-pointer flex-shrink-0"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      ))}
    </div>
  );
}
