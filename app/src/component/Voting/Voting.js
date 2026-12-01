// Consensus Protocol - Voting & Verification
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, FileText, Lock, CheckCircle2, Search } from 'lucide-react';

// Components
import Navbar from '../Navbar/Navigation';
import NavbarAdmin from '../Navbar/NavigationAdmin';
import TopHeader from '../Navbar/TopHeader';
import SkeletonLoader from '../SkeletonLoader';
import NewsDetailModal from '../NewsDetailModal';
import ConfirmModal from '../ConfirmModal';

// Contract
import getWeb3 from '../../getWeb3';
import newsDetection from '../../contracts/newsDetection.json';
import { parseNewsPost } from '../Admin/AddNews/AddNews';
import {
  getOrCreateEvaluatorSecret,
  computeCommitment,
  computeNullifier,
  ensureCommitmentRegistered,
  castAnonymousVote,
} from '../../utils/zkVoting';

// CSS

export default class Voting extends Component {
  constructor(props) {
    super(props);
    this.state = {
      newsDetectionInstance: undefined,
      account: null,
      web3: null,
      networkId: null,
      isAdmin: false,
      newsCount: 0,
      newss: [],
      isElStarted: false,
      isElEnded: false,
      viewingNews: null,
      activeFilter: 'all',
      searchQuery: '',
      currentEvaluator: {
        address: undefined,
        name: null,
        profession: null,
        hasVoted: false,
        isVerified: false,
        isRegistered: false,
      },
      isZkMode: false,
      votedNewsMap: {}, // Tracks per-article evaluations: { [newsId]: true }
      votingInProgress: {},
      confirmModal: null, // Configuration object for ConfirmModal
    };
  }

