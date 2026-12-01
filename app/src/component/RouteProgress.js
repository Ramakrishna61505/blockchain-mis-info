import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export function RouteProgress() {
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    setProgress(30);

    const t1 = setTimeout(() => setProgress(80), 80);
    const t2 = setTimeout(() => setProgress(100), 240);
    const t3 = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 420);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [location.pathname]);

  if (!visible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 h-[3px] z-[70] pointer-events-none no-print bg-[#1C1D18]">
      <div
        className="h-full bg-[#B5C200] transition-all duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function PageTransition({ children }) {
  const location = useLocation();
  const [isNavigating, setIsNavigating] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setIsNavigating(true);
    const timer = setTimeout(() => {
      setIsNavigating(false);
    }, 280);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <>
      {isNavigating && (
        <div className="fixed inset-0 md:left-60 z-40 bg-[#111111]/85 backdrop-blur-md flex items-center justify-center pointer-events-none no-print font-sans animate-fade-in">
          <div className="obs-card px-5 py-3.5 flex items-center gap-3">
            <img src="/logo.png" alt="FactVerify" className="h-5 w-5 object-contain obsidian-logo" />
            <span className="h-4 w-4 rounded-full border-2 border-[#2A2B26] border-t-[#B5C200] animate-spin" />
            <span className="text-xs font-bold text-[#F2F2F2] tracking-tight">
              Loading module...
            </span>
          </div>
        </div>
      )}
      <div key={location.pathname} className="animate-page-enter">
        {children}
      </div>
    </>
  );
}
