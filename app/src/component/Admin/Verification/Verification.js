import React, { Component } from 'react';
import { Users, CheckCircle2, Ban, Search, RotateCw, Copy, Check } from 'lucide-react';

import Navbar from '../../Navbar/Navigation';
import NavbarAdmin from '../../Navbar/NavigationAdmin';
import TopHeader from '../../Navbar/TopHeader';
import AdminOnly from '../../AdminOnly';
import ConfirmModal from '../../ConfirmModal';

import getWeb3 from '../../../getWeb3';
import newsDetection from '../../../contracts/newsDetection.json';


export default class Verification extends Component {
  constructor(props) {
    super(props);
    this.state = {
      newsDetectionInstance: undefined,
      account: null,
      web3: null,
      isAdmin: false,
      evaluatorCount: 0,
      evaluators: [],
      isLoading: true,
      searchQuery: '',
      activeFilter: 'all', // 'all' | 'verified' | 'unverified'
      confirmModal: null,
      copiedAddressMap: {},
    };
  }

  copyAddress = (address) => {
    if (address) {
      navigator.clipboard.writeText(address);
      this.setState((prev) => ({
        copiedAddressMap: { ...prev.copiedAddressMap, [address]: true },
      }));
      setTimeout(() => {
        this.setState((prev) => ({
          copiedAddressMap: { ...prev.copiedAddressMap, [address]: false },
        }));
      }, 2000);
    }
  };

  componentDidMount = async () => {
    await this.initBlockchain();
  };

  initBlockchain = async () => {
    try {
      const web3 = await getWeb3();
      const accounts = await web3.eth.getAccounts();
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
        throw new Error(`Contract not deployed on network ${networkId}`);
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

      this.setState(
        {
          web3,
          newsDetectionInstance: instance,
          account: currentAccount,
          isAdmin,
        },
        async () => {
          await this.loadEvaluators();
        }
      );
    } catch (error) {
      console.error('Verification component load error:', error);
      this.setState({ isLoading: false });
    }
  };

  loadEvaluators = async () => {
    const { newsDetectionInstance } = this.state;
    if (!newsDetectionInstance) return;

    try {
      this.setState({ isLoading: true });
      const rawCount = await newsDetectionInstance.methods
        .getTotalEvaluator()
        .call();
      const count = parseInt(rawCount, 10) || 0;

      const loaded = [];
      for (let i = 0; i < count; i++) {
        const evaluatorAddress = await newsDetectionInstance.methods
          .evaluators(i)
          .call();
        const details = await newsDetectionInstance.methods
          .evaluatorDetails(evaluatorAddress)
          .call();

        loaded.push({
          address: details.evaluatorAddress || evaluatorAddress,
          name: details.name || 'Anonymous Evaluator',
          profession: details.profession || 'Community Member',
          idn: details.idn || 'N/A',
          hasVoted: Boolean(details.hasVoted),
          isVerified: Boolean(details.isVerified),
          isRegistered: Boolean(details.isRegistered),
        });
      }

      this.setState({
        evaluatorCount: count,
        evaluators: loaded,
        isLoading: false,
      });
    } catch (err) {
      console.error('Failed to load evaluators list:', err);
      this.setState({ isLoading: false });
    }
  };

  promptVerifyEvaluator = (evaluator, newStatus) => {
    const isApprove = newStatus === true;

    this.setState({
      confirmModal: {
        isOpen: true,
        type: isApprove ? 'confirm' : 'danger',
        title: isApprove
          ? 'Approve Evaluator Verification'
          : 'Revoke Verification & Ban Evaluator',
        message: isApprove
          ? `Authorize "${evaluator.name}" (${evaluator.profession}, ID: ${evaluator.idn}) to evaluate news? Their on-chain status will be set to Verified and they can vote in consensus rounds.`
          : `Are you sure you want to restrict / ban "${evaluator.name}" (${evaluator.profession})? This on-chain action will immediately revoke their voting permissions and restrict their Evaluator Portal access for platform violations.`,
        confirmText: isApprove ? 'Approve Evaluator on Chain' : 'Confirm Ban & Revoke Access',
        cancelText: 'Cancel',
        isProcessing: false,
        onClose: () => this.setState({ confirmModal: null }),
        onConfirm: () => this.executeVerifyEvaluator(newStatus, evaluator.address),
      },
    });
  };

