import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';

import getWeb3 from '../../getWeb3';
import newsDetection from '../../contracts/newsDetection.json';
import ConfirmModal from '../ConfirmModal';

const ADMIN_MASTER_PASSCODE = 'admin123';

export default function PortalLogin({ onLoginSuccess }) {
  const [account, setAccount] = useState('');
  const [adminAddress, setAdminAddress] = useState('');
  const [contractInstance, setContractInstance] = useState(null);
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [isLoggingInAdmin, setIsLoggingInAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  // Evaluator Mode: 'signin' | 'register'
  const [evaluatorMode, setEvaluatorMode] = useState('signin');

  // Sign-in fields
  const [evalUsername, setEvalUsername] = useState('evaluator@factverify.org');
  const [evalPassword, setEvalPassword] = useState('eval123');
  const [showEvalPassword, setShowEvalPassword] = useState(false);
  const [evalError, setEvalError] = useState('');

  // Registration fields
  const [regName, setRegName] = useState('');
  const [regProfession, setRegProfession] = useState('Investigative Journalist');
  const [regIdn, setRegIdn] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [isSubmittingReg, setIsSubmittingReg] = useState(false);

  // Modal alert
  const [alertModal, setAlertModal] = useState(null);

  const checkEvaluatorStatus = useCallback(async (currentAccount, instance) => {
    if (!currentAccount || !instance) return null;
    try {
      const details = await instance.methods.evaluatorDetails(currentAccount).call();
      if (details.isRegistered && details.name) {
        setEvalUsername(details.name.toLowerCase().replace(/\s+/g, '.') + '@factverify.org');
      }
      return {
        isRegistered: Boolean(details.isRegistered),
        isVerified: Boolean(details.isVerified),
        name: details.name,
        profession: details.profession,
        idn: details.idn,
      };
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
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

        if (isMounted) {
          setAccount(currentAccount);
        }

        const networkId = await web3.eth.net.getId();
        const deployedNetwork =
          newsDetection.networks[networkId] ||
          newsDetection.networks['1337'] ||
          newsDetection.networks['5777'];

        if (deployedNetwork && deployedNetwork.address) {
          const instance = new web3.eth.Contract(
            newsDetection.abi,
            deployedNetwork.address
          );
          if (isMounted) {
            setContractInstance(instance);
          }

          const admin = await instance.methods.getAdmin().call();
          if (isMounted) {
            setAdminAddress(admin);
          }

          if (currentAccount && isMounted) {
            await checkEvaluatorStatus(currentAccount, instance);
          }
        }
      } catch (err) {
        console.error('Login initialization error:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    init();

    const handleAccountChange = () => {
      init();
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountChange);
    }

    return () => {
      isMounted = false;
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountChange);
      }
    };
  }, [checkEvaluatorStatus]);

  // Handle Admin Login (Passcode first, wallet connect popup triggered after login)
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError('');

    if (passcode !== ADMIN_MASTER_PASSCODE) {
      setAdminError('Invalid Admin Master Passcode. (Default: admin123)');
      return;
    }

    setIsLoggingInAdmin(true);

    // Save admin portal session
    sessionStorage.setItem('portalRole', 'admin');
    localStorage.setItem('preferredPortal', 'admin');

    // Trigger MetaMask wallet connect popup after successful passcode login
    if (window.ethereum) {
      try {
        const currentAccounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (!currentAccounts || currentAccounts.length === 0) {
          // Triggers MetaMask Connect popup
          await window.ethereum.request({ method: 'eth_requestAccounts' });
        } else if (adminAddress && currentAccounts[0].toLowerCase() !== adminAddress.toLowerCase()) {
          // Prompt account selection if current wallet is not the deployer account
          try {
            await window.ethereum.request({
              method: 'wallet_requestPermissions',
              params: [{ eth_accounts: {} }],
            });
          } catch {
            // User may dismiss account switch modal
          }
        }
      } catch (err) {
        console.warn('MetaMask wallet connect prompt dismissed or pending:', err);
      }
    }

    setIsLoggingInAdmin(false);

    if (onLoginSuccess) {
      onLoginSuccess('admin');
    } else {
      window.location.href = '/';
    }
  };

  // Handle Evaluator Sign In
  const handleEvaluatorLogin = async (e) => {
    e.preventDefault();
    setEvalError('');

    if (!account) {
      setEvalError('Please connect your MetaMask wallet first.');
      return;
    }

    if (!evalUsername.trim()) {
      setEvalError('Please enter your evaluator username or email.');
      return;
    }

    if (!evalPassword) {
      setEvalError('Please enter your evaluator password.');
      return;
    }

    if (!contractInstance) {
      setEvalError('Blockchain contract is not connected.');
      return;
    }

    try {
      const details = await contractInstance.methods.evaluatorDetails(account).call();

      // Case 1: Unregistered wallet
      if (!details.isRegistered) {
        setAlertModal({
          isOpen: true,
          type: 'info',
          title: 'Unregistered Wallet Profile',
          message: `The connected wallet (${account.substring(
            0,
            8
          )}...) has not registered as an Evaluator yet. Please click "Register as New Evaluator" to submit your application.`,
          confirmText: 'Go to Registration',
          onClose: () => setAlertModal(null),
          onConfirm: () => {
            setAlertModal(null);
            setEvaluatorMode('register');
          },
        });
        return;
      }

      // Case 2: Registered on-chain, but pending Admin verification
      if (!details.isVerified) {
        setAlertModal({
          isOpen: true,
          type: 'warning',
          title: '⏳ Awaiting Approval from Administrator',
          message: `Your registration for "${details.name}" (${details.profession}) has been successfully submitted on the Ethereum blockchain, but is currently awaiting Administrator authentication.\n\nThe Admin must approve your credentials from the Admin Portal before you can access the Evaluator Workspace.`,
          confirmText: 'Understood',
          onClose: () => setAlertModal(null),
          onConfirm: () => setAlertModal(null),
        });
        return;
      }

      // Case 3: Registered AND Verified by Admin -> Access Granted!
      sessionStorage.setItem('portalRole', 'evaluator');
      sessionStorage.setItem('evaluatorUser', evalUsername.trim());
      localStorage.setItem('preferredPortal', 'evaluator');

      if (onLoginSuccess) {
        onLoginSuccess('evaluator');
      } else {
        window.location.href = '/';
      }
    } catch (err) {
      console.error('Login status check failed:', err);
      setEvalError('Failed to verify status on blockchain: ' + (err.message || 'Unknown error'));
    }
  };

  // Handle New Evaluator Registration Submission
  const handleRegisterEvaluator = async (e) => {
    e.preventDefault();
    setEvalError('');

    if (!account) {
      setEvalError('Please connect your MetaMask wallet first.');
      return;
    }

    if (!regName.trim() || !regIdn.trim() || !regProfession.trim() || !regPassword) {
      setEvalError('Please fill in all registration fields.');
      return;
    }

    if (!contractInstance) {
      setEvalError('Contract is not connected.');
      return;
    }

    setIsSubmittingReg(true);
    try {
      // Send transaction to smart contract
      await contractInstance.methods
        .registerAsEvaluator(regName.trim(), regIdn.trim(), regProfession.trim())
        .send({ from: account, gas: 1000000 });

      // Cache credentials locally
      localStorage.setItem(`eval_pwd_${account.toLowerCase()}`, regPassword);
      sessionStorage.setItem('evaluatorUser', regName.trim());

      await checkEvaluatorStatus(account, contractInstance);
      setIsSubmittingReg(false);
      setEvaluatorMode('signin');

      // Throw the requested confirmation popup: Awaiting approval from Admin!
      setAlertModal({
        isOpen: true,
        type: 'warning',
        title: '⏳ Registration Submitted — Awaiting Admin Approval',
        message: `Your registration request for "${regName.trim()}" (${regProfession.trim()}) was successfully recorded on the Ethereum blockchain!\n\nA request has been sent to the Administrator. The Admin must approve your profile from the Admin Portal ("Authenticate Evaluators") before your account can access the Evaluator Workspace.`,
        confirmText: 'Understood',
        onClose: () => setAlertModal(null),
        onConfirm: () => setAlertModal(null),
      });
    } catch (err) {
      console.error('Registration failed:', err);
      setIsSubmittingReg(false);
      setEvalError(
        err.message?.includes('User denied')
          ? 'Transaction was rejected in MetaMask.'
          : `Failed to record registration on blockchain: ${err.message || 'Unknown error'}`
      );
    }
  };

  const handleSwitchAccountPrompt = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({
          method: 'wallet_requestPermissions',
          params: [{ eth_accounts: {} }],
        });
        window.location.reload();
      } catch (err) {
        console.warn('User cancelled account switch:', err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#040805] text-[#E6F4EA] font-mono flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-4xl space-y-5">
        <div className="flex items-center justify-between text-xs">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[#7A9984] hover:text-[#E6F4EA] font-medium transition-colors"
          >
            <span>← Back to Overview</span>
          </Link>
        </div>
        {/* Top Summary Banner */}
        <section className="bg-[#070D09] border border-[#163320] text-[#E6F4EA] rounded-xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2.5 max-w-xl">
            <span className="inline-block px-2.5 py-0.5 rounded bg-[#0B1910] text-[#22FF77] text-[11px] font-bold uppercase tracking-wider">
              Ethereum Consensus • Ganache L1
            </span>
            <div className="flex items-center gap-3.5">
              <img
                src="/logo.png"
                alt="FactVerify Logo"
                className="h-10 w-10 object-contain flex-shrink-0 crt-logo"
              />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#E6F4EA] leading-tight">
                FactVerify Authentication Gateway
              </h1>
            </div>
            <p className="text-xs text-[#7A9984] leading-relaxed">
              Institutional root administration and accredited evaluator voting are cryptographically segregated.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 flex-shrink-0">
            <span className="text-[11px] text-[#7A9984]">Connected Wallet</span>
            <button
              onClick={handleSwitchAccountPrompt}
              type="button"
              className="bg-[#0B1910] hover:border-[#22FF77] border border-[#1E462B] text-[#E6F4EA] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums"
            >
              {account
                ? `${account.substring(0, 6)}...${account.substring(account.length - 4)} • Switch`
                : 'Connect MetaMask'}
            </button>
          </div>
        </section>

        {/* Dual Portal Gateway Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Card 1: Administrator Portal */}
          <div className="bg-[#0A120D] border border-[#163320] p-6 rounded-xl flex flex-col justify-between space-y-5">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#163320] pb-3 text-xs">
                <span className="font-bold text-[#E6F4EA]">Administrator Portal</span>
                <span className="px-2 py-0.5 rounded bg-[#22FF77] text-[#040805] text-[10px] font-bold uppercase">
                  Root Auth
                </span>
              </div>

              <p className="text-xs text-[#7A9984] leading-relaxed">
                Manage verification rounds, publish evidence claims, and authenticate evaluator accounts.
              </p>

              {/* Passcode Form */}
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5 text-xs">
                    <label className="font-medium text-[#7A9984]">Master Passcode</label>
                    <span className="text-[11px] text-[#7A9984]">Default: admin123</span>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Enter admin passcode"
                      autoComplete="current-password"
                      className="w-full bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] rounded-lg px-3 py-2.5 text-xs outline-none transition-colors pr-14"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-[#7A9984] hover:text-[#E6F4EA] text-[11px] font-bold cursor-pointer"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {adminError && (
                  <div className="p-2.5 rounded-lg bg-[#070D09] border border-[#22FF77] text-xs text-[#E6F4EA] font-medium">
                    {adminError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoggingInAdmin}
                  className="w-full bg-[#22FF77] hover:bg-[#3DFF88] disabled:opacity-40 text-[#040805] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
                >
                  {isLoggingInAdmin ? 'Connecting Wallet...' : 'Authenticate as Administrator'}
                </button>
              </form>
            </div>
          </div>

          {/* Card 2: Evaluator Portal */}
          <div className="bg-[#0A120D] border border-[#163320] p-6 rounded-xl flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#163320] pb-3 text-xs">
                <span className="font-bold text-[#E6F4EA]">Evaluator Workspace</span>
                <span className="px-2 py-0.5 rounded bg-[#0B1910] text-[#22FF77] text-[10px] font-bold uppercase">
                  Consensus Node
                </span>
              </div>

              {/* Segmented Mode Selector */}
              <div className="flex p-1 bg-[#070D09] rounded-lg border border-[#163320] text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setEvaluatorMode('signin');
                    setEvalError('');
                  }}
                  className={`flex-1 py-1.5 rounded-md font-semibold cursor-pointer transition-colors ${
                    evaluatorMode === 'signin'
                      ? 'bg-[#0A120D] text-[#E6F4EA] border border-[#163320]'
                      : 'text-[#7A9984] hover:text-[#E6F4EA] border border-transparent'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEvaluatorMode('register');
                    setEvalError('');
                  }}
                  className={`flex-1 py-1.5 rounded-md font-semibold cursor-pointer transition-colors ${
                    evaluatorMode === 'register'
                      ? 'bg-[#0A120D] text-[#E6F4EA] border border-[#163320]'
                      : 'text-[#7A9984] hover:text-[#E6F4EA] border border-transparent'
                  }`}
                >
                  Register Profile
                </button>
              </div>

              {evalError && (
                <div className="p-2.5 rounded-lg bg-[#070D09] border border-[#22FF77] text-xs text-[#E6F4EA] font-medium">
                  {evalError}
                </div>
              )}

              {/* TAB 1: Evaluator Sign-In */}
              {evaluatorMode === 'signin' ? (
                <form onSubmit={handleEvaluatorLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#7A9984] mb-1.5">
                      Username / Email
                    </label>
                    <input
                      type="text"
                      value={evalUsername}
                      onChange={(e) => setEvalUsername(e.target.value)}
                      placeholder="e.g. evaluator@factverify.org"
                      className="w-full bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] rounded-lg px-3 py-2.5 text-xs outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5 text-xs">
                      <label className="font-medium text-[#7A9984]">Password</label>
                      <span className="text-[11px] text-[#7A9984]">Default: eval123</span>
                    </div>
                    <div className="relative">
                      <input
                        type={showEvalPassword ? 'text' : 'password'}
                        value={evalPassword}
                        onChange={(e) => setEvalPassword(e.target.value)}
                        placeholder="Enter password"
                        autoComplete="current-password"
                        className="w-full bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] rounded-lg px-3 py-2.5 text-xs outline-none transition-colors pr-14"
                      />
                      <button
                        type="button"
                        onClick={() => setShowEvalPassword(!showEvalPassword)}
                        className="absolute right-3 top-2.5 text-[#7A9984] hover:text-[#E6F4EA] text-[11px] font-bold cursor-pointer"
                      >
                        {showEvalPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-[#22FF77] hover:bg-[#3DFF88] disabled:opacity-40 text-[#040805] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    Enter Evaluator Workspace
                  </button>
                </form>
              ) : (
                /* TAB 2: Evaluator Registration Form */
                <form onSubmit={handleRegisterEvaluator} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[#7A9984] mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="e.g. Sarah Jenkins"
                        required
                        className="w-full bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] rounded-lg px-3 py-2 text-xs outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[#7A9984] mb-1">
                        Role / Title *
                      </label>
                      <input
                        type="text"
                        value={regProfession}
                        onChange={(e) => setRegProfession(e.target.value)}
                        placeholder="e.g. Senior Fact-Checker"
                        required
                        className="w-full bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] rounded-lg px-3 py-2 text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[#7A9984] mb-1">
                        Credential ID *
                      </label>
                      <input
                        type="text"
                        value={regIdn}
                        onChange={(e) => setRegIdn(e.target.value)}
                        placeholder="e.g. PRS-99201"
                        required
                        className="w-full bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] rounded-lg px-3 py-2 text-xs outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[#7A9984] mb-1">
                        Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showRegPassword ? 'text' : 'password'}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Password"
                          required
                          autoComplete="new-password"
                          className="w-full bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] rounded-lg px-3 py-2 text-xs outline-none pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword(!showRegPassword)}
                          className="absolute right-2 top-2 text-[#7A9984] hover:text-[#E6F4EA] text-[10px] font-bold cursor-pointer"
                        >
                          {showRegPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReg || isLoading}
                    className="w-full bg-[#22FF77] hover:bg-[#3DFF88] disabled:opacity-40 text-[#040805] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer mt-1"
                  >
                    {isSubmittingReg ? 'Submitting to Blockchain...' : 'Submit Accreditation Request'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="border-t border-[#163320] pt-4 text-[11px] text-[#7A9984] flex items-center justify-between">
          <span>FactVerify Consensus Core</span>
          <span>Dual-Layer Blockchain + Transformer NLP</span>
        </div>
      </div>

      {/* Global Interactive Alert Modal */}
      {alertModal && (
        <ConfirmModal
          isOpen={alertModal.isOpen}
          type={alertModal.type}
          title={alertModal.title}
          message={alertModal.message}
          confirmText={alertModal.confirmText}
          cancelText={alertModal.cancelText}
          onClose={alertModal.onClose || (() => setAlertModal(null))}
          onConfirm={alertModal.onConfirm || (() => setAlertModal(null))}
        />
      )}
    </div>
  );
}
