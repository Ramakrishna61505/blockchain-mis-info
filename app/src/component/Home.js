// Node modules
import React, { Component } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  FilePlus,
  UserCheck,
  Cpu,
  ShieldCheck,
  Activity,
  Lock,
  ArrowUpRight,
} from 'lucide-react';

// Components
import Navbar from './Navbar/Navigation';
import NavbarAdmin from './Navbar/NavigationAdmin';
import TopHeader from './Navbar/TopHeader';
import SkeletonLoader from './SkeletonLoader';
import UserHome from './UserHome';
import ConfirmModal from './ConfirmModal';
import LandingPage from './Landing/LandingPage';

// Contract
import getWeb3 from '../getWeb3';
import newsDetection from '../contracts/newsDetection.json';


export default class Home extends Component {
  constructor(props) {
    super(props);
    this.state = {
      newsDetectionInstance: undefined,
      account: null,
      web3: null,
      isAdmin: false,
      elStarted: false,
      elEnded: false,
      elDetails: {},
      portalRole: sessionStorage.getItem('portalRole') || null,
      confirmModal: null,
      copiedWallet: false,
      adminTab: 'commands',
    };
  }

  copyWalletAddress = () => {
    if (this.state.account) {
      navigator.clipboard.writeText(this.state.account);
      this.setState({ copiedWallet: true });
      setTimeout(() => this.setState({ copiedWallet: false }), 2000);
    }
  };

  componentDidMount = async () => {
    window.addEventListener('metamaskAccountChanged', this.handleAccountChange);

    if (window.ethereum) {
      this.accountsHandler = (accounts) => {
        this.initBlockchain(accounts);
      };
      window.ethereum.on('accountsChanged', this.accountsHandler);
    }

    await this.initBlockchain();
  };

  componentWillUnmount() {
    window.removeEventListener('metamaskAccountChanged', this.handleAccountChange);
    if (window.ethereum && this.accountsHandler) {
      window.ethereum.removeListener('accountsChanged', this.accountsHandler);
    }
  }

  handleAccountChange = () => {
    this.initBlockchain();
  };

  initBlockchain = async (passedAccounts = null) => {
    try {
      const web3 = await getWeb3();

      let accounts = passedAccounts || (await web3.eth.getAccounts());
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
        null;

      const networkId = await web3.eth.net.getId();
      const deployedNetwork =
        newsDetection.networks[networkId] ||
        newsDetection.networks['1337'] ||
        newsDetection.networks['5777'];

      if (!deployedNetwork || !deployedNetwork.address) {
        throw new Error(
          `Contract not deployed on Network ID ${networkId}. Please migrate contracts to Ganache.`
        );
      }

      const instance = new web3.eth.Contract(
        newsDetection.abi,
        deployedNetwork.address
      );

      const admin = await instance.methods.getAdmin().call();
      const isAdmin = Boolean(
        currentAccount &&
          admin &&
          currentAccount.toLowerCase() === admin.toLowerCase()
      );

      this.setState({
        web3: web3,
        newsDetectionInstance: instance,
        account: currentAccount,
        isAdmin: isAdmin,
      });

      // Get newsDetection start and end values
      const start = await instance.methods.getStart().call();
      this.setState({ elStarted: start });

      const end = await instance.methods.getEnd().call();
      this.setState({ elEnded: end });

      // Getting newsDetection details from the contract
      const adminName = await instance.methods.getAdminName().call();
      const adminEmail = await instance.methods.getAdminEmail().call();
      const newsdetectionTitle = await instance.methods.getnewsDetectionTitle().call();

      this.setState({
        elDetails: {
          adminName: adminName,
          adminEmail: adminEmail,
          newsdetectionTitle: newsdetectionTitle,
        },
      });
    } catch (error) {
      console.error('Home initialization error:', error);
    }
  };

