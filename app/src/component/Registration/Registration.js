// Node modules
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { Users, ShieldCheck, Globe, ArrowLeftRight } from 'lucide-react';

// Components
import Navbar from '../Navbar/Navigation';
import NavbarAdmin from '../Navbar/NavigationAdmin';
import TopHeader from '../Navbar/TopHeader';
import SkeletonLoader from '../SkeletonLoader';
import ConfirmModal from '../ConfirmModal';

// CSS

// Contract
import getWeb3 from '../../getWeb3';
import newsDetection from '../../contracts/newsDetection.json';

export default class Registration extends Component {
  constructor(props) {
    super(props);
    this.state = {
      newsDetectionInstance: undefined,
      web3: null,
      account: null,
      isAdmin: false,
      isElStarted: false,
      isElEnded: false,
      evaluatorCount: undefined,
      evaluatorName: '',
      evaluatorIdn: '',
      evaluatorProfession: '',
      evaluators: [],
      currentEvaluator: {
        address: undefined,
        name: null,
        idn: null,
        profession:null,
        hasVoted: false,
        isVerified: false,
        isRegistered: false,
      },
      confirmModal: null,
    };
  }

  componentDidMount = async () => {
    try {
      // Get network provider and web3 instance.
      const web3 = await getWeb3();

      // Use web3 to get the user's accounts.
      const accounts = await web3.eth.getAccounts();

      // Get the contract instance.
      const networkId = await web3.eth.net.getId();
      const deployedNetwork = newsDetection.networks[networkId];
      const instance = new web3.eth.Contract(
        newsDetection.abi,
        deployedNetwork && deployedNetwork.address
      );

      // Set web3, accounts, and contract to the state, and then proceed with an
      // example of interacting with the contract's methods.
      const currentAccount = accounts[0] || '';
      this.setState({
        web3: web3,
        newsDetectionInstance: instance,
        account: currentAccount,
      });

      // Admin account and verification
      const admin = await instance.methods.getAdmin().call();
      if (currentAccount && admin && currentAccount.toLowerCase() === admin.toLowerCase()) {
        this.setState({ isAdmin: true });
      }

      // Get start and end values
      const start = await instance.methods.getStart().call();
      this.setState({ isElStarted: start });
      const end = await instance.methods.getEnd().call();
      this.setState({ isElEnded: end });

      // Total number of evaluators
      const evaluatorCount = await instance.methods.getTotalEvaluator().call();
      const totalEvaluators = parseInt(evaluatorCount) || 0;
      this.setState({ evaluatorCount: totalEvaluators });

      // Loading all the evaluators
      const loadedEvaluators = [];
      for (let i = 0; i < totalEvaluators; i++) {
        const evaluatorAddress = await instance.methods.evaluators(i).call();
        const evaluator = await instance.methods.evaluatorDetails(evaluatorAddress).call();
        loadedEvaluators.push({
          address: evaluator.evaluatorAddress,
          name: evaluator.name,
          idn: evaluator.idn,
          profession: evaluator.profession,
          hasVoted: evaluator.hasVoted,
          isVerified: evaluator.isVerified,
          isRegistered: evaluator.isRegistered,
        });
      }
      this.setState({ evaluators: loadedEvaluators });

      // Loading current evaluator
      if (currentAccount) {
        const evaluator = await instance.methods.evaluatorDetails(currentAccount).call();
        this.setState({
          currentEvaluator: {
            address: evaluator.evaluatorAddress,
            name: evaluator.name,
          idn: evaluator.idn,
          profession: evaluator.profession,
          hasVoted: evaluator.hasVoted,
          isVerified: evaluator.isVerified,
          isRegistered: evaluator.isRegistered,
        },
      });
      }
    } catch (error) {
      // Catch any errors for any of the above operations.
      console.error(error);
      this.openAlertModal(
        "Connection Error",
        "Failed to load web3, accounts, or contract. Check console for details.",
        "danger"
      );
    }
  };

