// Node modules
import React, { Component } from 'react';
import { Link } from 'react-router-dom';

// Components
import Navbar from '../Navbar/Navigation';
import NavbarAdmin from '../Navbar/NavigationAdmin';
import TopHeader from '../Navbar/TopHeader';
import SkeletonLoader from '../SkeletonLoader';
import NotInit from '../NotInit';
import NewsDetailModal from '../NewsDetailModal';
import ConfirmModal from '../ConfirmModal';
import VerificationCertificateModal from '../VerificationCertificateModal';

// Contract
import getWeb3 from '../../getWeb3';
import newsDetection from '../../contracts/newsDetection.json';
import { parseNewsPost } from '../Admin/AddNews/AddNews';

// CSS

const NLP_API_URL = 'http://127.0.0.1:5000';

export default class Result extends Component {
  constructor(props) {
    super(props);
    this.state = {
      newsDetectionInstance: undefined,
      account: null,
      web3: null,
      networkId: null,
      isAdmin: false,
      newsCount: undefined,
      newss: [],
      isElStarted: false,
      isElEnded: false,
      nlpPredictions: {},
      nlpServiceOnline: false,
      syncedFeedback: {},
      syncLoading: {},
      viewingNews: null,
      activeCertificate: null,
      viewMode: 'cards', // 'cards' | 'analytics'
      alertModal: null,
    };
  }

  openAlert = (title, message, type = 'info') => {
    this.setState({
      alertModal: {
        isOpen: true,
        type: type,
        title: title,
        message: message,
        confirmText: 'Dismiss',
        isProcessing: false,
        onClose: () => this.setState({ alertModal: null }),
        onConfirm: () => this.setState({ alertModal: null }),
      },
    });
  };

  componentDidMount = async () => {
    try {
      // Check NLP Service Health
      this.checkNlpHealth();

      // Get network provider and web3 instance.
      const web3 = await getWeb3();

      // Use web3 to get the user's accounts.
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

      // Get the contract instance.
      const networkId = await web3.eth.net.getId();
      const deployedNetwork = newsDetection.networks[networkId];
      if (!deployedNetwork || !deployedNetwork.address) {
        this.setState({ web3, networkId, account: currentAccount });
        this.openAlert(
          'Wrong Network Detected',
          `Smart contract not deployed on network ID ${networkId}. Please switch MetaMask to your Ganache network (5777).`,
          'warning'
        );
        return;
      }

      const instance = new web3.eth.Contract(
        newsDetection.abi,
        deployedNetwork.address
      );

      this.setState({
        web3,
        networkId,
        newsDetectionInstance: instance,
        account: currentAccount,
      });

      // Get total number of news items using local instance
      const rawNewsCount = await instance.methods.getTotalNews().call();
      const totalNews = parseInt(rawNewsCount) || 0;
      this.setState({ newsCount: totalNews });

      // Get start and end values
      const start = await instance.methods.getStart().call();
      const end = await instance.methods.getEnd().call();
      this.setState({ isElStarted: start, isElEnded: end });

      // Load news details from blockchain
      const loadedNews = [];
      for (let i = 1; i <= totalNews; i++) {
        const news = await instance.methods.newsDetails(i - 1).call();
        loadedNews.push({
          id: news.newsId,
          newsPost: news.newsPost,
          voteCount: parseInt(news.voteCount) || 0,
          fakeCount: parseInt(news.fakeCount) || 0,
        });
      }

      this.setState({ newss: loadedNews });

      // Check admin status
      const admin = await instance.methods.getAdmin().call();
      if (currentAccount && admin && currentAccount.toLowerCase() === admin.toLowerCase()) {
        this.setState({ isAdmin: true });
      }

      // Automatically fetch NLP predictions for all news items
      this.fetchNlpPredictions(loadedNews);
    } catch (error) {
      console.error('Error during component initialization:', error);
      this.setState({ web3: {} });
      this.openAlert(
        'Web3 Initialization Error',
        error.message || 'Failed to load web3, accounts, or contract.',
        'warning'
      );
    }
  };

  checkNlpHealth = async () => {
    try {
      const res = await fetch(`${NLP_API_URL}/api/health`, { method: 'GET' });
      if (res.ok) {
        this.setState({ nlpServiceOnline: true });
      } else {
        this.setState({ nlpServiceOnline: false });
      }
    } catch {
      this.setState({ nlpServiceOnline: false });
    }
  };

