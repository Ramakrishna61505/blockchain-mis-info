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
        <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
          {isAdminPortal ? <NavbarAdmin /> : <Navbar />}
          <SkeletonLoader label="Connecting to Ethereum Network..." />
        </div>
      );
    }

    const isAdminView = portalRole === 'admin';

    return (
      <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans obs-ambient-glow">
        {isAdminView ? <NavbarAdmin /> : <Navbar />}

        <TopHeader
          account={this.state.account}
          tickerText={
            this.state.elStarted && !this.state.elEnded
              ? 'Verification Round Active'
              : 'Session Standby'
          }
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
      <div className="w-full max-w-6xl mx-auto py-8 px-4 md:px-8 space-y-6">
        {!this.state.elStarted && !this.state.elEnded ? (
          <>
            {/* Top Setup Banner */}
            <section className="obs-card p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <span className="obs-eyebrow-active block">
                  Session Initialization
                </span>
                <h1 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[#F2F2F2]">
                  Initialize Verification Session
                </h1>
                <p className="text-xs text-[#9A9B94] leading-relaxed">
                  Configure governance identity and title the new verification round. Parameters commit directly to the Ethereum smart contract.
                </p>
              </div>
            </section>

            {/* Asymmetric Grid for Admin Setup */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 obs-window p-6">
                <this.AdminSetupForm />
              </div>

              <div className="lg:col-span-5 obs-card p-6 space-y-6">
                <div className="obs-top-rule flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="obs-eyebrow block">CONTRACT AUTHORITY</span>
                    <div className="font-display text-xl font-medium text-[#F2F2F2]">
                      Deployer Signer
                    </div>
                    <span className="text-xs text-[#B5C200] block">
                      Smart Contract Owner
                    </span>
                  </div>
                  <div className="h-10 w-10 rounded-[10px] bg-[#0B0B0B] border border-[#222222] text-[#B5C200] flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                </div>
                <div className="border-t border-white/[0.08] pt-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="obs-eyebrow block">EXECUTION LAYER</span>
                    <div className="font-display text-xl font-medium text-[#F2F2F2]">
                      Ethereum EVM
                    </div>
                    <span className="text-xs text-[#9A9B94]">
                      On-Chain State Machine
                    </span>
                  </div>
                  <div className="h-10 w-10 rounded-[10px] bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center">
                    <Activity className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Top Executive Banner */}
            <section className="obs-card p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-2.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 obs-eyebrow-active">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B5C200]" />
                  <span>{isActive ? 'Verification Session Active' : 'Round Concluded'}</span>
                </div>
                <h1 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[#F2F2F2] capitalize">
                  {this.state.elDetails.newsdetectionTitle || 'Misinformation Verification Session'}
                </h1>
                <p className="text-xs text-[#9A9B94] leading-relaxed">
                  Administered by <span className="text-[#F2F2F2] font-medium">{this.state.elDetails.adminName}</span> ({this.state.elDetails.adminEmail}). All claims and evaluator approvals are notarized on Ethereum.
                </p>
              </div>

              {isActive && (
                <button
                  onClick={this.promptEndRound}
                  type="button"
                  className="obs-btn-primary px-4 py-2.5 text-xs cursor-pointer flex items-center gap-2 flex-shrink-0"
                >
                  <Lock className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Terminate &amp; Lock Round</span>
                </button>
              )}
            </section>

            {/* Two-Column Asymmetric Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Obsidian Operations Window */}
              <div className="lg:col-span-7 obs-window p-6 space-y-6">
                {/* Segmented Tab Bar */}
                <div className="flex p-1 bg-[#111111] rounded-[10px] border border-[#222222] text-xs">
                  <button
                    type="button"
                    onClick={() => this.setState({ adminTab: 'commands' })}
                    className={`flex-1 py-2 px-3 rounded-[7px] font-medium transition-colors cursor-pointer ${
                      this.state.adminTab === 'commands'
                        ? 'bg-[#B5C200] text-[#111111] font-semibold'
                        : 'text-[#9A9B94] hover:text-[#F2F2F2]'
                    }`}
                  >
                    Operations
                  </button>
                  <button
                    type="button"
                    onClick={() => this.setState({ adminTab: 'ledger' })}
                    className={`flex-1 py-2 px-3 rounded-[7px] font-medium transition-colors cursor-pointer ${
                      this.state.adminTab === 'ledger'
                        ? 'bg-[#B5C200] text-[#111111] font-semibold'
                        : 'text-[#9A9B94] hover:text-[#F2F2F2]'
                    }`}
                  >
                    Ledger &amp; AI
                  </button>
                </div>

                {this.state.adminTab === 'commands' ? (
                  <div className="space-y-4">
                    <div className="p-5 rounded-[12px] border border-white/[0.08] bg-[#1C1D18]/60 space-y-2.5">
                      <span className="obs-eyebrow-active block">
                        Evidence Ingestion
                      </span>
                      <h3 className="font-display text-base font-medium text-[#F2F2F2]">
                        Publish Claims &amp; Document Evidence
                      </h3>
                      <p className="text-xs text-[#9A9B94]">
                        Submit headlines, live URLs, or PDF/DOCX documents with IPFS pinning and NLP pre-scan.
                      </p>
                      <div className="pt-1">
                        <Link
                          to="/AddNews"
                          className="inline-flex items-center gap-2 obs-btn-primary px-4 py-2 text-xs"
                        >
                          <FilePlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Open Publisher Portal</span>
                        </Link>
                      </div>
                    </div>

                    <div className="p-5 rounded-[12px] border border-white/[0.08] bg-[#1C1D18]/60 space-y-2.5">
                      <span className="obs-eyebrow block">
                        Access Control
                      </span>
                      <h3 className="font-display text-base font-medium text-[#F2F2F2]">
                        Authenticate Evaluator Registry
                      </h3>
                      <p className="text-xs text-[#9A9B94]">
                        Approve verified journalists and subject experts or revoke compromised accounts.
                      </p>
                      <div className="pt-1">
                        <Link
                          to="/Verification"
                          className="inline-flex items-center gap-2 obs-btn-secondary px-4 py-2 text-xs"
                        >
                          <UserCheck className="h-3.5 w-3.5 text-[#B5C200]" strokeWidth={1.5} />
                          <span>Manage Evaluators</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-5 rounded-[12px] border border-white/[0.08] bg-[#1C1D18]/60 space-y-2.5">
                      <span className="obs-eyebrow-active block">
                        Dual Synthesis
                      </span>
                      <h3 className="font-display text-base font-medium text-[#F2F2F2]">
                        Consensus Ledger &amp; Transformer AI
                      </h3>
                      <p className="text-xs text-[#9A9B94]">
                        Inspect finalized on-chain tallies, continuous NLP weights, and printable audit reports.
                      </p>
                      <div className="pt-1 flex flex-wrap gap-2.5">
                        <Link
                          to="/Final_Outcomes"
                          className="inline-flex items-center gap-2 obs-btn-primary px-4 py-2 text-xs"
                        >
                          <Cpu className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>View Dual AI Analysis</span>
                        </Link>
                        <Link
                          to="/Outcomes"
                          className="inline-flex items-center gap-2 obs-btn-secondary px-4 py-2 text-xs"
                        >
                          <span>Consensus Ledger</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {/* Key-Value Metadata List */}
                <div className="border-t border-[#222222] pt-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#9A9B94]">Session Status</span>
                    <span className="font-mono font-semibold text-[#B5C200] tabular-nums">
                      {isActive ? 'ACTIVE' : 'CONCLUDED'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#9A9B94]">Session Steward</span>
                    <span className="font-medium text-[#F2F2F2]">{this.state.elDetails.adminName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#9A9B94]">Execution Network</span>
                    <span className="font-mono font-medium text-[#F2F2F2]">Ethereum L1</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Top-Bordered Stats Stack */}
              <div className="lg:col-span-5 obs-card p-6 space-y-6">
                <div className="obs-top-rule flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="obs-eyebrow block">ROUND STATE</span>
                    <div className="font-display text-2xl font-medium text-[#F2F2F2] font-mono tabular-nums">
                      {isActive ? 'ACTIVE' : 'LOCKED'}
                    </div>
                    <span className="text-xs text-[#B5C200] block">
                      {isActive ? 'Accepting Evaluations' : 'Consensus Finalized'}
                    </span>
                  </div>
                  <div className="h-10 w-10 rounded-[10px] bg-[#0B0B0B] border border-[#222222] text-[#B5C200] flex items-center justify-center flex-shrink-0">
                    <Activity className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                </div>

                <div className="border-t border-white/[0.08] pt-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="obs-eyebrow block">VERIFICATION ENGINE</span>
                    <div className="font-display text-2xl font-medium text-[#F2F2F2] font-mono tabular-nums">
                      50% / 50%
                    </div>
                    <span className="text-xs text-[#9A9B94]">On-Chain + NLP Synthesis</span>
                  </div>
                  <div className="h-10 w-10 rounded-[10px] bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center flex-shrink-0">
                    <Cpu className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                </div>

                <div className="border-t border-white/[0.08] pt-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="obs-eyebrow block">QUICK NAVIGATION</span>
                    <div className="font-display text-lg font-medium text-[#F2F2F2]">Smart Contract</div>
                    <div className="pt-1 flex items-center gap-3 text-xs">
                      <Link to="/AddNews" className="text-[#B5C200] font-medium hover:underline flex items-center gap-1">
                        <span>Publish Claim</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                      <Link to="/Verification" className="text-[#F2F2F2] font-medium hover:text-[#B5C200] flex items-center gap-1">
                        <span>Evaluators</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                  <div className="h-10 w-10 rounded-[10px] bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center flex-shrink-0">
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
            <label className="block text-xs font-medium text-[#9A9B94] mb-1.5">First Name *</label>
            <input
              className="bg-[#0B0B0B] border border-[#2A2B26] focus:border-[#B5C200] text-[#F2F2F2] placeholder-[#6B6C66] p-2.5 rounded-[10px] w-full text-xs outline-none transition-colors"
              placeholder="e.g. Elena"
              {...register('adminFName', { required: true })}
            />
            {errors.adminFName && (
              <span className="text-xs text-rose-400 mt-1 block">First name is required</span>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9A9B94] mb-1.5">Last Name *</label>
            <input
              className="bg-[#0B0B0B] border border-[#2A2B26] focus:border-[#B5C200] text-[#F2F2F2] placeholder-[#6B6C66] p-2.5 rounded-[10px] w-full text-xs outline-none transition-colors"
              placeholder="e.g. Vance"
              {...register('adminLName', { required: true })}
            />
            {errors.adminLName && (
              <span className="text-xs text-rose-400 mt-1 block">Last name is required</span>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#9A9B94] mb-1.5">Email *</label>
          <input
            className="bg-[#0B0B0B] border border-[#2A2B26] focus:border-[#B5C200] text-[#F2F2F2] placeholder-[#6B6C66] p-2.5 rounded-[10px] w-full text-xs outline-none transition-colors"
            placeholder="governance@factverify.org"
            type="email"
            {...register('adminEmail', { required: true })}
          />
          {errors.adminEmail && (
            <span className="text-xs text-rose-400 mt-1 block">Valid email is required</span>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#9A9B94] mb-1.5">
            Verification Session Title *
          </label>
          <input
            className="bg-[#0B0B0B] border border-[#2A2B26] focus:border-[#B5C200] text-[#F2F2F2] placeholder-[#6B6C66] p-2.5 rounded-[10px] w-full text-xs outline-none transition-colors"
            placeholder="e.g. Global Policy & Media Verification 2026"
            {...register('newsdetectionTitle', { required: true })}
          />
          {errors.newsdetectionTitle && (
            <span className="text-xs text-rose-400 mt-1 block">Session title is required</span>
          )}
        </div>

        <button
          type="submit"
          className="w-full obs-btn-primary py-2.5 px-4 text-xs cursor-pointer"
        >
          Initialize &amp; Start Session
        </button>
      </form>
    );
  };

  // ================= EVALUATOR PORTAL =================
  renderEvaluatorPortal = () => {
    if (!this.state.elStarted && !this.state.elEnded) {
      return (
        <div className="w-full max-w-6xl mx-auto py-8 px-4 md:px-8">
          <div className="obs-window p-8 max-w-xl space-y-4">
            <span className="obs-eyebrow block">
              Awaiting Initialization
            </span>
            <h2 className="font-display text-xl font-medium tracking-[-0.03em] text-[#F2F2F2]">
              Evaluation Session Not Initialized
            </h2>
            <p className="text-xs text-[#9A9B94] leading-relaxed">
              The verification round has not been started yet. You can still register your evaluator credentials so you are accredited once the session begins.
            </p>
            <div className="pt-2">
              <Link
                to="/Registration"
                className="inline-flex items-center gap-2 obs-btn-primary px-4 py-2.5 text-xs"
              >
                <span>Go to Evaluator Registration</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return <UserHome el={this.state.elDetails} />;
  };
}