  openAlertModal = (title, message, type = 'info') => {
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

  switchMetaMaskAccount = async () => {
    try {
      if (window.ethereum) {
        await window.ethereum.request({
          method: "wallet_requestPermissions",
          params: [{ eth_accounts: {} }],
        });
        window.location.reload();
      } else {
        this.openAlertModal("MetaMask Not Detected", "Please install or unlock the MetaMask browser extension.", "warning");
      }
    } catch (err) {
      console.error("Account switch error:", err);
    }
  };

  updateEvaluatorName = (event) => {
    this.setState({ evaluatorName: event.target.value });
  };
  updateEvaluatorIdn = (event) => {
    this.setState({ evaluatorIdn: event.target.value });
  };
  updateEvaluatorProfession = (event) => {
    this.setState({ evaluatorProfession: event.target.value });
  };  

  promptRegister = (event) => {
    if (event && event.preventDefault) {
      event.preventDefault();
    }
    const { evaluatorName, evaluatorIdn, evaluatorProfession, account } = this.state;
    if (!evaluatorName || !evaluatorIdn) {
      this.openAlertModal("Required Information Missing", "Please provide both your Name and ID number to register.", "warning");
      return;
    }

    this.setState({
      confirmModal: {
        isOpen: true,
        type: 'confirm',
        title: 'Register Evaluator Identity',
        message: `You are about to register on the blockchain as: ${evaluatorName} (${evaluatorProfession || 'Fact-Checker'}), ID: ${evaluatorIdn}. Address: ${account}. An admin will authenticate your profile before you can submit evaluation votes.`,
        confirmText: 'Sign & Register on Chain',
        cancelText: 'Cancel',
        isProcessing: false,
        onClose: () => this.setState({ confirmModal: null }),
        onConfirm: this.registerAsEvaluator,
      },
    });
  };

  registerAsEvaluator = async () => {
    const { evaluatorName, evaluatorIdn, evaluatorProfession, account, newsDetectionInstance } = this.state;

    this.setState((prev) => ({
      confirmModal: prev.confirmModal
        ? { ...prev.confirmModal, isProcessing: true, processingText: 'Signing registration in MetaMask...' }
        : null,
    }));

    try {
      await newsDetectionInstance.methods
        .registerAsEvaluator(
          evaluatorName,
          String(evaluatorIdn),
          evaluatorProfession || "Evaluator"
        )
        .send({ from: account, gas: 1000000 });

      this.setState({ confirmModal: null });
      window.location.reload();
    } catch (error) {
      console.error("Registration error:", error);
      this.setState({ confirmModal: null });
      this.openAlertModal(
        "Registration Cancelled",
        error.message?.includes("User denied")
          ? "You rejected the transaction in MetaMask."
          : `Failed to register evaluator on blockchain: ${error.message || "Unknown error"}`,
        "warning"
      );
    }
  };
  render() {
    const isPortalAdmin = sessionStorage.getItem('portalRole') === 'admin';

    if (!this.state.web3) {
      return (
        <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#DDD7CC] text-[#12131A] font-mono">
          {isPortalAdmin ? <NavbarAdmin /> : <Navbar />}
          <SkeletonLoader label="Loading Evaluator Registry..." />
        </div>
      );
    }
    return (
      <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#DDD7CC] text-[#12131A] font-mono">
        {isPortalAdmin ? <NavbarAdmin /> : <Navbar />}

        <TopHeader
          account={this.state.account}
          tickerText={`REGISTERED_EVALUATORS = ${this.state.evaluators.length} • GANACHE (5777)`}
          badgeText="ACCREDITATION"
          onSwitchWallet={this.switchMetaMaskAccount}
        />

        <div className="w-full max-w-6xl mx-auto py-6 px-4 md:px-8 space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#6E7180]">
                Identity & Credentials
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#12131A] mt-1">
                Evaluator Accreditation
              </h1>
            </div>
            {this.state.isAdmin && (
              <Link
                to="/Verification"
                className="bg-[#EAE4D9] hover:bg-[#D1C9BC] border-[1.5px] border-[#12131A] text-[#12131A] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors self-start sm:self-auto"
              >
                Authenticate Evaluators
              </Link>
            )}
          </div>

          {/* Two-Column Asymmetric Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Primary White Accreditation Form Card */}
            <div className="lg:col-span-7 bg-[#EAE4D9] border border-[#C2B9AA] rounded-xl p-6 space-y-5">
              <div className="border-b border-[#C2B9AA] pb-3">
                <h2 className="text-sm font-bold text-[#12131A]">
                  Submit Accreditation Profile
                </h2>
                <p className="text-xs text-[#6E7180] mt-0.5">
                  Register your journalism or fact-checking credentials on Ethereum.
                </p>
              </div>

              <form className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5 text-xs">
                    <label className="font-medium text-[#6E7180]">Connected Ethereum Address</label>
                    <button
                      type="button"
                      onClick={this.switchMetaMaskAccount}
                      className="text-[#12131A] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <ArrowLeftRight className="h-3 w-3" strokeWidth={1.75} />
                      <span>Switch Wallet</span>
                    </button>
                  </div>
                  <input
                    className="bg-[#DDD7CC] border border-[#C2B9AA] text-[#12131A] p-2.5 rounded-lg block w-full text-xs font-medium outline-none tabular-nums"
                    type="text"
                    value={this.state.account || ''}
                    readOnly
                  />
                  {this.state.isAdmin && (
                    <div className="text-[11px] text-[#6E7180] mt-1.5">
                      Notice: Connected as Root Admin. Switch account in MetaMask to register as an Evaluator.
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6E7180] mb-1.5">
                    Full Legal / Professional Name *
                  </label>
                  <input
                    className="w-full bg-[#EAE4D9] border border-[#C2B9AA] focus:border-[#12131A] text-[#12131A] p-2.5 rounded-lg text-xs outline-none transition-colors"
                    type="text"
                    placeholder="e.g. Dr. Jennifer Vance"
                    value={this.state.evaluatorName}
                    onChange={this.updateEvaluatorName}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6E7180] mb-1.5">
                    Professional Role / Title *
                  </label>
                  <input
                    className="w-full bg-[#EAE4D9] border border-[#C2B9AA] focus:border-[#12131A] text-[#12131A] p-2.5 rounded-lg text-xs outline-none transition-colors"
                    type="text"
                    placeholder="e.g. Senior Fact-Checker / Medical Journalist"
                    value={this.state.evaluatorProfession}
                    onChange={this.updateEvaluatorProfession}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6E7180] mb-1.5">
                    Press Credential or National ID *
                  </label>
                  <input
                    className="w-full bg-[#EAE4D9] border border-[#C2B9AA] focus:border-[#12131A] text-[#12131A] p-2.5 rounded-lg text-xs outline-none transition-colors"
                    type="text"
                    placeholder="e.g. PRS-883902"
                    value={this.state.evaluatorIdn}
                    onChange={this.updateEvaluatorIdn}
                  />
                </div>

                {this.state.currentEvaluator.isVerified && (
                  <div className="p-3 rounded-lg bg-[#D8F3DC] text-[#1B4332] text-xs font-bold">
                    Account is verified and active on the Ethereum ledger.
                  </div>
                )}

                <button
                  type="button"
                  className="w-full bg-[#12131A] hover:bg-[#232530] disabled:opacity-40 text-[#FFFFFF] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
                  disabled={
                    !this.state.evaluatorName ||
                    !this.state.evaluatorIdn ||
                    this.state.currentEvaluator.isVerified
                  }
                  onClick={this.promptRegister}
                >
                  {this.state.currentEvaluator.isRegistered
                    ? 'Update Profile on Chain'
                    : 'Submit Accreditation Profile'}
                </button>
              </form>
            </div>

            {/* Right Column: Unified Obsidian Stats Stack */}
            <div className="lg:col-span-5 bg-[#D1C9BC] border border-[#C2B9AA] text-[#12131A] rounded-xl p-6 divide-y divide-[#C2B9AA]">
              <div className="pb-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-[#5C5952] block">Total Evaluators</span>
                  <div className="text-2xl font-bold text-[#12131A] tabular-nums">
                    {this.state.evaluators.length}
                  </div>
                  <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-[#D8F3DC] text-[#1B4332]">
                    On-Chain Registry
                  </span>
                </div>
                <div className="h-10 w-10 rounded-full bg-[#D8F3DC] text-[#1B4332] flex items-center justify-center">
                  <Users className="h-5 w-5" strokeWidth={1.75} />
                </div>
              </div>

              <div className="py-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-[#5C5952] block">Your Status</span>
                  <div className="text-xl font-bold text-[#12131A]">
                    {this.state.currentEvaluator.isVerified
                      ? 'APPROVED'
                      : this.state.currentEvaluator.isRegistered
                      ? 'PENDING'
                      : 'UNREGISTERED'}
                  </div>
                  <span className="text-[11px] text-[#5C5952]">
                    {this.state.currentEvaluator.isRegistered
                      ? this.state.currentEvaluator.name
                      : 'Submit form to register'}
                  </span>
                </div>
                <div className="h-10 w-10 rounded-full bg-[#EAE4D9] border border-[#C2B9AA] text-[#12131A] flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
                </div>
              </div>

              <div className="pt-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-[#5C5952] block">Consensus Network</span>
                  <div className="text-xl font-bold text-[#12131A] tabular-nums">Ganache 5777</div>
                  <span className="text-[11px] text-[#5C5952]">Ethereum EVM</span>
                </div>
                <div className="h-10 w-10 rounded-full bg-[#EAE4D9] border border-[#C2B9AA] text-[#12131A] flex items-center justify-center">
                  <Globe className="h-5 w-5" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </div>

          {/* Current Evaluator Registered Status Display */}
          {this.state.currentEvaluator.isRegistered && (
            <section className="bg-[#EAE4D9] border border-[#C2B9AA] rounded-xl p-6 space-y-3 max-w-2xl">
              <h3 className="text-sm font-bold text-[#12131A]">
                Your On-Chain Accreditation Record
              </h3>
              <div className="divide-y divide-[#C2B9AA] text-xs">
                <div className="py-2 flex justify-between gap-4">
                  <span className="text-[#6E7180]">Address</span>
                  <span className="text-[#12131A] font-bold tabular-nums break-all">{this.state.currentEvaluator.address}</span>
                </div>
                <div className="py-2 flex justify-between gap-4">
                  <span className="text-[#6E7180]">Name</span>
                  <span className="text-[#12131A] font-bold">{this.state.currentEvaluator.name}</span>
                </div>
                <div className="py-2 flex justify-between gap-4">
                  <span className="text-[#6E7180]">Role</span>
                  <span className="text-[#12131A] font-medium">{this.state.currentEvaluator.profession}</span>
                </div>
                <div className="py-2 flex justify-between gap-4">
                  <span className="text-[#6E7180]">Credential ID</span>
                  <span className="text-[#12131A] font-bold tabular-nums">{this.state.currentEvaluator.idn}</span>
                </div>
                <div className="pt-2 flex justify-between gap-4">
                  <span className="text-[#6E7180]">Verification Status</span>
                  <span className={`font-bold ${this.state.currentEvaluator.isVerified ? 'text-[#1B4332]' : 'text-[#12131A]'}`}>
                    {this.state.currentEvaluator.isVerified ? 'Approved & Active' : 'Pending Admin Approval'}
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* Registered Evaluators List for Admin */}
          {this.state.isAdmin && this.state.evaluators.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#12131A]">Registered Evaluators Ledger</h3>
                <span className="text-xs text-[#6E7180] tabular-nums">Total: {this.state.evaluators.length}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {this.state.evaluators.map((ev, i) => (
                  <div key={i} className="bg-[#EAE4D9] border border-[#C2B9AA] p-4 rounded-xl text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[#12131A] font-bold">{ev.name || 'Unnamed Evaluator'}</span>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${ev.isVerified ? 'bg-[#D8F3DC] text-[#1B4332]' : 'bg-[#D1C9BC] text-[#6E7180]'}`}>
                        {ev.isVerified ? 'Verified' : 'Pending'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6E7180]">
                      {ev.profession} • ID: {ev.idn}
                    </div>
                    <div className="text-[11px] text-[#6E7180] truncate tabular-nums">
                      {ev.address}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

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
            onClose={this.state.confirmModal.onClose || (() => this.setState({ confirmModal: null }))}
            onConfirm={this.state.confirmModal.onConfirm}
          />
        )}
      </div>
    );
  }
}
export function loadCurrentEvaluator(evaluator, isRegistered) {
  return (
    <>
      <div className={'container-item bg-sky-600'}>
        <center className="text-white font-semibold text-lg">
          Your Registered Info
        </center>
      </div>
      <div className={'container-list bg-slate-900 text-sky-600'}>
        <table className="overflow-scroll">
          <tr>
            <th>Your Account Address :</th>
            <td>{evaluator.address}</td>
          </tr>
          <tr>
            <th>Your Name :</th>
            <td>{evaluator.name}</td>
          </tr>
          <tr>
          <th>Your Profession :</th>
          <td>{evaluator.profession}</td>
        </tr>
          <tr>
            <th>Your Id :</th>
            <td>{evaluator.idn}</td>
          </tr>
          <tr>
            <th>Verify news: </th>
            <td>{evaluator.hasVoted ? 'True' : 'False'}</td>
          </tr>
          <tr>
            <th>Verified by News Publisher: </th>
            <td>{evaluator.isVerified ? 'True' : 'False'}</td>
          </tr>
          <tr>
            <th>Registered</th>
            <td>{evaluator.isRegistered ? 'True' : 'False'}</td>
          </tr>
        </table>
      </div>
    </>
  );
}
export function loadAllEvaluators(evaluators) {
  const renderAllEvaluators = (evaluator) => {
    return (
      <>
        <div className="container-list bg-slate-900 text-sky-600">
          <table>
            <tr>
              <th>Account address</th>
              <td>{evaluator.address}</td>
            </tr>
            <tr>
              <th>Name</th>
              <td>{evaluator.name}</td>
            </tr>
            <tr>
            <th>Profession</th>
            <td>{evaluator.profession}</td>
          </tr>
            <tr>
              <th>ID</th>
              <td>{evaluator.idn}</td>
            </tr>
            <tr>
              <th>Verify news</th>
              <td>{evaluator.hasVoted ? 'True' : 'False'}</td>
            </tr>
            <tr>
              <th>Verified by News Publisher</th>
              <td>{evaluator.isVerified ? 'True' : 'False'}</td>
            </tr>
            <tr>
              <th>Registered</th>
              <td>{evaluator.isRegistered ? 'True' : 'False'}</td>
            </tr>
          </table>
        </div>
      </>
    );
  };
  return (
    <>
      <div className="container-item bg-sky-600 text-white font-semibold text-lg">
        <center>List of evaluators</center>
      </div>
      {evaluators.map(renderAllEvaluators)}
    </>
  );
}
