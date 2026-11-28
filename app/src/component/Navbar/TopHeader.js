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
    <header className="w-full border-b border-[#C2B9AA] bg-[#DDD7CC] px-4 md:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 font-mono no-print">
      {/* Left: Live Token / Consensus Ticker + System Health */}
      <div className="flex flex-wrap items-center gap-2.5 text-xs">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#D8F3DC] text-[#1B4332] font-bold text-[11px] tabular-nums">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332]" />
          <span>L1: 5777</span>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold tabular-nums ${
            nlpOnline
              ? 'bg-[#D8F3DC] text-[#1B4332]'
              : 'bg-[#D1C9BC] text-[#6E7180] border border-[#C2B9AA]'
          }`}
        >
          <span>NLP: {nlpOnline === null ? '...' : nlpOnline ? '5000' : 'OFFLINE'}</span>
        </div>

        <span className="text-[#12131A] font-semibold tracking-tight tabular-nums hidden md:inline">
          {tickerText}
        </span>

        {badgeText && (
          <span className="hidden lg:inline-block text-[11px] text-[#6E7180] border-l border-[#C2B9AA] pl-2.5">
            {badgeText}
          </span>
        )}
      </div>

      {/* Right: Obsidian Wallet Pill + Compact Square Utility Button */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleSwitch}
          title="Switch MetaMask Wallet"
          className="bg-[#12131A] hover:bg-[#232530] text-[#FFFFFF] px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer tabular-nums"
        >
          <span className="h-2 w-2 rounded-full bg-[#D8F3DC]" />
          <span>
            {account
              ? `${account.substring(0, 6)}...${account.substring(account.length - 4)}`
              : 'Connect Wallet'}
          </span>
          <ArrowLeftRight className="h-3.5 w-3.5 text-[#8E92A4]" strokeWidth={1.5} />
        </button>

        <button
          type="button"
          onClick={handleCopy}
          title={copied ? 'Copied address' : 'Copy wallet address'}
          className="h-8 w-8 bg-[#EAE4D9] hover:bg-[#D1C9BC] border border-[#C2B9AA] text-[#12131A] rounded-lg flex items-center justify-center transition-colors cursor-pointer"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#1B4332]" strokeWidth={1.75} />
          ) : (
            <Copy className="h-3.5 w-3.5 text-[#12131A]" strokeWidth={1.5} />
          )}
        </button>
      </div>
    </header>
  );
}