  fetchNlpPredictions = async (newsList) => {
    const predictions = {};
    for (const item of newsList) {
      try {
        const res = await fetch(`${NLP_API_URL}/api/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: item.id, text: item.newsPost }),
        });
        if (res.ok) {
          const data = await res.json();
          predictions[item.id] = data;
        } else {
          predictions[item.id] = this.getFallbackPrediction(item.newsPost);
        }
      } catch {
        // Fallback calculation if NLP server is not yet started
        predictions[item.id] = this.getFallbackPrediction(item.newsPost);
      }
    }
    this.setState({ nlpPredictions: predictions });
  };

  getFallbackPrediction = (text) => {
    const isSuspicious = /(shocking|secret|miracle|hoax|exposed|banned|cure)/i.test(text);
    return {
      prediction: isSuspicious ? 'Fake' : 'Authentic',
      authentic_percentage: isSuspicious ? 15.0 : 85.0,
      fake_percentage: isSuspicious ? 85.0 : 15.0,
      confidence: 0.85,
      keywords: ['heuristics-fallback'],
      credibility_flags: isSuspicious ? ['Sensational keywords detected (offline mode)'] : ['Institutional wording (offline mode)'],
    };
  };

  handleSyncFeedback = async (newsItem, groundTruthLabel) => {
    this.setState((prev) => ({
      syncLoading: { ...prev.syncLoading, [newsItem.id]: true },
    }));

    try {
      const res = await fetch(`${NLP_API_URL}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: newsItem.newsPost,
          label: groundTruthLabel,
        }),
      });