  componentDidMount = async () => {
    try {
      const web3 = await getWeb3();
      const accounts = await web3.eth.getAccounts();
      const networkId = await web3.eth.net.getId();
      const deployedNetwork = newsDetection.networks[networkId];
      const instance = new web3.eth.Contract(
        newsDetection.abi,
        deployedNetwork && deployedNetwork.address
      );

      this.setState({
        web3: web3,
        newsDetectionInstance: instance,
        account: accounts[0],
        networkId: networkId,
      });

      // Total number of news items
      const newsCount = await instance.methods.getTotalNews().call();
      const totalNews = parseInt(newsCount) || 0;
      this.setState({ newsCount: totalNews });

      // Start and end values
      const start = await instance.methods.getStart().call();
      const end = await instance.methods.getEnd().call();
      this.setState({ isElStarted: start, isElEnded: end });

      // Loading all published news items from smart contract
      const loadedNewss = [];
      for (let i = 0; i < totalNews; i++) {
        const news = await instance.methods.newsDetails(i).call();
        loadedNewss.push({
          id: news.newsId,
          newsPost: news.newsPost,
          voteCount: news.voteCount,
          fakeCount: news.fakeCount,
          parsed: parseNewsPost(news.newsPost),
        });
      }
      this.setState({ newss: loadedNewss });

      // Load evaluator profile for connected account
      if (accounts[0]) {
        const evaluator = await instance.methods
          .evaluatorDetails(accounts[0])
          .call();
        this.setState({
          currentEvaluator: {
            address: evaluator.evaluatorAddress,
            name: evaluator.name,
            profession: evaluator.profession,
            hasVoted: evaluator.hasVoted,
            isVerified: evaluator.isVerified,
            isRegistered: evaluator.isRegistered,
          },
        });

        // Load per-article evaluated status
        const votedNewsMap = {};
        for (let i = 0; i < totalNews; i++) {
          let hasVotedItem = false;
          try {
            if (instance.methods.hasEvaluatorVoted) {
              hasVotedItem = await instance.methods.hasEvaluatorVoted(i, accounts[0]).call();
            } else if (instance.methods.hasEvaluatedNews) {
              hasVotedItem = await instance.methods.hasEvaluatedNews(i, accounts[0]).call();
            }
          } catch (e) {
            // method not on older deployment
          }

          // Check ZK Nullifier spent status
          if (!hasVotedItem && instance.methods.isNullifierSpent) {
            try {
              const secret = getOrCreateEvaluatorSecret(accounts[0]);
              const nullifier = computeNullifier(web3, secret, i);
              hasVotedItem = await instance.methods.isNullifierSpent(i, nullifier).call();
            } catch (zkErr) {
              // Ignore if secret cannot be derived
            }
          }

          const localKey = `voted_${accounts[0].toLowerCase()}_${deployedNetwork ? deployedNetwork.address : ''}_${i}`;
          if (hasVotedItem || localStorage.getItem(localKey) === 'true') {
            votedNewsMap[i] = true;
          }
        }
        this.setState({ votedNewsMap });
      }

      // Check admin status
      const admin = await instance.methods.getAdmin().call();
      if (accounts[0] && admin && accounts[0].toLowerCase() === admin.toLowerCase()) {
        this.setState({ isAdmin: true });
      }
    } catch (error) {
      console.error("Error loading Voting component:", error);
      this.openAlertModal(
        "Connection Error",
        "Failed to load Web3, accounts, or contract. Please check MetaMask connection.",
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

  confirmVote = (id, headline, isFake) => {
    const { isElStarted, isElEnded, currentEvaluator, votedNewsMap } = this.state;

    if (!isElStarted || isElEnded) {
      this.openAlertModal(
        "Evaluation Round Inactive",
        "The evaluation session has not been activated yet by the administrator.",
        "warning"
      );
      return;
    }

    if (!currentEvaluator.isRegistered) {
      this.openAlertModal(
        "Registration Required",
        "Please register your evaluator profile on the Registration page before submitting evaluations.",
        "warning"
      );
      return;
    }

    if (!currentEvaluator.isVerified) {
      this.openAlertModal(
        "Pending Verification",
        "Your evaluator profile has not been approved/authenticated by the Admin yet.",
        "warning"
      );
      return;
    }

    if (votedNewsMap[id]) {
      this.openAlertModal(
        "Already Evaluated",
        `You have already submitted your evaluation for News Article #${id}. You can evaluate the other available articles!`,
        "info"
      );
      return;
    }

    const verdict = isFake ? 'FAKE' : 'AUTHENTIC';
    const isZk = this.state.isZkMode;

    this.setState({
      confirmModal: {
        isOpen: true,
        type: 'confirm',
        title: isFake ? 'Flag as False / Misinformation' : 'Verify as Authentic News',
        newsId: id,
        headline: headline,
        verdict: verdict,
        message:
          (isFake
            ? 'You are about to cast your vote flagging this news statement as FALSE or MISLEADING. '
            : 'You are about to cast your vote verifying this news statement as AUTHENTIC and CREDIBLE. ') +
          (isZk
            ? '🛡️ Cast via Zero-Knowledge Nullifier: Your wallet address will NOT be recorded on the public ledger.'
            : 'Public Vote: Your wallet address will be visibly recorded alongside this vote on Ethereum.'),
        confirmText: isFake ? '⚠ Confirm & Flag Fake' : '✓ Confirm & Verify Authentic',
        cancelText: 'Review Again',
        isProcessing: false,
        onClose: () => this.setState({ confirmModal: null }),
        onConfirm: () => this.castVote(id, isFake),
      },
    });
  };

  castVote = async (id, isFake) => {
    const { account, newsDetectionInstance, networkId, web3, isZkMode, currentEvaluator, isElStarted, isElEnded, votedNewsMap } = this.state;

    // Pre-flight checks before triggering MetaMask to avoid Ganache reverts
    if (!isElStarted) {
      this.openAlertModal(
        "Session Not Active",
        "The evaluation session has not been initiated by the Administrator. Please ask the Admin to start the session in the Start/End portal before casting votes.",
        "warning"
      );
      return;
    }

    if (isElEnded) {
      this.openAlertModal(
        "Session Ended",
        "This evaluation session has already concluded. Outcome results are finalized in the Outcomes portal.",
        "warning"
      );
      return;
    }

    if (!currentEvaluator.isVerified) {
      this.openAlertModal(
        "Evaluator Not Verified",
        "Your account is registered but has not yet been verified by the Administrator. Only verified evaluators are authorized to cast votes on the blockchain.",
        "warning"
      );
      return;
    }

    if (votedNewsMap[id]) {
      this.openAlertModal(
        "Already Evaluated",
        "You have already submitted an evaluation for Article #" + id + ". Each evaluator may only vote once per news item.",
        "info"
      );
      return;
    }

    // Set modal to processing state
    this.setState((prev) => ({
      confirmModal: prev.confirmModal
        ? { ...prev.confirmModal, isProcessing: true, processingText: 'Waiting for MetaMask signature...' }
        : null,
      votingInProgress: { ...prev.votingInProgress, [id]: true },
    }));

    try {
      // Test if current contract deployed on Ganache supports ZK functions
      let contractSupportsZk = false;
      if (isZkMode && newsDetectionInstance.methods.registeredCommitments) {
        try {
          await newsDetectionInstance.methods.registeredCommitments("0x0000000000000000000000000000000000000000000000000000000000000000").call();
          contractSupportsZk = true;
        } catch (zkProbeErr) {
          contractSupportsZk = false;
        }
      }

      let usedZk = false;

      if (isZkMode && contractSupportsZk) {
        // Zero-Knowledge Anonymous Evaluation Protocol
        const secret = getOrCreateEvaluatorSecret(account);
        const commitment = computeCommitment(web3, secret, account);
        const nullifier = computeNullifier(web3, secret, id);

        this.setState((prev) => ({
          confirmModal: prev.confirmModal
            ? { ...prev.confirmModal, processingText: 'Validating ZK identity commitment...' }
            : null,
        }));
        await ensureCommitmentRegistered(newsDetectionInstance, account, commitment);

        const isSpent = await newsDetectionInstance.methods.isNullifierSpent(id, nullifier).call();
        if (isSpent) {
          throw new Error('Your ZK nullifier for Article #' + id + ' has already been recorded.');
        }

        this.setState((prev) => ({
          confirmModal: prev.confirmModal
            ? { ...prev.confirmModal, processingText: 'Broadcasting blinded anonymous vote...' }
            : null,
        }));
        await castAnonymousVote(newsDetectionInstance, account, id, isFake, nullifier, commitment);
        usedZk = true;
      } else {
        // Standard verified vote
        await newsDetectionInstance.methods
          .vote(id, isFake)
          .send({ from: account, gas: 1000000 });
      }

      // Cache vote in localStorage immediately
      const deployedNetwork = newsDetection.networks[networkId];
      const contractAddress = deployedNetwork ? deployedNetwork.address : newsDetectionInstance._address;
      const localKey = `voted_${account.toLowerCase()}_${contractAddress}_${id}`;
      localStorage.setItem(localKey, 'true');

      // Update state
      this.setState((prev) => ({
        votedNewsMap: { ...prev.votedNewsMap, [id]: true },
        votingInProgress: { ...prev.votingInProgress, [id]: false },
      }));

      // Show success modal
      this.openAlertModal(
        usedZk ? "ZK Anonymous Evaluation Recorded!" : "Evaluation Recorded on Chain!",
        usedZk
          ? `Your vote for Article #${id} was cryptographically blinded using a ZK-Nullifier and permanently recorded. Your wallet identity remains private.`
          : `Your vote for Article #${id} was successfully verified and mined onto the Ethereum ledger. You may proceed to evaluate other published articles.`,
        "success"
      );
    } catch (err) {
      console.error("Voting error:", err);
      this.setState((prev) => ({
        votingInProgress: { ...prev.votingInProgress, [id]: false },
        confirmModal: null,
      }));

      let errorMsg = err.message || "Unknown error";
      if (errorMsg.includes("User denied")) {
        errorMsg = "You cancelled the transaction in MetaMask. No vote was recorded.";
      } else if (errorMsg.includes("revert")) {
        if (!currentEvaluator.isVerified) {
          errorMsg = "Transaction Reverted: Your evaluator account is not yet verified by the Admin. Please log into the Admin portal to approve your evaluator account.";
        } else if (!isElStarted) {
          errorMsg = "Transaction Reverted: The evaluation session is not active. Please start the session in the Start/End portal.";
        } else if (votedNewsMap[id]) {
          errorMsg = "Transaction Reverted: You have already evaluated this news item.";
        } else {
          errorMsg = "Smart Contract Reverted: Verify that the evaluation session is currently Started in the Start/End portal and your evaluator account is marked as Verified.";
        }
      }

      this.openAlertModal(
        "Transaction Cancelled",
        errorMsg,
        "warning"
      );
    }
  };

  getReputationTier = (profession, evaluatedCount) => {
    const prof = (profession || '').toLowerCase();
    if (/fact-check|journalist|editor|professor|researcher|phd|investigat|news|reporter/i.test(prof)) {
      return {
        title: 'Senior Fact-Checker',
        stars: 'Tier I',
        weight: '1.5x',
        badgeClass: 'bg-[#B5C200]/15 text-[#B5C200] border-[#B5C200]/40',
      };
    }
    if (evaluatedCount >= 3 || /analyst|engineer|lawyer|doctor|academic|scientist/i.test(prof)) {
      return {
        title: 'Domain Specialist',
        stars: 'Tier II',
        weight: '1.2x',
        badgeClass: 'bg-[#7E8700]/20 text-[#F2F2F2] border-[#7E8700]/50',
      };
    }
    return {
      title: 'Community Evaluator',
      stars: 'Tier III',
      weight: '1.0x',
      badgeClass: 'bg-[#1C1D18] text-[#9A9B94] border-white/[0.12]',
    };
  };

  renderStatusBanner = () => {
    const { isElStarted, isElEnded, currentEvaluator, isAdmin, newss, votedNewsMap, isZkMode } = this.state;
    const evaluatedCount = Object.keys(votedNewsMap).filter((k) => votedNewsMap[k]).length;
    const totalCount = newss.length;

    // Case 1: Session has NOT been started by Admin yet
    if (!isElStarted && !isElEnded) {
      return (
        <div className="py-4 border-b border-[#242424] space-y-2 text-xs">
          <div className="text-[#71717A] uppercase tracking-widest flex items-center gap-2">
            <span>SESSION STATE</span>
            <span>/</span>
            <span className="text-[#F4F4F5] font-bold">ROUND_INACTIVE</span>
            <span>|</span>
            <span>PORT 7545</span>
          </div>
          <p className="max-w-2xl text-[#A1A1AA] leading-relaxed">
            The administrator has published claims, but the evaluation session has not been activated yet. Voting will unlock as soon as the session begins.
          </p>
          {isAdmin ? (
            <div className="pt-1">
              <Link
                to="/"
                className="bg-[#242424] hover:bg-[#2E2E2E] text-[#F4F4F5] font-bold py-1.5 px-3 rounded-sm inline-block text-xs transition-colors"
              >
                [ go to admin dashboard to start session / ]
              </Link>
            </div>
          ) : (
            !currentEvaluator.isRegistered && (
              <div className="pt-1">
                <Link
                  to="/Registration"
                  className="bg-[#242424] hover:bg-[#2E2E2E] text-[#F4F4F5] font-bold py-1.5 px-3 rounded-sm inline-block text-xs transition-colors"
                >
                  [ register credentials first / ]
                </Link>
              </div>
            )
          )}
        </div>
      );
    }

    // Case 2: Session is Active
    if (isElStarted && !isElEnded) {
      if (!currentEvaluator.isRegistered) {
        return (
          <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A9B94]">
                Authentication Required
              </span>
              <p className="text-xs text-[#9A9B94] max-w-xl">
                Connected as a guest address. Submit your evaluator credentials so the administrator can authorize your votes on Ethereum.
              </p>
            </div>
            <Link
              to="/Registration"
              className="bg-[#0B0B0B] hover:bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors flex-shrink-0"
            >
              Go to Registration
            </Link>
          </div>
        );
      }

      if (!currentEvaluator.isVerified) {
        return (
          <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded bg-[#1C1D18] text-[#F2F2F2] font-bold uppercase">
                Pending Approval
              </span>
              <span className="text-[#9A9B94]">• {currentEvaluator.name}</span>
            </div>
            <p className="text-xs text-[#9A9B94] max-w-2xl">
              Registration received on-chain. Awaiting administrator verification before signing voting transactions.
            </p>
          </div>
        );
      }

      // Evaluator is registered and verified
      const rep = this.getReputationTier(currentEvaluator.profession, evaluatedCount);

      return (
        <div className="bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-md bg-[#1C1D18] text-[#B5C200] font-bold">
                Verified Evaluator
              </span>
              <span className="text-[#9A9B94]">• {rep.title} ({rep.weight} Weight)</span>
            </div>
            <h2 className="font-display text-lg font-medium text-[#F2F2F2] tracking-[-0.03em]">
              {currentEvaluator.name}
            </h2>
            <p className="text-xs text-[#9A9B94]">
              {isZkMode
                ? 'ZK-Nullifier blind proof active — your wallet address is shielded.'
                : 'Standard public address mode — votes signed directly on-chain.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right">
              <span className="text-[11px] text-[#9A9B94] block">Evaluated Claims</span>
              <span className="text-xl font-bold text-[#F2F2F2] tabular-nums">
                {evaluatedCount} / {totalCount}
              </span>
            </div>
            <button
              type="button"
              onClick={() => this.setState((prev) => ({ isZkMode: !prev.isZkMode }))}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 ${
                isZkMode
                  ? 'bg-[#1C1D18] text-[#B5C200]'
                  : 'bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] hover:bg-[#2f3241]'
              }`}
            >
              <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{isZkMode ? 'ZK Privacy: ON' : 'ZK Privacy: OFF'}</span>
            </button>
          </div>
        </div>
      );
    }

    // Case 3: Session Concluded
    if (isElEnded) {
      return (
        <div className="bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A9B94]">
              Session Concluded
            </span>
            <p className="text-xs text-[#FFFFFF]">
              Voting has ended for this session. Inspect finalized consensus outcomes on the ledger.
            </p>
          </div>
          <Link
            to="/Final_Outcomes"
            className="bg-[#0B0B0B] hover:bg-[#1C1D18] text-[#F2F2F2] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors flex-shrink-0"
          >
            View Final Outcomes
          </Link>
        </div>
      );
    }

    return null;
  };

  renderNewsCard = (news) => {
    const { parsed, id } = news;
    const { isElStarted, isElEnded, currentEvaluator, votingInProgress, votedNewsMap } = this.state;
    const headline = parsed.headline;
    const hasVotedThis = Boolean(votedNewsMap[id]);

    const canVote =
      isElStarted &&
      !isElEnded &&
      currentEvaluator.isRegistered &&
      currentEvaluator.isVerified &&
      !hasVotedThis;

    let buttonLabelDisabled = "Voting Locked";
    if (!isElStarted) buttonLabelDisabled = "Round Inactive";
    else if (isElEnded) buttonLabelDisabled = "Round Concluded";
    else if (!currentEvaluator.isRegistered) buttonLabelDisabled = "Register to Vote";
    else if (!currentEvaluator.isVerified) buttonLabelDisabled = "Pending Verification";
    else if (hasVotedThis) buttonLabelDisabled = "Evaluation Recorded";

    const isVoting = Boolean(votingInProgress[id]);

    return (
      <article
        key={id}
        className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-6 space-y-4"
      >
        {/* Metadata Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[#9A9B94]">
            <span className="font-bold text-[#F2F2F2] tabular-nums">
              CLAIM #{String(id).padStart(4, '0')}
            </span>
            <span>•</span>
            <span className="uppercase tracking-wider text-[11px]">
              {parsed.source || 'Direct Submission'}
            </span>
            <span>•</span>
            <span className="text-[11px] tabular-nums">
              {parsed.ipfs_cid ? `IPFS:${parsed.ipfs_cid.substring(0, 10)}...` : 'On-Chain'}
            </span>
          </div>

          {hasVotedThis ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1C1D18] text-[#B5C200] text-[11px] font-bold">
              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Recorded</span>
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-md bg-[#1C1D18] text-[#9A9B94] text-[11px] font-medium">
              Pending Review
            </span>
          )}
        </div>

        {/* Media Thumbnail (if exists) */}
        {parsed.image && (
          <div className="max-h-56 overflow-hidden rounded-lg bg-[#111111] border border-[#222222] max-w-xl">
            <img
              src={parsed.image}
              alt="Claim media"
              className="max-h-56 object-contain w-full"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
        )}

        {/* Headline */}
        <h2 className="font-display text-lg sm:text-xl font-medium tracking-[-0.03em] text-[#F2F2F2] leading-snug">
          "{headline}"
        </h2>

        {/* Body Text Excerpt */}
        {parsed.body && (
          <p className="max-w-2xl text-xs leading-relaxed text-[#9A9B94] line-clamp-3">
            {parsed.body}
          </p>
        )}

        {/* Actions & Evidence Inspector */}
        <div className="pt-2 border-t border-[#222222] flex flex-wrap items-center justify-between gap-3">
          {hasVotedThis ? (
            <span className="text-xs font-semibold text-[#B5C200]">
              Verdict committed to Ethereum state.
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => this.confirmVote(id, headline, false)}
                disabled={!canVote || isVoting}
                className="bg-[#B5C200] hover:bg-[#C7D600] disabled:opacity-40 text-[#111111] font-bold py-2 px-4 rounded-lg text-xs transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{isVoting ? 'Signing...' : canVote ? 'Verify Authentic' : buttonLabelDisabled}</span>
              </button>

              <button
                type="button"
                onClick={() => this.confirmVote(id, headline, true)}
                disabled={!canVote || isVoting}
                className="bg-[#0B0B0B] hover:bg-[#1C1D18] border-[1.5px] border-[#B5C200] disabled:opacity-40 text-[#F2F2F2] font-bold py-2 px-4 rounded-lg text-xs transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{isVoting ? 'Signing...' : canVote ? 'Flag Misinformation' : buttonLabelDisabled}</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => this.setState({ viewingNews: { id, ...parsed } })}
            className="text-xs text-[#9A9B94] hover:text-[#F2F2F2] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Inspect Evidence</span>
          </button>
        </div>
      </article>
    );
  };

  render() {
    const isPortalAdmin = sessionStorage.getItem('portalRole') === 'admin';

    if (!this.state.web3) {
      return (
        <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
          {isPortalAdmin ? <NavbarAdmin /> : <Navbar />}
          <SkeletonLoader label="Synchronizing Verification Feed..." />
        </div>
      );
    }

    const { newss, newsCount, confirmModal, votedNewsMap, activeFilter, searchQuery } = this.state;
    const q = searchQuery.trim().toLowerCase();
    const pendingCount = newss.filter((n) => !votedNewsMap[n.id]).length;
    const recordedCount = newss.filter((n) => Boolean(votedNewsMap[n.id])).length;

    const filteredNews = newss.filter((n) => {
      const isVoted = Boolean(votedNewsMap[n.id]);
      if (activeFilter === 'pending' && isVoted) return false;
      if (activeFilter === 'recorded' && !isVoted) return false;
      if (q) {
        const headline = (n.parsed.headline || '').toLowerCase();
        const source = (n.parsed.source || '').toLowerCase();
        return headline.includes(q) || source.includes(q) || String(n.id).includes(q);
      }
      return true;
    });

    return (
      <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
        {isPortalAdmin ? <NavbarAdmin /> : <Navbar />}

        <TopHeader
          account={this.state.account}
          tickerText={`Active Claims: ${newsCount}`}
          badgeText="VERIFICATION FEED"
        />

        <div className="w-full max-w-6xl mx-auto py-6 px-4 md:px-8 space-y-6">
          {/* Page Title */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A9B94]">
                Peer Review Stream
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#F2F2F2] mt-1">
                Verification Feed
              </h1>
            </div>
            <span className="text-xs text-[#9A9B94] tabular-nums">
              {newss.length} Published Claims
            </span>
          </div>

          {/* Dynamic Status Banner */}
          {this.renderStatusBanner()}

          {/* Search & Segmented Filter Bar */}
          {newss.length > 0 && (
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
                  All ({newss.length})
                </button>
                <button
                  type="button"
                  onClick={() => this.setState({ activeFilter: 'pending' })}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer tabular-nums ${
                    activeFilter === 'pending'
                      ? 'bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]'
                      : 'text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent'
                  }`}
                >
                  Pending ({pendingCount})
                </button>
                <button
                  type="button"
                  onClick={() => this.setState({ activeFilter: 'recorded' })}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer tabular-nums ${
                    activeFilter === 'recorded'
                      ? 'bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]'
                      : 'text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent'
                  }`}
                >
                  Recorded ({recordedCount})
                </button>
              </div>

              <div className="relative min-w-[240px]">
                <Search className="h-3.5 w-3.5 text-[#9A9B94] absolute left-3 top-2.5" strokeWidth={1.5} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => this.setState({ searchQuery: e.target.value })}
                  placeholder="Search headline, source, or ID..."
                  className="w-full bg-[#0B0B0B] border border-[#222222] focus:border-[#B5C200] text-[#F2F2F2] placeholder-[#5A655D] rounded-lg pl-8 pr-3 py-2 text-xs outline-none transition-colors"
                />
              </div>
            </div>
          )}

          {/* Published News Feed */}
          {newss.length === 0 ? (
            <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-12 text-center text-[#9A9B94] text-xs">
              No claims published on this contract yet. The administrator has not submitted any statements.
            </div>
          ) : filteredNews.length === 0 ? (
            <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-12 text-center text-[#9A9B94] text-xs">
              No claims matched your current filter or search query.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNews.map(this.renderNewsCard)}
            </div>
          )}
        </div>

        {/* News Detail Reader Modal */}
        <NewsDetailModal
          isOpen={Boolean(this.state.viewingNews)}
          news={this.state.viewingNews}
          onClose={() => this.setState({ viewingNews: null })}
        />

        {/* Professional Custom Confirmation & Alert Modal */}
        {confirmModal && (
          <ConfirmModal
            isOpen={confirmModal.isOpen}
            type={confirmModal.type}
            title={confirmModal.title}
            message={confirmModal.message}
            headline={confirmModal.headline}
            newsId={confirmModal.newsId}
            verdict={confirmModal.verdict}
            confirmText={confirmModal.confirmText}
            cancelText={confirmModal.cancelText}
            isProcessing={confirmModal.isProcessing}
            processingText={confirmModal.processingText}
            onClose={confirmModal.onClose || (() => this.setState({ confirmModal: null }))}
            onConfirm={confirmModal.onConfirm}
          />
        )}
      </div>
    );
  }
}
