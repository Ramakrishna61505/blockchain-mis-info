import React, { useState, useEffect } from 'react';
import { Copy, Check, ArrowLeftRight } from 'lucide-react';
import { showToast } from '../Toast';

export default function TopHeader({
  account,
  tickerText = '1 VERDICT = 50% ETH_L1 + 50% NLP_CORE',
  badgeText,
  onSwitchWallet,
}) {
  const [copied, setCopied] = useState(false);
  const [nlpOnline, setNlpOnline] = useState(null);

  useEffect(() => {
    let mounted = true;
    fetch('http://127.0.0.1:5000/api/health')
      .then((res) => {
        if (mounted) setNlpOnline(res.ok);
      })
      .catch(() => {
        if (mounted) setNlpOnline(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleCopy = () => {
    if (account) {
      navigator.clipboard.writeText(account);
      setCopied(true);
      showToast('Wallet address copied to clipboard');
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSwitch = async () => {
    if (onSwitchWallet) {
      onSwitchWallet();
      return;
    }
    if (window.ethereum) {
      try {
        await window.ethereum.request({
          method: 'wallet_requestPermissions',
          params: [{ eth_accounts: {} }],
        });
        window.location.reload();
      } catch (err) {
        console.warn('Wallet switch cancelled:', err);
      }
    }
  };

  return (
    <header className="w-full border-b border-white/[0.08] bg-[#111111] px-4 md:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 font-mono no-print">
      {/* Left: Live Token / Consensus Ticker + System Health */}
      <div className="flex flex-wrap items-center gap-2.5 text-xs">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1C1D18] border border-[#7E8700]/50 text-[#B5C200] font-bold text-[11px] tabular-nums">
          <span className="h-1.5 w-1.5 rounded-full bg-[#B5C200]" />
          <span>L1: 5777</span>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold tabular-nums ${nlpOnline
            ? 'bg-[#1C1D18] border border-[#7E8700]/50 text-[#B5C200]'
            : 'bg-[#0B0B0B] text-[#9A9B94] border border-[#222222]'
            }`}
        >
          <span>NLP: {nlpOnline === null ? '...' : nlpOnline ? '5000' : 'OFFLINE'}</span>
        </div>

        <span className="text-[#F2F2F2] font-medium tracking-tight tabular-nums hidden md:inline">
          {tickerText}
        </span>

        {badgeText && (
          <span className="hidden lg:inline-block text-[11px] text-[#6B6C66] border-l border-white/[0.08] pl-2.5">
            {badgeText}
          </span>
        )}
      </div>

      {/* Right: Obsidian Wallet Pill + Compact Utility Button */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleSwitch}
          title="Switch MetaMask Wallet"
          className="obs-btn-secondary px-3.5 py-2 text-xs flex items-center gap-2 cursor-pointer tabular-nums"
        >
          <span className="h-2 w-2 rounded-full bg-[#B5C200]" />
          <span>
            {account
              ? `${account.substring(0, 6)}...${account.substring(account.length - 4)}`
              : 'Connect Wallet'}
          </span>
          <ArrowLeftRight className="h-3.5 w-3.5 text-[#9A9B94]" strokeWidth={1.5} />
        </button>

        <button
          type="button"
          onClick={handleCopy}
          title={copied ? 'Copied address' : 'Copy wallet address'}
          className="h-8 w-8 obs-btn-secondary flex items-center justify-center cursor-pointer"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#B5C200]" strokeWidth={1.75} />
          ) : (
            <Copy className="h-3.5 w-3.5 text-[#9A9B94]" strokeWidth={1.5} />
          )}
        </button>
      </div>
    </header>
  );
}