      if (res.ok) {
        this.setState((prev) => ({
          syncedFeedback: { ...prev.syncedFeedback, [newsItem.id]: true },
          syncLoading: { ...prev.syncLoading, [newsItem.id]: false },
        }));
        this.openAlert(
          "NLP Continuous Learning Updated!",
          `Decentralized consensus verdict (${groundTruthLabel === 1 ? 'Authentic' : 'Misinformation'}) was streamed into the continuous SGD classifier. Model weights updated incrementally.`,
          "success"
        );
      } else {
        this.openAlert("Sync Failed", "Could not submit feedback to the Python NLP model.", "warning");
        this.setState((prev) => ({
          syncLoading: { ...prev.syncLoading, [newsItem.id]: false },
        }));
      }
    } catch (err) {
      console.error('Continuous learning sync error:', err);
      this.openAlert("NLP Service Offline", "NLP Service is unreachable on port 5000. Please start 'python nlp_server.py'.", "danger");
      this.setState((prev) => ({
        syncLoading: { ...prev.syncLoading, [newsItem.id]: false },
      }));
    }
  };

  openCertificate = (newsItem, parsed, nlp, synthAuth, isFinalAuthentic) => {
    this.setState({
      activeCertificate: {
        id: newsItem.id,
        ...parsed,
        voteCount: newsItem.voteCount,
        fakeCount: newsItem.fakeCount,
        aiAnalysis: nlp,
        synthAuth: synthAuth,
        isFinalAuthentic: isFinalAuthentic,
      },
    });
  };

  renderOutcomesTable = () => {
    const { newss, nlpPredictions, syncedFeedback, syncLoading } = this.state;

    return (
      <div className="space-y-4">
        {newss.map((news) => {
          const totalVotes = news.voteCount + news.fakeCount;
          const humanAuth = totalVotes > 0 ? (news.voteCount / totalVotes) * 100 : 50;
          const humanFake = totalVotes > 0 ? (news.fakeCount / totalVotes) * 100 : 50;

          const parsed = parseNewsPost(news.newsPost);
          const headlineText = parsed.headline;

          const nlp = nlpPredictions[news.id] || this.getFallbackPrediction(headlineText);
          const nlpAuth = nlp.authentic_percentage;
          const nlpFake = nlp.fake_percentage;

          // Synthesized Dual-Verification Formula (50% Human Blockchain + 50% Machine NLP)
          const synthAuth = ((humanAuth * 0.5) + (nlpAuth * 0.5)).toFixed(1);
          const synthFake = ((humanFake * 0.5) + (nlpFake * 0.5)).toFixed(1);
          const isFinalAuthentic = parseFloat(synthAuth) >= 50;
          const groundTruthLabel = news.voteCount >= news.fakeCount ? 1 : 0;

          return (
            <article
              key={news.id}
              className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-6 space-y-4"
            >
              {/* Header: News ID and Verdict */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[#9A9B94]">
                  <span className="font-bold text-[#F2F2F2] tabular-nums">
                    CLAIM #{String(news.id).padStart(4, '0')}
                  </span>
                  <span>•</span>
                  <span>{parsed.source || 'Direct Submission'}</span>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                    isFinalAuthentic
                      ? 'bg-[#1C1D18] text-[#B5C200]'
                      : 'bg-[#B5C200] text-[#111111]'
                  }`}
                >
                  {isFinalAuthentic ? 'Verified Authentic' : 'Flagged Misinformation'}
                </span>
              </div>

              {/* Detected Media Preview */}
              {parsed.image && (
                <div className="bg-[#111111] border border-[#222222] p-2 rounded-lg max-h-56 flex items-center justify-center">
                  <img src={parsed.image} alt="News media" className="max-h-52 object-contain w-full rounded" />
                </div>
              )}

              {/* News Headline */}
              <h3 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#F2F2F2]">
                {headlineText}
              </h3>

              {/* Three-Tier Consensus Breakdown (Key-Value Data List + Ratio Bar) */}
              <div className="bg-[#111111] border border-[#222222] p-4 rounded-xl text-xs space-y-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#9A9B94]">01 / Blockchain Consensus</span>
                    <span className="font-bold text-[#F2F2F2] tabular-nums">
                      {humanAuth.toFixed(1)}% Authentic ({news.voteCount} Real / {news.fakeCount} Fake)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#222222] overflow-hidden">
                    <div className="h-full bg-[#B5C200]" style={{ width: `${humanAuth}%` }} />
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#222222]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#9A9B94]">02 / Transformer NLP</span>
                    <span className="font-bold text-[#F2F2F2] tabular-nums">
                      {nlpAuth}% Authentic (Pred: {nlp.prediction})
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#222222] overflow-hidden">
                    <div className="h-full bg-[#5A655D]" style={{ width: `${nlpAuth}%` }} />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#222222] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#9A9B94]">03 / Final Synthesis (50/50)</span>
                  <span className={`font-bold tabular-nums ${isFinalAuthentic ? 'text-[#B5C200]' : 'text-[#F2F2F2]'}`}>
                    {synthAuth}% Authentic / {synthFake}% Misinfo • {isFinalAuthentic ? 'Legitimate' : 'Misinformation'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    this.setState({
                      viewingNews: {
                        id: news.id,
                        ...parsed,
                        voteCount: news.voteCount,
                        fakeCount: news.fakeCount,
                        aiAnalysis: nlp,
                      },
                    })
                  }
                  className="bg-[#0B0B0B] hover:bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Inspect Evidence & XAI
                </button>
                <button
                  onClick={() => this.openCertificate(news, parsed, nlp, synthAuth, isFinalAuthentic)}
                  type="button"
                  className="bg-[#0B0B0B] hover:bg-[#1C1D18] border-[1.5px] border-[#B5C200] text-[#F2F2F2] px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Export Certificate
                </button>
                {syncedFeedback[news.id] ? (
                  <span className="px-2.5 py-1 rounded-md bg-[#1C1D18] text-[#B5C200] text-[11px] font-bold">
                    Feedback Assimilated
                  </span>
                ) : (
                  <button
                    onClick={() => this.handleSyncFeedback(news, groundTruthLabel)}
                    disabled={syncLoading[news.id]}
                    className="text-xs text-[#9A9B94] hover:text-[#F2F2F2] font-semibold px-3 py-2 transition-colors cursor-pointer"
                  >
                    {syncLoading[news.id] ? 'Updating Model...' : 'Sync to Continuous NLP →'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  };

  renderVisualAnalytics = () => {
    const { newss, nlpPredictions } = this.state;
    if (newss.length === 0) return null;

    let totalAuthentic = 0;
    let totalMisinfo = 0;
    let totalVotesCast = 0;
    let alignedCount = 0;

    const dataItems = newss.map((news) => {
      const totalVotes = news.voteCount + news.fakeCount;
      totalVotesCast += totalVotes;
      const humanAuth = totalVotes > 0 ? (news.voteCount / totalVotes) * 100 : 50;

      const parsed = parseNewsPost(news.newsPost);
      const headlineText = parsed.headline;
      const nlp = nlpPredictions[news.id] || this.getFallbackPrediction(headlineText);
      const nlpAuth = nlp.authentic_percentage;

      const synthAuth = ((humanAuth * 0.5) + (nlpAuth * 0.5)).toFixed(1);
      const isAuthentic = parseFloat(synthAuth) >= 50;

      if (isAuthentic) totalAuthentic++;
      else totalMisinfo++;

      const humanVerdict = humanAuth >= 50;
      const nlpVerdict = nlpAuth >= 50;
      if (humanVerdict === nlpVerdict) alignedCount++;

      return {
        news,
        parsed,
        nlp,
        humanAuth: parseFloat(humanAuth.toFixed(1)),
        nlpAuth: parseFloat(nlpAuth.toFixed(1)),
        synthAuth,
        isAuthentic,
        aligned: humanVerdict === nlpVerdict,
      };
    });

    const totalNews = newss.length;
    const authRate = Math.round((totalAuthentic / totalNews) * 100);
    const misinfoRate = Math.round((totalMisinfo / totalNews) * 100);
    const alignmentRate = Math.round((alignedCount / totalNews) * 100);

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Obsidian KPI Summary Stack */}
        <div className="bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] rounded-xl p-6 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#222222] gap-4 lg:gap-0">
          <div className="lg:pr-6">
            <span className="text-xs text-[#9A9B94] block">Total Evaluated</span>
            <div className="text-2xl font-bold text-[#F2F2F2] tabular-nums mt-1">{totalNews}</div>
            <span className="text-[11px] text-[#9A9B94] mt-0.5 block tabular-nums">{totalVotesCast} on-chain votes</span>
          </div>

          <div className="pt-3 lg:pt-0 lg:px-6">
            <span className="text-xs text-[#9A9B94] block">Authentic Verified</span>
            <div className="text-2xl font-bold text-[#F2F2F2] tabular-nums mt-1">{authRate}%</div>
            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-[#1C1D18] text-[#B5C200] mt-1 tabular-nums">
              {totalAuthentic} of {totalNews} claims
            </span>
          </div>

          <div className="pt-3 lg:pt-0 lg:px-6">
            <span className="text-xs text-[#9A9B94] block">Flagged Misinfo</span>
            <div className="text-2xl font-bold text-[#F2F2F2] tabular-nums mt-1">{misinfoRate}%</div>
            <span className="text-[11px] text-[#9A9B94] mt-0.5 block tabular-nums">{totalMisinfo} of {totalNews} claims</span>
          </div>

          <div className="pt-3 lg:pt-0 lg:pl-6">
            <span className="text-xs text-[#9A9B94] block">Human-AI Alignment</span>
            <div className="text-2xl font-bold text-[#F2F2F2] tabular-nums mt-1">{alignmentRate}%</div>
            <span className="text-[11px] text-[#9A9B94] mt-0.5 block tabular-nums">{alignedCount} consensus match</span>
          </div>
        </div>

        {/* Visual Comparison Chart */}
        <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222222] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#F2F2F2]">
                Human Consensus vs. AI Machine Credibility (%)
              </h3>
              <p className="text-xs text-[#9A9B94] mt-0.5">
                Convergence between decentralized crowd evaluators and neural NLP classifications.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-[#F2F2F2] font-semibold">
                <span className="h-3 w-3 rounded bg-[#B5C200] inline-block" /> Human %
              </span>
              <span className="flex items-center gap-1.5 text-[#9A9B94] font-semibold">
                <span className="h-3 w-3 rounded bg-[#5A655D] inline-block" /> NLP %
              </span>
            </div>
          </div>

          {/* Comparative Horizontal Bar Chart */}
          <div className="space-y-3">
            {dataItems.map((item) => {
              const delta = Math.abs(item.humanAuth - item.nlpAuth).toFixed(1);
              return (
                <div key={item.news.id} className="bg-[#111111] border border-[#222222] p-4 rounded-xl space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-[#F2F2F2] tabular-nums">
                        #{String(item.news.id).padStart(4, '0')}
                      </span>
                      <span className="font-bold text-[#F2F2F2] truncate max-w-md">
                        {item.parsed.headline}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[11px] text-[#9A9B94] tabular-nums">
                        Delta: {delta}%
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md tabular-nums ${
                          item.isAuthentic
                            ? 'bg-[#1C1D18] text-[#B5C200]'
                            : 'bg-[#B5C200] text-[#111111]'
                        }`}
                      >
                        {item.isAuthentic ? 'Authentic' : 'Misinfo'} ({item.synthAuth}%)
                      </span>
                      <button
                        type="button"
                        onClick={() => this.openCertificate(item.news, item.parsed, item.nlp, item.synthAuth, item.isAuthentic)}
                        className="bg-[#0B0B0B] hover:bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] font-bold px-2.5 py-1 rounded-md text-[11px] cursor-pointer transition-colors"
                      >
                        Certificate
                      </button>
                    </div>
                  </div>

                  {/* Horizontal Comparison Bars */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="w-16 text-[11px] text-[#9A9B94] font-medium">Human:</span>
                      <div className="flex-1 bg-[#222222] h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#B5C200] h-full rounded-full transition-all duration-300"
                          style={{ width: `${Math.max(3, item.humanAuth)}%` }}
                        />
                      </div>
                      <span className="w-14 text-right text-xs font-bold text-[#F2F2F2] tabular-nums">
                        {item.humanAuth}%
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="w-16 text-[11px] text-[#9A9B94] font-medium">AI NLP:</span>
                      <div className="flex-1 bg-[#222222] h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#5A655D] h-full rounded-full transition-all duration-300"
                          style={{ width: `${Math.max(3, item.nlpAuth)}%` }}
                        />
                      </div>
                      <span className="w-14 text-right text-xs font-bold text-[#9A9B94] tabular-nums">
                        {item.nlpAuth}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Consensus Convergence Matrix */}
        <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-6 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#F2F2F2]">Consensus Convergence Matrix</h3>
            <p className="text-xs text-[#9A9B94] mt-0.5">
              Categorizing claims based on whether Human Evaluators and Transformer NLP reached identical or divergent conclusions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#111111] border border-[#222222] p-4 rounded-xl space-y-2">
              <div className="text-xs font-bold text-[#F2F2F2] flex items-center justify-between">
                <span>Unanimous Authentic</span>
                <span className="px-2 py-0.5 rounded bg-[#1C1D18] text-[#B5C200] text-[11px] tabular-nums">
                  {dataItems.filter((i) => i.humanAuth >= 50 && i.nlpAuth >= 50).length}
                </span>
              </div>
              <p className="text-[11px] text-[#9A9B94] leading-relaxed">
                Both on-chain human evaluators and neural NLP classified the claim as credible.
              </p>
            </div>

            <div className="bg-[#111111] border border-[#222222] p-4 rounded-xl space-y-2">
              <div className="text-xs font-bold text-[#F2F2F2] flex items-center justify-between">
                <span>Unanimous Misinfo</span>
                <span className="px-2 py-0.5 rounded bg-[#B5C200] text-[#111111] text-[11px] tabular-nums">
                  {dataItems.filter((i) => i.humanAuth < 50 && i.nlpAuth < 50).length}
                </span>
              </div>
              <p className="text-[11px] text-[#9A9B94] leading-relaxed">
                Both consensus layers flagged the claim as fabricated or misleading.
              </p>
            </div>

            <div className="bg-[#111111] border border-[#222222] p-4 rounded-xl space-y-2">
              <div className="text-xs font-bold text-[#F2F2F2] flex items-center justify-between">
                <span>Divergent / Disputed</span>
                <span className="px-2 py-0.5 rounded bg-[#222222] text-[#F2F2F2] text-[11px] tabular-nums">
                  {dataItems.filter((i) => !i.aligned).length}
                </span>
              </div>
              <p className="text-[11px] text-[#9A9B94] leading-relaxed">
                Human consensus diverged from NLP prediction, resolved via 50/50 hybrid synthesis.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  render() {
    const isPortalAdmin = sessionStorage.getItem('portalRole') === 'admin';

    if (!this.state.web3) {
      return (
        <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
          {isPortalAdmin ? <NavbarAdmin /> : <Navbar />}
          <SkeletonLoader label="Connecting to Web3 & Blockchain..." />
        </div>
      );
    }

    return (
      <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
        {isPortalAdmin ? <NavbarAdmin /> : <Navbar />}

        <TopHeader
          account={this.state.account}
          tickerText={`NLP Synthesis: ${this.state.nlpServiceOnline ? 'Active' : 'Local Heuristic'} • 50% L1 + 50% NLP`}
          badgeText="DUAL AI SYNTHESIS"
        />

        <div className="w-full max-w-6xl mx-auto py-6 px-4 md:px-8 space-y-6">
          {/* Page Header & Segmented View Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A9B94]">
                Deep Learning & On-Chain Synthesis
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#F2F2F2] mt-1">
                Dual-Consensus Final Outcomes
              </h1>
            </div>

            <div className="flex p-1 bg-[#1C1D18] rounded-lg border border-[#222222] text-xs self-start sm:self-auto">
              <button
                onClick={() => this.setState({ viewMode: 'cards' })}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                  this.state.viewMode === 'cards'
                    ? 'bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]'
                    : 'text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent'
                }`}
              >
                Outcome Cards
              </button>
              <button
                onClick={() => this.setState({ viewMode: 'analytics' })}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                  this.state.viewMode === 'analytics'
                    ? 'bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]'
                    : 'text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent'
                }`}
              >
                Visual Analytics
              </button>
            </div>
          </div>

          {/* Body */}
          {!this.state.isElStarted && !this.state.isElEnded ? (
            <NotInit />
          ) : this.state.isElStarted && !this.state.isElEnded ? (
            <div className="bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] rounded-xl p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-xl">
                <span className="inline-block px-2.5 py-0.5 rounded bg-[#1C1D18] text-[#B5C200] text-[11px] font-bold">
                  Round Active
                </span>
                <h2 className="text-xl font-bold text-[#F2F2F2]">Evaluation Round In Progress</h2>
                <p className="text-xs text-[#9A9B94]">
                  Verified evaluators are casting votes on-chain. Final synthesized outcomes appear once the administrator concludes the evaluation round.
                </p>
              </div>
              <Link
                to="/Voting"
                className="bg-[#B5C200] hover:bg-[#C7D600] text-[#111111] px-4 py-2.5 rounded-lg text-xs font-bold transition-colors flex-shrink-0"
              >
                Go to Active Voting
              </Link>
            </div>
          ) : !this.state.isElStarted && this.state.isElEnded ? (
            this.state.newss.length > 0 ? (
              this.state.viewMode === 'cards' ? (
                this.renderOutcomesTable()
              ) : (
                this.renderVisualAnalytics()
              )
            ) : (
              <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-12 text-center text-[#9A9B94] text-xs">
                No news items found on this blockchain round.
              </div>
            )
          ) : null}
        </div>

        {/* Full News Reader Modal with Sentence-Level XAI */}
        <NewsDetailModal
          isOpen={Boolean(this.state.viewingNews)}
          news={this.state.viewingNews}
          onClose={() => this.setState({ viewingNews: null })}
        />

        {/* Exportable Cryptographic Verification Certificate Modal */}
        <VerificationCertificateModal
          isOpen={Boolean(this.state.activeCertificate)}
          news={this.state.activeCertificate}
          contractAddress={
            (this.state.newsDetectionInstance && this.state.newsDetectionInstance._address) ||
            (newsDetection.networks[this.state.networkId] && newsDetection.networks[this.state.networkId].address) ||
            '0x0000000000000000000000000000000000000000'
          }
          adminAddress={this.state.account || ''}
          onClose={() => this.setState({ activeCertificate: null })}
        />

        {/* Custom Confirmation / Alert Modal */}
        {this.state.alertModal && (
          <ConfirmModal
            isOpen={this.state.alertModal.isOpen}
            type={this.state.alertModal.type}
            title={this.state.alertModal.title}
            message={this.state.alertModal.message}
            confirmText={this.state.alertModal.confirmText}
            onClose={this.state.alertModal.onClose || (() => this.setState({ alertModal: null }))}
            onConfirm={this.state.alertModal.onConfirm}
          />
        )}
      </div>
    );
  }
}