  handleSwitchAccountPrompt = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({
          method: 'wallet_requestPermissions',
          params: [{ eth_accounts: {} }],
        });
        await this.initBlockchain();
      } catch (err) {
        console.warn('User cancelled account switch:', err);
      }
    }
  };

  // Alert Modal
  openAlert = (title, message, type = 'info') => {
    this.setState({
      confirmModal: {
        isOpen: true,
        type: type,
        title: title,
        message: message,
        confirmText: 'Dismiss',
        isProcessing: false,
        onClose: () => this.setState({ confirmModal: null }),
        onConfirm: () => this.setState({ confirmModal: null }),
      },
    });
  };

  promptEndRound = () => {
    this.setState({
      confirmModal: {
        isOpen: true,
        type: 'danger',
        title: 'Conclude Evaluation Round?',
        message:
          'Are you sure you want to officially end this round? Evaluators will no longer be able to submit votes, and the results will be locked for final NLP synthesis.',
        confirmText: 'Yes, End Round',
        cancelText: 'Cancel',
        isProcessing: false,
        onClose: () => this.setState({ confirmModal: null }),
        onConfirm: this.endnewsDetection,
      },
    });
  };

  endnewsDetection = async () => {
    this.setState((prev) => ({
      confirmModal: prev.confirmModal
        ? {
            ...prev.confirmModal,
            isProcessing: true,
            processingText: 'Ending session on MetaMask...',
          }
        : null,
    }));
    try {
      await this.state.newsDetectionInstance.methods
        .endnewsDetection()
        .send({ from: this.state.account, gas: 1000000 });
      this.setState({ confirmModal: null });
      window.location.reload();
    } catch (err) {
      console.error(err);
      this.setState({ confirmModal: null });
      this.openAlert(
        'Action Cancelled',
        err.message?.includes('User denied')
          ? 'Transaction was rejected in MetaMask.'
          : `Failed to end session: ${err.message}`,
        'warning'
      );
    }
  };

  // register and start newsDetection
  registernewsDetection = async (data) => {
    try {
      await this.state.newsDetectionInstance.methods
        .setnewsDetectionDetails(
          data.adminFName.toLowerCase() + ' ' + data.adminLName.toLowerCase(),
          data.adminEmail.toLowerCase(),
          data.newsdetectionTitle.toLowerCase()
        )
        .send({ from: this.state.account, gas: 1000000 });
      window.location.reload();
    } catch (err) {
      console.error(err);
      this.openAlert(
        'Setup Error',
        err.message?.includes('User denied')
          ? 'Transaction was rejected in MetaMask.'
          : `Failed to initialize session: ${err.message}`,
        'warning'
      );
    }
  };

  render() {
    const portalRole = sessionStorage.getItem('portalRole') || this.state.portalRole;

    // 1. Landing Page: If user has not selected and authenticated into a portal
    if (!portalRole) {
      return <LandingPage />;
    }

    // 2. Loading state while Web3 initializes
    if (!this.state.web3) {
      const isAdminPortal = portalRole === 'admin';
      return (
        <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#040805] text-[#E6F4EA] font-mono">
          {isAdminPortal ? <NavbarAdmin /> : <Navbar />}
          <SkeletonLoader label="Connecting to Web3 & Ethereum Network..." />
        </div>
      );
    }

    const isAdminView = portalRole === 'admin';

    return (
      <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#040805] text-[#E6F4EA] font-mono">
        {isAdminView ? <NavbarAdmin /> : <Navbar />}

        <TopHeader
          account={this.state.account}
          tickerText={
            this.state.elStarted && !this.state.elEnded
              ? 'CONSENSUS_ROUND = ACTIVE • GANACHE (5777)'
              : 'ETH_L1 = GANACHE (5777) • STANDBY'
          }
          badgeText={isAdminView ? 'ROLE: ROOT_ADMIN' : 'ROLE: EVALUATOR'}
          onSwitchWallet={this.handleSwitchAccountPrompt}
        />

        <main className="pb-12">
          {isAdminView ? this.renderAdminPortal() : this.renderEvaluatorPortal()}
        </main>

        {/* Custom Confirmation / Alert Modal */}
        {this.state.confirmModal && (
          <ConfirmModal
            isOpen={this.state.confirmModal.isOpen}
            type={this.state.confirmModal.type}
            title={this.state.confirmModal.title}
            message={this.state.confirmModal.message}
            confirmText={this.state.confirmModal.confirmText}
            cancelText={this.state.confirmModal.cancelText}
            isProcessing={this.state.confirmModal.isProcessing}
            processingText={this.state.confirmModal.processingText}
            onClose={
              this.state.confirmModal.onClose ||
              (() => this.setState({ confirmModal: null }))
            }
            onConfirm={this.state.confirmModal.onConfirm}
          />
        )}
      </div>
    );
  }

  // ================= ADMIN PORTAL =================
  renderAdminPortal = () => {
    const isActive = this.state.elStarted && !this.state.elEnded;

    return (
      <div className="w-full max-w-6xl mx-auto py-6 px-4 md:px-8 space-y-6">
        {!this.state.elStarted && !this.state.elEnded ? (
          <>
            {/* Top Light-Grey Summary Banner */}
            <section className="bg-[#070D09] border border-[#163320] text-[#E6F4EA] rounded-xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-block px-2.5 py-1 rounded-md bg-[#0A120D] border border-[#163320] text-[#E6F4EA] text-[11px] font-bold uppercase tracking-wider">
                  Setup Required • Init Round
                </span>
                <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#E6F4EA]">
                  Initialize Verification Session
                </h1>
                <p className="text-xs text-[#7A9984] leading-relaxed">
                  Configure your administrative identity and title the new verification round. Parameters commit directly into Ethereum smart contract memory.
                </p>
              </div>
            </section>

            {/* Asymmetric Grid for Admin Setup */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-[#0A120D] border border-[#163320] rounded-xl p-6">
                <this.AdminSetupForm />
              </div>

              <div className="lg:col-span-5 bg-[#070D09] border border-[#163320] text-[#E6F4EA] rounded-xl p-6 divide-y divide-[#163320]">
                <div className="pb-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-[#7A9984] block">Contract Authority</span>
                    <div className="text-xl font-bold text-[#E6F4EA] tabular-nums">Account #0</div>
                    <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-[#0B1910] text-[#22FF77]">
                      Root Signer
                    </span>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-[#0B1910] text-[#22FF77] flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                </div>
                <div className="pt-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-[#7A9984] block">Network Target</span>
                    <div className="text-xl font-bold text-[#E6F4EA] tabular-nums">Ganache 5777</div>
                    <span className="text-[11px] text-[#7A9984]">Local EVM Consensus</span>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-[#0A120D] border border-[#163320] text-[#E6F4EA] flex items-center justify-center">
                    <Activity className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Top Light-Grey Summary Banner */}
            <section className="bg-[#070D09] border border-[#163320] text-[#E6F4EA] rounded-xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0B1910] text-[#22FF77] text-[11px] font-bold uppercase tracking-wider">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22FF77]" />
                  <span>{isActive ? 'Round Active • Ganache L1' : 'Round Concluded'}</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#E6F4EA] capitalize">
                  {this.state.elDetails.newsdetectionTitle || 'Misinformation Verification Session'}
                </h1>
                <p className="text-xs text-[#7A9984] leading-relaxed">
                  Administered by <span className="text-[#E6F4EA] font-semibold">{this.state.elDetails.adminName}</span> ({this.state.elDetails.adminEmail}). All claims and evaluator approvals are notarized on Ethereum.
                </p>
              </div>

              {isActive && (
                <button
                  onClick={this.promptEndRound}
                  type="button"
                  className="bg-[#22FF77] hover:bg-[#3DFF88] text-[#040805] px-4 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 flex-shrink-0"
                >
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Terminate & Lock Round</span>
                </button>
              )}
            </section>

            {/* Two-Column Asymmetric Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Primary White Interactive Card */}
              <div className="lg:col-span-7 bg-[#0A120D] border border-[#163320] rounded-xl p-6 space-y-6">
                {/* Segmented Tab Bar */}
                <div className="flex p-1 bg-[#070D09] rounded-lg border border-[#163320] text-xs">
                  <button
                    type="button"
                    onClick={() => this.setState({ adminTab: 'commands' })}
                    className={`flex-1 py-2 px-3 rounded-md font-semibold transition-colors cursor-pointer ${
                      this.state.adminTab === 'commands'
                        ? 'bg-[#0A120D] text-[#E6F4EA] border border-[#163320]'
                        : 'text-[#7A9984] hover:text-[#E6F4EA] border border-transparent'
                    }`}
                  >
                    ADMIN OPERATIONS
                  </button>
                  <button
                    type="button"
                    onClick={() => this.setState({ adminTab: 'ledger' })}
                    className={`flex-1 py-2 px-3 rounded-md font-semibold transition-colors cursor-pointer ${
                      this.state.adminTab === 'ledger'
                        ? 'bg-[#0A120D] text-[#E6F4EA] border border-[#163320]'
                        : 'text-[#7A9984] hover:text-[#E6F4EA] border border-transparent'
                    }`}
                  >
                    LEDGER & AI
                  </button>
                </div>

                {this.state.adminTab === 'commands' ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl border border-[#163320] bg-[#040805] space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A9984]">
                        01 / Evidence Ingestion
                      </span>
                      <h3 className="text-sm font-bold text-[#E6F4EA]">
                        Publish Claims & Document Evidence
                      </h3>
                      <p className="text-xs text-[#7A9984]">
                        Submit headlines, live URLs, or PDF/DOCX documents with IPFS pinning and NLP pre-scan.
                      </p>
                      <div className="pt-1">
                        <Link
                          to="/AddNews"
                          className="inline-flex items-center gap-1.5 bg-[#22FF77] hover:bg-[#3DFF88] text-[#040805] px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                        >
                          <FilePlus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>Open Publisher Portal</span>
                        </Link>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-[#163320] bg-[#040805] space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A9984]">
                        02 / Access Control
                      </span>
                      <h3 className="text-sm font-bold text-[#E6F4EA]">
                        Authenticate Evaluator Registry
                      </h3>
                      <p className="text-xs text-[#7A9984]">
                        Approve verified journalists and subject experts or revoke compromised accounts.
                      </p>
                      <div className="pt-1">
                        <Link
                          to="/Verification"
                          className="inline-flex items-center gap-1.5 bg-[#0A120D] hover:bg-[#070D09] border-[1.5px] border-[#22FF77] text-[#E6F4EA] px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                        >
                          <UserCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>Manage Evaluators</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl border border-[#163320] bg-[#040805] space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A9984]">
                        03 / Dual Synthesis
                      </span>
                      <h3 className="text-sm font-bold text-[#E6F4EA]">
                        Consensus Ledger & Transformer AI
                      </h3>
                      <p className="text-xs text-[#7A9984]">
                        Inspect finalized on-chain tallies, continuous NLP weights, and QR authenticity certificates.
                      </p>
                      <div className="pt-1 flex flex-wrap gap-2.5">
                        <Link
                          to="/Final_Outcomes"
                          className="inline-flex items-center gap-1.5 bg-[#22FF77] hover:bg-[#3DFF88] text-[#040805] px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                        >
                          <Cpu className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>View Dual AI Analysis</span>
                        </Link>
                        <Link
                          to="/Outcomes"
                          className="inline-flex items-center gap-1.5 bg-[#0A120D] hover:bg-[#070D09] border-[1.5px] border-[#22FF77] text-[#E6F4EA] px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                        >
                          <span>Consensus Ledger</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {/* Key-Value Metadata List */}
                <div className="border-t border-[#163320] pt-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#7A9984]">Session Status</span>
                    <span className="font-bold text-[#E6F4EA] tabular-nums">
                      {isActive ? 'ACTIVE' : 'CONCLUDED'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#7A9984]">Administrator</span>
                    <span className="font-bold text-[#E6F4EA]">{this.state.elDetails.adminName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#7A9984]">Ethereum Network</span>
                    <span className="font-bold text-[#E6F4EA] tabular-nums">Ganache (5777)</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Light-Grey Stats Stack */}
              <div className="lg:col-span-5 bg-[#070D09] border border-[#163320] text-[#E6F4EA] rounded-xl p-6 divide-y divide-[#163320]">
                <div className="pb-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-[#7A9984] block">Round State</span>
                    <div className="text-2xl font-bold text-[#E6F4EA] tabular-nums tracking-[-0.02em]">
                      {isActive ? 'LIVE' : 'LOCKED'}
                    </div>
                    <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-[#0B1910] text-[#22FF77]">
                      {isActive ? 'Accepting Votes' : 'Finalized'}
                    </span>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-[#0B1910] text-[#22FF77] flex items-center justify-center flex-shrink-0">
                    <Activity className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                </div>

                <div className="py-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-[#7A9984] block">Verification Engine</span>
                    <div className="text-2xl font-bold text-[#E6F4EA] tabular-nums tracking-[-0.02em]">
                      50% / 50%
                    </div>
                    <span className="text-[11px] text-[#7A9984]">On-Chain + NLP Synthesis</span>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-[#0A120D] border border-[#163320] text-[#E6F4EA] flex items-center justify-center flex-shrink-0">
                    <Cpu className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                </div>

                <div className="pt-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-[#7A9984] block">Quick Navigation</span>
                    <div className="text-lg font-bold text-[#E6F4EA]">Smart Contract</div>
                    <div className="pt-1 flex items-center gap-3 text-xs">
                      <Link to="/AddNews" className="text-[#E6F4EA] font-semibold underline hover:text-[#7A9984] flex items-center gap-1">
                        <span>Add News</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                      <Link to="/Verification" className="text-[#E6F4EA] font-semibold underline hover:text-[#7A9984] flex items-center gap-1">
                        <span>Evaluators</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-[#0A120D] border border-[#163320] text-[#E6F4EA] flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  AdminSetupForm = () => {
    const {
      handleSubmit,
      register,
      formState: { errors },
    } = useForm();

    const onSubmit = (data) => {
      this.registernewsDetection(data);
    };

    return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#7A9984] mb-1.5">First Name *</label>
            <input
              className="bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] p-2.5 rounded-lg w-full text-xs outline-none transition-colors"
              placeholder="e.g. John"
              {...register('adminFName', { required: true })}
            />
            {errors.adminFName && (
              <span className="text-xs text-rose-600 mt-1 block">First name is required</span>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-[#7A9984] mb-1.5">Last Name *</label>
            <input
              className="bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] p-2.5 rounded-lg w-full text-xs outline-none transition-colors"
              placeholder="e.g. Doe"
              {...register('adminLName', { required: true })}
            />
            {errors.adminLName && (
              <span className="text-xs text-rose-600 mt-1 block">Last name is required</span>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#7A9984] mb-1.5">Email *</label>
          <input
            className="bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] p-2.5 rounded-lg w-full text-xs outline-none transition-colors"
            placeholder="e.g. admin@news.org"
            type="email"
            {...register('adminEmail', { required: true })}
          />
          {errors.adminEmail && (
            <span className="text-xs text-rose-600 mt-1 block">Valid email is required</span>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#7A9984] mb-1.5">
            Fact-Checking Session Title *
          </label>
          <input
            className="bg-[#0A120D] border border-[#163320] focus:border-[#22FF77] text-[#E6F4EA] p-2.5 rounded-lg w-full text-xs outline-none transition-colors"
            placeholder="e.g. 2026 Global Election Misinformation Verification"
            {...register('newsdetectionTitle', { required: true })}
          />
          {errors.newsdetectionTitle && (
            <span className="text-xs text-rose-600 mt-1 block">Session title is required</span>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-[#22FF77] hover:bg-[#3DFF88] text-[#040805] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
        >
          Initialize & Start Session
        </button>
      </form>
    );
  };

  // ================= EVALUATOR PORTAL =================
  renderEvaluatorPortal = () => {
    if (!this.state.elStarted && !this.state.elEnded) {
      return (
        <div className="w-full max-w-6xl mx-auto py-8 px-4 md:px-8">
          <div className="bg-[#0A120D] border border-[#163320] rounded-xl p-8 max-w-xl space-y-4">
            <span className="inline-block px-2.5 py-1 rounded-md bg-[#070D09] text-[#7A9984] text-[11px] font-bold uppercase tracking-wider">
              Standby • Session Inactive
            </span>
            <h2 className="text-xl font-bold tracking-[-0.02em] text-[#E6F4EA]">
              Evaluation Session Not Initialized
            </h2>
            <p className="text-xs text-[#7A9984] leading-relaxed">
              The administrator has not initialized this round yet. You can still register your evaluator credentials so you are ready to evaluate claims once the session begins.
            </p>
            <div className="pt-2">
              <Link
                to="/Registration"
                className="inline-flex items-center gap-1.5 bg-[#22FF77] hover:bg-[#3DFF88] text-[#040805] px-4 py-2.5 rounded-lg text-xs font-bold transition-colors"
              >
                <span>Go to Evaluator Registration</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return <UserHome el={this.state.elDetails} />;
  };
}
