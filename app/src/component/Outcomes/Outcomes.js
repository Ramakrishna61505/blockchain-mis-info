// Node modules
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, FileText, Activity, ArrowUpRight, Search } from 'lucide-react';

// Components
import Navbar from '../Navbar/Navigation';
import NavbarAdmin from '../Navbar/NavigationAdmin';
import TopHeader from '../Navbar/TopHeader';
import SkeletonLoader from '../SkeletonLoader';
import NotInit from '../NotInit';
import VerificationCertificateModal from '../VerificationCertificateModal';

// Contract & Utils
import getWeb3 from '../../getWeb3';
import newsDetection from '../../contracts/newsDetection.json';
import { parseNewsPost } from '../Admin/AddNews/AddNews';

// CSS

export default class Result extends Component {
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
      selectedCertificate: null,
      activeFilter: 'all',
      searchQuery: '',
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
        web3,
        newsDetectionInstance: instance,
        account: accounts[0],
        networkId,
      });

      const newsCount = await instance.methods.getTotalNews().call();
      const totalNews = parseInt(newsCount) || 0;
      this.setState({ newsCount: totalNews });

      const start = await instance.methods.getStart().call();
      const end = await instance.methods.getEnd().call();
      this.setState({ isElStarted: start, isElEnded: end });

      const loadedNews = [];
      for (let i = 0; i < totalNews; i++) {
        const news = await instance.methods.newsDetails(i).call();
        loadedNews.push({
          id: news.newsId,
          newsPost: news.newsPost,
          voteCount: parseInt(news.voteCount) || 0,
          fakeCount: parseInt(news.fakeCount) || 0,
          parsed: parseNewsPost(news.newsPost),
        });
      }

      this.setState({ newss: loadedNews });

      const admin = await instance.methods.getAdmin().call();
      if (accounts[0] && admin && accounts[0].toLowerCase() === admin.toLowerCase()) {
        this.setState({ isAdmin: true });
      }
    } catch (error) {
      console.error('Error loading Outcomes:', error);
    }
  };

  openCertificate = (newsItem) => {
    const totalVotes = newsItem.voteCount + newsItem.fakeCount;
    const isAuthentic = newsItem.voteCount >= newsItem.fakeCount;
    const authPct = totalVotes > 0 ? ((newsItem.voteCount / totalVotes) * 100).toFixed(1) : '50.0';

    this.setState({
      selectedCertificate: {
        id: newsItem.id,
        ...newsItem.parsed,
        voteCount: newsItem.voteCount,
        fakeCount: newsItem.fakeCount,
        aiAnalysis: {
          prediction: isAuthentic ? 'Real' : 'Fake',
          confidence: totalVotes > 0 ? (Math.max(newsItem.voteCount, newsItem.fakeCount) / totalVotes) : 0.5,
          authentic_percentage: parseFloat(authPct),
        },
        synthAuth: authPct,
        isFinalAuthentic: isAuthentic,
      },
    });
  };

  render() {
    const isPortalAdmin = sessionStorage.getItem('portalRole') === 'admin';
    const { web3, isElStarted, isElEnded, newss, selectedCertificate, newsDetectionInstance, networkId, account } = this.state;

    if (!web3) {
      return (
        <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
          {isPortalAdmin ? <NavbarAdmin /> : <Navbar />}
          <SkeletonLoader label="Loading Ethereum consensus records..." />
        </div>
      );
    }

    const deployedNetwork = newsDetection.networks[networkId];
    const contractAddress = (deployedNetwork && deployedNetwork.address) || (newsDetectionInstance && newsDetectionInstance._address) || '';

    // Calculate aggregated consensus statistics
    const totalArticles = newss.length;
    let verifiedCount = 0;
    let fakeCount = 0;
    let totalEvaluations = 0;

    newss.forEach((n) => {
      totalEvaluations += n.voteCount + n.fakeCount;
      if (n.voteCount > n.fakeCount) verifiedCount++;
      else if (n.fakeCount > n.voteCount) fakeCount++;
    });

    return (
      <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
        {isPortalAdmin ? <NavbarAdmin /> : <Navbar />}

        <TopHeader
          account={account}
          tickerText={`LEDGER_CLAIMS = ${totalArticles} • VOTES_CAST: ${totalEvaluations}`}
          badgeText="IMMUTABLE LEDGER"
        />

        <div className="w-full max-w-6xl mx-auto py-6 px-4 md:px-8 space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A9B94]">
                Ethereum Smart Contract Results
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#F2F2F2] mt-1">
                Consensus Verification Ledger
              </h1>
            </div>
            <Link
              to="/Final_Outcomes"
              className="bg-[#0B0B0B] hover:bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] px-4 py-2.5 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>View Dual AI Analysis</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>

          {/* Session State Switcher */}
          {!isElStarted && !isElEnded ? (
            <NotInit />
          ) : isElStarted && !isElEnded ? (
            <div className="bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] rounded-xl p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-xl">
                <span className="inline-block px-2.5 py-0.5 rounded bg-[#1C1D18] text-[#B5C200] text-[11px] font-bold">
                  Round Active
                </span>
                <h2 className="text-xl font-bold text-[#F2F2F2]">Evaluation Round In Progress</h2>
                <p className="text-xs text-[#9A9B94]">
                  Evaluators are currently inspecting and voting on claims. Final tallies lock when the Administrator concludes this session.
                </p>
              </div>
              <Link
                to="/Voting"
                className="bg-[#B5C200] hover:bg-[#C7D600] text-[#111111] px-4 py-2.5 rounded-lg text-xs font-bold transition-colors flex-shrink-0"
              >
                Go to Active Voting
              </Link>
            </div>
          ) : !isElStarted && isElEnded ? (
            <>
              {/* Obsidian Summary Metrics Banner */}
              <div className="bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] rounded-xl p-6 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#222222] gap-4 lg:gap-0">
                <div className="lg:pr-6 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#9A9B94] block">Total Claims</span>
                    <span className="text-2xl font-bold tabular-nums text-[#F2F2F2]">{totalArticles}</span>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center">
                    <FileText className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                </div>

                <div className="pt-3 lg:pt-0 lg:px-6 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#9A9B94] block">Verified Authentic</span>
                    <span className="text-2xl font-bold tabular-nums text-[#F2F2F2]">{verifiedCount}</span>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-[#1C1D18] text-[#B5C200] flex items-center justify-center">
                    <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                </div>

                <div className="pt-3 lg:pt-0 lg:px-6 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#9A9B94] block">Flagged Misinfo</span>
                    <span className="text-2xl font-bold tabular-nums text-[#F2F2F2]">{fakeCount}</span>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center">
                    <AlertTriangle className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                </div>

                <div className="pt-3 lg:pt-0 lg:pl-6 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#9A9B94] block">Total Votes Cast</span>
                    <span className="text-2xl font-bold tabular-nums text-[#F2F2F2]">{totalEvaluations}</span>
                  </div>
                  <div className="h-9 w-9 rounded-full bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center">
                    <Activity className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                </div>
              </div>

              {/* Search & Segmented Filter Bar */}
              {newss.length > 0 && (
                <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 text-xs">
                  <div className="flex p-1 bg-[#1C1D18] rounded-lg border border-[#222222]">
                    <button
                      type="button"
                      onClick={() => this.setState({ activeFilter: 'all' })}
                      className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer tabular-nums ${
                        this.state.activeFilter === 'all'
                          ? 'bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]'
                          : 'text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent'
                      }`}
                    >
                      All ({newss.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => this.setState({ activeFilter: 'authentic' })}
                      className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer tabular-nums ${
                        this.state.activeFilter === 'authentic'
                          ? 'bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]'
                          : 'text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent'
                      }`}
                    >
                      Authentic ({verifiedCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => this.setState({ activeFilter: 'misinfo' })}
                      className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer tabular-nums ${
                        this.state.activeFilter === 'misinfo'
                          ? 'bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]'
                          : 'text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent'
                      }`}
                    >
                      Misinfo ({fakeCount})
                    </button>
                  </div>

                  <div className="relative min-w-[240px]">
                    <Search className="h-3.5 w-3.5 text-[#9A9B94] absolute left-3 top-2.5" strokeWidth={1.5} />
                    <input
                      type="text"
                      value={this.state.searchQuery}
                      onChange={(e) => this.setState({ searchQuery: e.target.value })}
                      placeholder="Search headline, source, or ID..."
                      className="w-full bg-[#0B0B0B] border border-[#222222] focus:border-[#B5C200] text-[#F2F2F2] placeholder-[#5A655D] rounded-lg pl-8 pr-3 py-2 text-xs outline-none transition-colors"
                    />
                  </div>
                </div>
              )}

              {/* Finalized Outcome Cards */}
              {newss.length === 0 ? (
                <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-12 text-center text-[#9A9B94] text-xs">
                  No claims recorded in smart contract memory.
                </div>
              ) : (
                <div className="space-y-4">
                  {newss
                    .filter((news) => {
                      const isAuthentic = news.voteCount > news.fakeCount;
                      const isMisinfo = news.fakeCount > news.voteCount;
                      if (this.state.activeFilter === 'authentic' && !isAuthentic) return false;
                      if (this.state.activeFilter === 'misinfo' && !isMisinfo) return false;
                      const q = this.state.searchQuery.trim().toLowerCase();
                      if (q) {
                        const h = (news.parsed.headline || '').toLowerCase();
                        const s = (news.parsed.source || '').toLowerCase();
                        return h.includes(q) || s.includes(q) || String(news.id).includes(q);
                      }
                      return true;
                    })
                    .map((news) => {
                      const total = news.voteCount + news.fakeCount;
                      const authPct = total > 0 ? ((news.voteCount / total) * 100).toFixed(1) : 0;
                      const fakePct = total > 0 ? ((news.fakeCount / total) * 100).toFixed(1) : 0;
                      const isAuthentic = news.voteCount > news.fakeCount;
                      const isTie = news.voteCount === news.fakeCount;

                      return (
                        <article
                          key={news.id}
                          className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-6 space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2 text-[#9A9B94]">
                              <span className="font-bold text-[#F2F2F2] tabular-nums">
                                CLAIM #{String(news.id).padStart(4, '0')}
                              </span>
                              <span>•</span>
                              <span>{news.parsed.source || 'Direct Submission'}</span>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                                isTie
                                  ? 'bg-[#1C1D18] text-[#9A9B94]'
                                  : isAuthentic
                                  ? 'bg-[#1C1D18] text-[#B5C200]'
                                  : 'bg-[#B5C200] text-[#111111]'
                              }`}
                            >
                              {isTie ? 'Split / Inconclusive' : isAuthentic ? 'Verified Authentic' : 'Flagged Misinformation'}
                            </span>
                          </div>

                          <h3 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#F2F2F2]">
                            {news.parsed.headline}
                          </h3>

                          {news.parsed.body && (
                            <p className="max-w-2xl text-xs text-[#9A9B94] line-clamp-2">
                              {news.parsed.body}
                            </p>
                          )}

                          {/* Visual Consensus Ratio Bar */}
                          <div className="space-y-1.5 pt-1">
                            <div className="flex justify-between text-[11px] text-[#9A9B94] tabular-nums">
                              <span>
                                Authentic: <strong className="text-[#F2F2F2]">{news.voteCount} ({authPct}%)</strong>
                              </span>
                              <span>
                                Misinfo: <strong className="text-[#F2F2F2]">{news.fakeCount} ({fakePct}%)</strong>
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-[#1C1D18] overflow-hidden flex border border-[#222222]">
                              <div
                                className="h-full bg-[#B5C200] transition-all duration-300"
                                style={{ width: `${total > 0 ? authPct : 50}%` }}
                              />
                              <div
                                className="h-full bg-[#B5C200] transition-all duration-300"
                                style={{ width: `${total > 0 ? fakePct : 50}%` }}
                              />
                            </div>
                          </div>

                          <div className="pt-2 border-t border-[#222222] flex items-center justify-between gap-3">
                            <span className="text-[11px] text-[#9A9B94] tabular-nums">
                              Total Votes: {total}
                            </span>

                            <button
                              type="button"
                              onClick={() => this.openCertificate(news)}
                              className="bg-[#0B0B0B] hover:bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                            >
                              View Certificate (QR)
                            </button>
                          </div>
                        </article>
                      );
                    })}
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Cryptographic Verification Certificate Modal */}
        <VerificationCertificateModal
          isOpen={Boolean(selectedCertificate)}
          news={selectedCertificate}
          contractAddress={contractAddress}
          adminAddress={account || ''}
          onClose={() => this.setState({ selectedCertificate: null })}
        />
      </div>
    );
  }
}