  executeVerifyEvaluator = async (status, address) => {
    this.setState((prev) => ({
      confirmModal: prev.confirmModal
        ? {
            ...prev.confirmModal,
            isProcessing: true,
            processingText: status
              ? 'Signing approval transaction on MetaMask...'
              : 'Signing revocation/ban transaction on MetaMask...',
          }
        : null,
    }));

    try {
      await this.state.newsDetectionInstance.methods
        .verifyEvaluator(status, address)
        .send({ from: this.state.account, gas: 1000000 });

      this.setState({ confirmModal: null });
      await this.loadEvaluators();
    } catch (err) {
      console.error('Failed to update verification status on blockchain:', err);
      this.setState({
        confirmModal: {
          isOpen: true,
          type: 'warning',
          title: 'Transaction Cancelled or Failed',
          message: err.message?.includes('User denied')
            ? 'Transaction was rejected in MetaMask.'
            : `Failed to update evaluator status: ${err.message || 'Unknown error'}`,
          confirmText: 'Dismiss',
          onClose: () => this.setState({ confirmModal: null }),
          onConfirm: () => this.setState({ confirmModal: null }),
        },
      });
    }
  };

  render() {
    const {
      web3,
      isAdmin,
      isLoading,
      evaluators,
      searchQuery,
      activeFilter,
      confirmModal,
    } = this.state;

    if (!web3) {
      return (
        <>
          {isAdmin ? <NavbarAdmin /> : <Navbar />}
          <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] flex items-center justify-center text-[#F2F2F2] font-sans">
            <div className="text-center p-6 obs-card">
              <div className="animate-spin rounded-full h-7 w-7 border-2 border-[#2A2B26] border-t-[#B5C200] mx-auto mb-3" />
              <p className="text-[#9A9B94] text-xs">Connecting to Ethereum Smart Contract...</p>
            </div>
          </div>
        </>
      );
    }

    if (!isAdmin) {
      return (
        <>
          <Navbar />
          <AdminOnly page="Evaluator Governance & Verification" />
        </>
      );
    }

    // Filter evaluators
    const filteredEvaluators = evaluators.filter((e) => {
      const matchesSearch =
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.profession.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.idn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.address.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (activeFilter === 'verified') return e.isVerified;
      if (activeFilter === 'unverified') return !e.isVerified;
      return true;
    });

    const verifiedCount = evaluators.filter((e) => e.isVerified).length;
    const unverifiedCount = evaluators.filter((e) => !e.isVerified).length;

    return (
      <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
        <NavbarAdmin />

        <TopHeader
          account={this.state.account}
          tickerText={`EVALUATORS = ${evaluators.length} TOTAL • ${verifiedCount} APPROVED`}
          badgeText="ACCESS CONTROL"
        />

        <div className="w-full max-w-6xl mx-auto py-6 px-4 md:px-8 space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A9B94]">
                Administrative Governance
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#F2F2F2] mt-1">
                Evaluator Access Control
              </h1>
            </div>
            <button
              onClick={this.loadEvaluators}
              disabled={isLoading}
              type="button"
              className="bg-[#0B0B0B] hover:bg-[#1C1D18] border-[1.5px] border-[#B5C200] text-[#F2F2F2] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <RotateCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
              <span>Refresh On-Chain</span>
            </button>
          </div>

          {/* Obsidian Summary Metrics Banner */}
          <div className="bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#222222] gap-4 sm:gap-0">
            <div className="sm:pr-6 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#9A9B94] block">Total Evaluators</span>
                <span className="text-2xl font-bold tabular-nums text-[#F2F2F2]">{evaluators.length}</span>
              </div>
              <div className="h-9 w-9 rounded-full bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center">
                <Users className="h-4 w-4" strokeWidth={1.5} />
              </div>
            </div>

            <div className="pt-4 sm:pt-0 sm:px-6 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#9A9B94] block">Approved & Active</span>
                <span className="text-2xl font-bold tabular-nums text-[#F2F2F2]">{verifiedCount}</span>
              </div>
              <div className="h-9 w-9 rounded-full bg-[#1C1D18] text-[#B5C200] flex items-center justify-center">
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>

            <div className="pt-4 sm:pt-0 sm:pl-6 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#9A9B94] block">Restricted / Pending</span>
                <span className="text-2xl font-bold tabular-nums text-[#F2F2F2]">{unverifiedCount}</span>
              </div>
              <div className="h-9 w-9 rounded-full bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center">
                <Ban className="h-4 w-4" strokeWidth={1.5} />
              </div>
            </div>
          </div>

          {/* Search & Segmented Filter Bar */}
          <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 text-xs">
            <div className="flex p-1 bg-[#1C1D18] rounded-lg border border-[#222222]">
              <button
                type="button"
                onClick={() => this.setState({ activeFilter: 'all' })}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer tabular-nums ${
                  activeFilter === 'all'
                    ? 'bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]'
                    : 'text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent'
                }`}
              >
                All ({evaluators.length})
              </button>
              <button
                type="button"
                onClick={() => this.setState({ activeFilter: 'verified' })}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer tabular-nums ${
                  activeFilter === 'verified'
                    ? 'bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]'
                    : 'text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent'
                }`}
              >
                Approved ({verifiedCount})
              </button>
              <button
                type="button"
                onClick={() => this.setState({ activeFilter: 'unverified' })}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer tabular-nums ${
                  activeFilter === 'unverified'
                    ? 'bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]'
                    : 'text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent'
                }`}
              >
                Restricted ({unverifiedCount})
              </button>
            </div>

            <div className="relative min-w-[260px]">
              <Search className="h-3.5 w-3.5 text-[#9A9B94] absolute left-3 top-2.5" strokeWidth={1.5} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => this.setState({ searchQuery: e.target.value })}
                placeholder="Search name, ID, or wallet..."
                className="w-full bg-[#0B0B0B] border border-[#222222] focus:border-[#B5C200] text-[#F2F2F2] placeholder-[#5A655D] rounded-lg pl-8 pr-3 py-2 text-xs outline-none transition-colors"
              />
            </div>
          </div>

          {/* Evaluator Cards List */}
          {isLoading ? (
            <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-12 text-center text-[#9A9B94] text-xs">
              Synchronizing evaluator registry from Ethereum...
            </div>
          ) : filteredEvaluators.length === 0 ? (
            <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-12 text-center text-[#9A9B94] text-xs">
              {searchQuery
                ? `No accounts matched search "${searchQuery}".`
                : 'No evaluators registered with current criteria.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEvaluators.map((evaluator) => {
                const isVerified = evaluator.isVerified;
                const isCopied = Boolean(this.state.copiedAddressMap[evaluator.address]);

                return (
                  <article
                    key={evaluator.address}
                    className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-[#F2F2F2] text-sm">{evaluator.name}</span>
                        <span className="px-2 py-0.5 rounded bg-[#1C1D18] text-[#9A9B94] text-[11px] font-medium">
                          {evaluator.profession || 'Community'}
                        </span>
                        <span className="text-[11px] text-[#9A9B94] tabular-nums">
                          ID: {evaluator.idn}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#9A9B94]">
                        <span className="tabular-nums">
                          {evaluator.address.substring(0, 10)}...{evaluator.address.substring(evaluator.address.length - 6)}
                        </span>
                        <button
                          onClick={() => this.copyAddress(evaluator.address)}
                          type="button"
                          className="text-[#9A9B94] hover:text-[#F2F2F2] inline-flex items-center gap-1 cursor-pointer"
                          title="Copy full address"
                        >
                          {isCopied ? (
                            <Check className="h-3 w-3 text-[#B5C200]" strokeWidth={1.75} />
                          ) : (
                            <Copy className="h-3 w-3" strokeWidth={1.5} />
                          )}
                        </button>
                        <span>•</span>
                        <span>
                          {evaluator.hasVoted ? 'Participated in voting' : 'No votes yet'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      {isVerified ? (
                        <>
                          <span className="px-2.5 py-1 rounded-md bg-[#1C1D18] text-[#B5C200] text-[11px] font-bold">
                            Approved
                          </span>
                          <button
                            type="button"
                            onClick={() => this.promptVerifyEvaluator(evaluator, false)}
                            className="bg-[#0B0B0B] hover:bg-[#1C1D18] border-[1.5px] border-[#B5C200] text-[#F2F2F2] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                          >
                            Revoke Access
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => this.promptVerifyEvaluator(evaluator, true)}
                          className="bg-[#0B0B0B] hover:bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        >
                          Approve Credentials
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Global Interactive Modal */}
        {confirmModal && (
          <ConfirmModal
            isOpen={confirmModal.isOpen}
            type={confirmModal.type}
            title={confirmModal.title}
            message={confirmModal.message}
            confirmText={confirmModal.confirmText}
            cancelText={confirmModal.cancelText}
            isProcessing={confirmModal.isProcessing}
            processingText={confirmModal.processingText}
            onClose={confirmModal.onClose || (() => this.setState({ confirmModal: null }))}
            onConfirm={confirmModal.onConfirm || (() => this.setState({ confirmModal: null }))}
          />
        )}
      </div>
    );
  }
}
