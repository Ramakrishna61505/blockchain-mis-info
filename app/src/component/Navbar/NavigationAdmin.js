import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  LayoutDashboard,
  FilePlus,
  UserCheck,
  ScrollText,
  Cpu,
  LogOut,
  Copy,
  Check,
  Github,
  Globe,
  Database,
} from 'lucide-react';

import getWeb3 from '../../getWeb3';
import ConfirmModal from '../ConfirmModal';
import { showToast } from '../Toast';

const NavigationAdmin = () => {
  const [showSidebar, setShowSidebar] = useState(window.innerWidth >= 768);
  const [activeAccount, setActiveAccount] = useState('');
  const [copied, setCopied] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let isMounted = true;
    const fetchAccount = async () => {
      try {
        const web3 = await getWeb3();
        let accounts = await web3.eth.getAccounts();
        if ((!accounts || accounts.length === 0) && window.ethereum) {
          try {
            accounts = await window.ethereum.request({ method: 'eth_accounts' });
          } catch {
            // ignore
          }
        }
        const currentAccount =
          (accounts && accounts[0]) ||
          (window.ethereum && window.ethereum.selectedAddress) ||
          '';

        if (isMounted) setActiveAccount(currentAccount);
      } catch (err) {
        console.error('Navbar account error:', err);
      }
    };

    fetchAccount();

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setShowSidebar(true);
      } else {
        setShowSidebar(false);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      isMounted = false;
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleNavClick = () => {
    if (window.innerWidth < 768) {
      setShowSidebar(false);
    }
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    sessionStorage.removeItem('portalRole');
    localStorage.removeItem('preferredPortal');
    window.location.href = '/';
  };

  const copyAddress = () => {
    if (activeAccount) {
      navigator.clipboard.writeText(activeAccount);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const adminNavigation = [
    { path: '/', label: 'Command Center', icon: LayoutDashboard },
    { path: '/AddNews', label: 'Publish Claims', icon: FilePlus },
    { path: '/Verification', label: 'Verify Evaluators', icon: UserCheck },
    { path: '/Outcomes', label: 'Consensus Ledger', icon: ScrollText },
    { path: '/Final_Outcomes', label: 'Dual AI Synthesis', icon: Cpu },
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between bg-[#1C1D18] border-b border-[#222222] px-4 py-3 fixed top-0 left-0 right-0 z-30 font-mono">
        <button
          onClick={() => setShowSidebar(true)}
          className="text-[#F2F2F2] p-1.5 rounded-lg hover:bg-[#222222]/60 focus:outline-none"
          aria-label="Open Navigation"
        >
          <Menu className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="FactVerify" className="h-5 w-5 rounded object-contain obsidian-logo" />
          <span className="text-xs font-bold text-[#F2F2F2] tracking-tight">
            FactVerify // Admin
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="text-[11px] bg-[#B5C200] text-[#111111] px-2.5 py-1 rounded-lg font-medium cursor-pointer"
        >
          Exit
        </button>
      </header>

      {/* Dimmed Backdrop for Mobile Drawer */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-[#111111]/80 z-40 md:hidden"
          onClick={() => setShowSidebar(false)}
        />
      )}

      {/* Fixed 240px Left Vertical Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-60 bg-[#1C1D18] border-r border-[#222222] text-[#F2F2F2] z-50 transform transition-transform duration-200 ease-out md:translate-x-0 ${
          showSidebar ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col font-mono select-none`}
      >
        {/* Brand Header */}
        <div className="px-5 py-5 border-b border-[#222222] flex items-center justify-between">
          <Link to="/" onClick={handleNavClick} className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="FactVerify Logo"
              className="h-8 w-8 object-contain flex-shrink-0 obsidian-logo"
            />
            <div>
              <div className="text-sm font-bold tracking-tight text-[#F2F2F2] leading-none">
                FactVerify
              </div>
              <div className="text-[10px] text-[#9A9B94] tracking-widest uppercase mt-1 font-medium leading-none">
                ADMIN • L1
              </div>
            </div>
          </Link>
          <button
            onClick={() => setShowSidebar(false)}
            className="md:hidden text-[#9A9B94] hover:text-[#F2F2F2] p-1"
            aria-label="Close Navigation"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          <div className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-widest text-[#9A9B94]">
            Administration
          </div>

          {adminNavigation.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={handleNavClick}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs transition-colors ${
                  isActive
                    ? 'bg-[#0B0B0B] text-[#F2F2F2] font-semibold border border-[#222222]'
                    : 'text-[#9A9B94] hover:text-[#F2F2F2] hover:bg-[#222222]/50 font-medium border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 flex-shrink-0 ${
                    isActive ? 'text-[#F2F2F2]' : 'text-[#9A9B94]'
                  }`}
                  strokeWidth={1.5}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Anchored Wallet, Socials & Exit */}
        <div className="p-4 border-t border-[#222222] space-y-3">
          <div
            onClick={copyAddress}
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0B0B0B] border border-[#222222] text-[11px] text-[#F2F2F2] cursor-pointer hover:border-[#B5C200]/50 transition-colors"
            title="Click to copy full address"
          >
            <span className="truncate mr-2 font-medium tabular-nums">
              {activeAccount
                ? `${activeAccount.substring(0, 6)}...${activeAccount.substring(activeAccount.length - 4)}`
                : 'Connecting...'}
            </span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#B5C200] flex-shrink-0" strokeWidth={1.75} />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#9A9B94] flex-shrink-0" strokeWidth={1.5} />
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full bg-[#B5C200] hover:bg-[#C7D600] text-[#111111] py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Exit Console</span>
          </button>

          {/* Anchored Protocol / Social Links */}
          <div className="pt-1 flex items-center justify-between text-[11px] text-[#9A9B94] px-1">
            <a
              href="https://github.com/Ramakrishna61505/blockchain-mis-info"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#B5C200] flex items-center gap-1 transition-colors"
              title="GitHub Repository"
            >
              <Github className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Repo</span>
            </a>
            <span className="text-[#222222]">|</span>
            <a
              href="https://ipfs.io"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#B5C200] flex items-center gap-1 transition-colors"
              title="IPFS Network"
            >
              <Database className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>IPFS</span>
            </a>
            <span className="text-[#222222]">|</span>
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await fetch('http://127.0.0.1:7545', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_blockNumber', params: [], id: 1 }),
                  });
                  const data = await res.json();
                  const blockNum = data?.result ? parseInt(data.result, 16) : 0;
                  showToast(`Ethereum L1 (Ganache 7545) Online • Block #${blockNum}`);
                } catch {
                  showToast('Ethereum L1 (Ganache 7545) Offline — Start Ganache GUI', 'info');
                }
              }}
              className="hover:text-[#B5C200] flex items-center gap-1 text-[#9A9B94] transition-colors cursor-pointer"
              title="Check Ethereum L1 (Ganache RPC 7545)"
            >
              <Globe className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>L1</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <ConfirmModal
          isOpen={showLogoutConfirm}
          type="warning"
          title="Exit Admin Console"
          message="Are you sure you want to log out of the Admin Console? Root privileges remain bound to your MetaMask address."
          confirmText="Exit Console"
          cancelText="Stay Logged In"
          onClose={() => setShowLogoutConfirm(false)}
          onConfirm={confirmLogout}
        />
      )}
    </>
  );
};

export default NavigationAdmin;
