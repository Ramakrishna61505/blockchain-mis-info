import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ShieldCheck,
  Cpu,
  Blocks,
  FileText,
  QrCode,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Lock,
  Layers,
  Terminal,
} from 'lucide-react';

const SAMPLE_CLAIMS = [
  {
    id: 'clm-01',
    label: 'energy_brief.pdf',
    title: 'Grid Storage Deployment Exceeds 42 GW Across Regional Interconnects',
    source: 'reuters-energy-archive.pdf',
    cid: 'QmX7b9...4e8F2a',
    perms: '-rw-r--r--',
    humanScore: 92,
    humanVotes: '23 Authentic · 2 Misinfo',
    nlpScore: 88,
    nlpSignal: 'Consistent primary citations; neutral hedging',
    verdict: 'VERIFIED AUTHENTIC',
    verdictTone: 'verified',
  },
  {
    id: 'clm-02',
    label: 'market_rumor.url',
    title: 'Central Clearinghouse Suspends All Cross-Border Settlement Rails',
    source: 'https://anon-wire.example/flash-99',
    cid: 'QmR3k1...9aC71d',
    perms: '-r--r--r--',
    humanScore: 14,
    humanVotes: '3 Authentic · 19 Misinfo',
    nlpScore: 18,
    nlpSignal: 'Urgency framing; zero corroborating filings',
    verdict: 'MISINFORMATION DETECTED',
    verdictTone: 'misinfo',
  },
  {
    id: 'clm-03',
    label: 'preprint_v2.docx',
    title: 'Phase-II Trial Reports 31% Biomarker Reduction in Small Cohort',
    source: 'med-preprint-v2.docx',
    cid: 'QmP9d4...2bE50c',
    perms: '-rw-r-----',
    humanScore: 54,
    humanVotes: '13 Authentic · 11 Misinfo',
    nlpScore: 58,
    nlpSignal: 'Valid methodology; sample size underpowered',
    verdict: 'CONTESTED / NEEDS AUDIT',
    verdictTone: 'contested',
  },
];

const PIPELINE_STAGES = [
  {
    icon: FileText,
    repo: 'ingestion/ipfs-pin/',
    perms: '-rw-r--r--',
    stars: '★ 100',
    title: 'Multi-Source Ingestion',
    summary:
      'Parse raw claims, web URLs, or PDF, DOCX, and TXT documents. Payloads anchor to deterministic IPFS identifiers.',
    pills: ['BeautifulSoup', 'pypdf', 'IPFS CID'],
  },
  {
    icon: Cpu,
    repo: 'nlp/fastapi-xai/',
    perms: '-rwxr-xr-x',
    stars: '★ 50%',
    title: 'Offline Transformer NLP',
    summary:
      'Local FastAPI inference evaluates linguistic credibility, framing bias, and XAI heuristics with zero external leakage.',
    pills: ['FastAPI:5000', 'Transformer', 'SGD partial_fit'],
  },
  {
    icon: EyeOff,
    repo: 'zk/nullifier-shield/',
    perms: '-rw-------',
    stars: '★ ZK',
    title: 'ZK-Shielded Consensus',
    summary:
      'Accredited evaluators cast per-article votes via MetaMask with optional zero-knowledge nullifiers.',
    pills: ['Ganache:7545', 'Chain 5777', 'MetaMask'],
  },
  {
    icon: QrCode,
    repo: 'audit/qr-cert/',
    perms: '-r--r--r--',
    stars: '★ A4',
    title: 'Final Settlement & QR Proof',
    summary:
      'Smart contract settles the 50/50 hybrid verdict and mints a printable A4 cryptographic certificate with QR verification.',
    pills: ['Solidity 0.5.16', 'QRCodeSVG', 'Immutable'],
  },
];

const PROTOCOL_METRICS = [
  { label: 'On-Chain Human Evaluator Weight', pct: 50 },
  { label: 'Offline Transformer NLP Weight', pct: 50 },
  { label: 'Deterministic IPFS Content Anchoring', pct: 100 },
  { label: 'Per-Article Double-Vote Prevention', pct: 100 },
];

export default function LandingPage() {
  const [selectedId, setSelectedId] = useState(SAMPLE_CLAIMS[0].id);
  const activeClaim = SAMPLE_CLAIMS.find((c) => c.id === selectedId) || SAMPLE_CLAIMS[0];
  const combinedScore = Math.round((activeClaim.humanScore + activeClaim.nlpScore) / 2);

  const verdictBadgeClass =
    activeClaim.verdictTone === 'verified'
      ? 'bg-[#22FF77]/10 text-[#22FF77] border-[#22FF77]/40'
      : activeClaim.verdictTone === 'misinfo'
      ? 'bg-[#EF4444]/10 text-[#FCA5A5] border-[#EF4444]/40'
      : 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#784F0A]';

  return (
    <div className="relative min-h-screen bg-[#040805] text-[#E6F4EA] font-mono selection:bg-[#22FF77] selection:text-[#040805]">
      {/* Non-interactive CRT Scanline Overlay */}
      <div className="crt-scanlines fixed inset-0 z-50" aria-hidden="true" />

      {/* Window Chrome Header */}
      <header className="sticky top-0 z-40 bg-[#070D09]/95 backdrop-blur-sm border-b border-[#163320]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Traffic lights + logo + shell prompt */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div className="hidden sm:flex items-center gap-1.5 mr-1" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
            </div>
            <img
              src="/logo.png"
              alt="FactVerify Logo"
              className="h-8 w-8 object-contain crt-logo transition-transform duration-200 group-hover:scale-105"
            />
            <div className="text-xs sm:text-sm font-bold tracking-tight">
              <span className="text-[#22FF77]">factverify@l1</span>
              <span className="text-[#4B6B55]">:</span>
              <span className="text-[#E6F4EA]"> ~/consensus</span>
            </div>
          </Link>

          {/* Right: Unix paths + status badge + CTAs */}
          <div className="flex items-center gap-3 sm:gap-5">
            <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-[#7A9984]">
              <a href="#architecture" className="hover:text-[#22FF77] transition-colors">
                ~/architecture
              </a>
              <a href="#workflow" className="hover:text-[#22FF77] transition-colors">
                ~/pipeline
              </a>
              <a href="#certificates" className="hover:text-[#22FF77] transition-colors">
                ~/certificates
              </a>
              <a href="#portals" className="hover:text-[#22FF77] transition-colors">
                ~/portals
              </a>
            </nav>

            <span
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium text-[#F59E0B]"
              style={{
                border: '1px solid #784F0A',
                background: 'rgba(245, 158, 11, 0.08)',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
              <span>L1:5777 READY</span>
            </span>

            <Link
              to="/Login"
              className="hidden sm:inline-flex items-center px-3.5 py-2 text-xs font-medium rounded-md crt-btn-secondary transition-all"
            >
              Portal Login
            </Link>
            <Link
              to="/Login"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs rounded-md crt-btn-primary transition-all"
            >
              <span>Launch App</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </header>

      {/* First Viewport: Hero Terminal + Live Consensus Specimen */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-16 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Thesis Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="text-xs font-bold flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-[#22FF77]">user~/dev</span>
              <span className="text-[#E6F4EA]">$ factverify --verify --l1=5777 --nlp=5000</span>
              <span className="text-[#4B6B55] font-normal">{'// dual-consensus active'}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.12] text-[#E6F4EA] crt-hero-glow">
              Verify Claims On-Chain. Cross-Check With Transformer AI.
              <span className="crt-cursor" aria-hidden="true" />
            </h1>

            <p className="text-sm sm:text-base text-[#7A9984] leading-relaxed max-w-[64ch]">
              FactVerify synthesizes{' '}
              <span className="text-[#22FF77] font-medium">Ethereum smart contract</span>{' '}
              evaluator consensus with{' '}
              <span className="text-[#22FF77] font-medium">offline FastAPI NLP</span>{' '}
              inference—anchoring every verdict to{' '}
              <span className="text-[#22FF77] font-medium">IPFS CIDs</span>,{' '}
              <span className="text-[#22FF77] font-medium">ZK-nullifier</span> privacy, and
              printable QR cryptographic certificates.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/Login"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm rounded-md crt-btn-primary transition-all"
              >
                <span>&gt; Enter Verification Gateway</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
              </Link>
              <a
                href="#architecture"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-medium rounded-md crt-btn-secondary transition-all"
              >
                <span>$ inspect --formula</span>
              </a>
            </div>

            {/* Grounded Unix Metadata Strip */}
            <div className="pt-5 border-t border-[#163320] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="block text-[#4B6B55]">-rw-r--r-- consensus</span>
                <span className="font-bold text-[#E6F4EA] mt-0.5 block">
                  50% L1 + 50% NLP
                </span>
              </div>
              <div>
                <span className="block text-[#4B6B55]">-rw------- privacy</span>
                <span className="font-bold text-[#22FF77] mt-0.5 block">
                  ZK-Nullifier Shield
                </span>
              </div>
              <div>
                <span className="block text-[#4B6B55]">-r--r--r-- output</span>
                <span className="font-bold text-[#F59E0B] mt-0.5 block">
                  IPFS CID + QR Proof
                </span>
              </div>
            </div>
          </div>

          {/* Right Interactive Terminal Specimen */}
          <div className="lg:col-span-5">
            <div className="crt-panel rounded-xl overflow-hidden">
              {/* Terminal Chrome Bar */}
              <div className="px-4 py-3 border-b border-[#163320] bg-[#070D09] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#E6F4EA]">
                  <Terminal className="w-4 h-4 text-[#22FF77]" strokeWidth={1.75} />
                  <span>verdict_specimen.sh</span>
                </div>
                <span className="text-[11px] text-[#4B6B55]">
                  {activeClaim.perms} · illustrative
                </span>
              </div>

              <div className="p-5 space-y-5">
                {/* Claim Selector Tabs */}
                <div className="grid grid-cols-3 gap-1.5 bg-[#040805] p-1 rounded-lg border border-[#163320]">
                  {SAMPLE_CLAIMS.map((claim) => {
                    const isActive = claim.id === activeClaim.id;
                    return (
                      <button
                        key={claim.id}
                        type="button"
                        onClick={() => setSelectedId(claim.id)}
                        className={`px-2 py-1.5 rounded text-[11px] font-bold transition-all truncate ${
                          isActive
                            ? 'bg-[#22FF77] text-[#040805]'
                            : 'text-[#7A9984] hover:text-[#E6F4EA]'
                        }`}
                      >
                        {claim.label}
                      </button>
                    );
                  })}
                </div>

                {/* Active Claim Details */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate text-[#7A9984]">{activeClaim.source}</span>
                    <span className="shrink-0 font-bold text-[#22FF77]">
                      {activeClaim.cid}
                    </span>
                  </div>
                  <h2 className="text-sm sm:text-base font-bold leading-snug text-[#E6F4EA]">
                    {activeClaim.title}
                  </h2>
                </div>

                {/* 4px Horizontal Phosphor-Green Skill/Consensus Bars */}
                <div className="space-y-4 bg-[#040805] border border-[#163320] rounded-lg p-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-[#7A9984]">
                        &gt; Human Evaluator Consensus (50%)
                      </span>
                      <span className="font-bold text-[#E6F4EA] tabular-nums">
                        {activeClaim.humanScore}%
                      </span>
                    </div>
                    <div className="h-[4px] w-full bg-[#112418] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#22FF77] transition-all duration-300"
                        style={{
                          width: `${activeClaim.humanScore}%`,
                          boxShadow: '0 0 10px rgba(34, 255, 119, 0.5)',
                        }}
                      />
                    </div>
                    <span className="block text-[11px] text-[#4B6B55] mt-1.5">
                      {'// '}
                      {activeClaim.humanVotes}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-[#7A9984]">
                        &gt; Transformer NLP Confidence (50%)
                      </span>
                      <span className="font-bold text-[#22FF77] tabular-nums">
                        {activeClaim.nlpScore}%
                      </span>
                    </div>
                    <div className="h-[4px] w-full bg-[#112418] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#22FF77] transition-all duration-300"
                        style={{
                          width: `${activeClaim.nlpScore}%`,
                          boxShadow: '0 0 10px rgba(34, 255, 119, 0.5)',
                        }}
                      />
                    </div>
                    <span className="block text-[11px] text-[#4B6B55] mt-1.5">
                      {'// XAI: '}
                      {activeClaim.nlpSignal}
                    </span>
                  </div>
                </div>

                {/* Final Combined Verdict */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <div>
                    <span className="block text-[11px] text-[#4B6B55]">
                      HYBRID_SCORE
                    </span>
                    <span className="text-xl font-extrabold text-[#E6F4EA] tabular-nums">
                      {combinedScore}%
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] font-bold ${verdictBadgeClass}`}
                  >
                    {activeClaim.verdictTone === 'verified' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                    ) : activeClaim.verdictTone === 'misinfo' ? (
                      <AlertTriangle className="w-3.5 h-3.5" strokeWidth={2} />
                    ) : (
                      <Scale className="w-3.5 h-3.5" strokeWidth={2} />
                    )}
                    <span>{activeClaim.verdict}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual-Consensus Architecture Section */}
      <section
        id="architecture"
        className="border-t border-[#163320] bg-[#070D09] py-14 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="space-y-3">
            <div className="text-xs font-bold">
              <span className="text-[#22FF77]">factverify@l1</span>
              <span className="text-[#E6F4EA]"> $ whoami --consensus</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-[#E6F4EA]">
              Dual-Consensus Architecture
            </h2>
            <p className="text-sm text-[#7A9984] max-w-[68ch] leading-relaxed">
              Neither unverified crowd voting nor opaque classifiers can anchor public
              trust alone. FactVerify binds cryptographic human accountability with
              deterministic local AI analysis.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Layer 1 */}
            <div className="crt-panel rounded-xl p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#22FF77]">
                  <Blocks className="w-4 h-4" strokeWidth={1.75} />
                  <span>contracts/newsDetection.sol/</span>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="text-[#F59E0B] font-bold">★ 50%</span>
                  <span className="text-[#4B6B55]">-rw-r--r--</span>
                </div>
              </div>

              <h3 className="text-lg font-bold text-[#E6F4EA]">
                Ethereum Smart Contract Consensus
              </h3>

              <p className="text-xs sm:text-sm text-[#7A9984] leading-relaxed">
                Governs round lifecycle, evaluator accreditation, and tamper-proof
                per-article vote tallying through MetaMask EIP-1193 signatures on{' '}
                <span className="text-[#22FF77]">Ganache RPC (7545)</span>.
              </p>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#163320]">
                {['Solidity 0.5.16', 'Chain 5777', 'MetaMask Auth'].map((pill) => (
                  <span
                    key={pill}
                    className="px-2.5 py-1 rounded text-[11px] text-[#7A9984]"
                    style={{ border: '1px solid #1A3D26', background: '#0B1910' }}
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            {/* Layer 2 */}
            <div className="crt-panel rounded-xl p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#22FF77]">
                  <Cpu className="w-4 h-4" strokeWidth={1.75} />
                  <span>backend/fastapi_server.py/</span>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="text-[#F59E0B] font-bold">★ 50%</span>
                  <span className="text-[#4B6B55]">-rwxr-xr-x</span>
                </div>
              </div>

              <h3 className="text-lg font-bold text-[#E6F4EA]">
                Offline Transformer NLP &amp; XAI Engine
              </h3>

              <p className="text-xs sm:text-sm text-[#7A9984] leading-relaxed">
                Scores headline-body consistency, extracts explainable linguistic risk
                signals, and executes continuous incremental learning from verified round
                outcomes on <span className="text-[#22FF77]">127.0.0.1:5000</span>.
              </p>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#163320]">
                {['FastAPI', 'Transformer NLP', 'XAI Heuristics'].map((pill) => (
                  <span
                    key={pill}
                    className="px-2.5 py-1 rounded text-[11px] text-[#7A9984]"
                    style={{ border: '1px solid #1A3D26', background: '#0B1910' }}
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Protocol Weight & Proficiency Bars */}
          <div className="crt-panel rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#163320] text-xs">
              <span className="font-bold text-[#22FF77]">
                $ cat consensus_weights.txt | sort -r
              </span>
              <code className="text-[11px]">
                Verdict = 0.50 * (Authentic / Total) + 0.50 * NLP_Confidence
              </code>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {PROTOCOL_METRICS.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#7A9984]">&gt; {item.label}</span>
                    <span className="font-bold text-[#22FF77] tabular-nums">
                      {item.pct}%
                    </span>
                  </div>
                  <div className="h-[4px] w-full bg-[#112418] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#22FF77]"
                      style={{
                        width: `${item.pct}%`,
                        boxShadow: '0 0 8px rgba(34, 255, 119, 0.45)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* End-to-End Pipeline Section */}
      <section id="workflow" className="border-t border-[#163320] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="space-y-3">
            <div className="text-xs font-bold">
              <span className="text-[#22FF77]">factverify@l1</span>
              <span className="text-[#E6F4EA]"> $ cat pipeline.sh</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-[#E6F4EA]">
              From Raw Claim to Immutable Proof
            </h2>
            <p className="text-sm text-[#7A9984] max-w-[65ch] leading-relaxed">
              Every verification round executes a deterministic four-stage pipeline built
              for auditability, source integrity, and evaluator privacy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PIPELINE_STAGES.map((stage) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.title}
                  className="crt-panel rounded-xl p-5 flex flex-col justify-between space-y-5 hover:border-[#22FF77]/50 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#22FF77] font-bold truncate">
                        {stage.repo}
                      </span>
                      <span className="text-[#F59E0B] font-bold shrink-0">
                        {stage.stars}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#22FF77] shrink-0" strokeWidth={1.75} />
                      <h3 className="text-sm font-bold text-[#E6F4EA]">{stage.title}</h3>
                    </div>
                    <p className="text-xs text-[#7A9984] leading-relaxed">{stage.summary}</p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#163320]">
                    <div className="flex flex-wrap gap-1.5">
                      {stage.pills.map((pill) => (
                        <span
                          key={pill}
                          className="px-2 py-0.5 rounded text-[10px] text-[#7A9984]"
                          style={{ border: '1px solid #1A3D26', background: '#0B1910' }}
                        >
                          {pill}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#4B6B55]">{stage.perms}</span>
                      <Link
                        to="/Login"
                        className="text-[#22FF77] hover:underline font-medium"
                      >
                        → execute
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ZK Privacy & Printable QR Certificate Showcase */}
      <section
        id="certificates"
        className="border-t border-[#163320] bg-[#070D09] py-14 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs font-bold">
              <span className="text-[#22FF77]">factverify@l1</span>
              <span className="text-[#E6F4EA]"> $ ./zk-shield --verify-qr</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-[#E6F4EA]">
              Zero-Knowledge Privacy Meets Printable Audit Certificates
            </h2>

            <p className="text-sm text-[#7A9984] leading-relaxed">
              Contentious fact-checks require both evaluator protection and public
              verifiability. FactVerify isolates identity shielding during voting from
              cryptographic proof after settlement.
            </p>

            <ul className="space-y-3 text-xs sm:text-sm text-[#E6F4EA]">
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-[#22FF77] shrink-0" />
                <span className="text-[#7A9984]">
                  <strong className="text-[#22FF77]">ZK-Nullifier Mode:</strong> Shield
                  wallet-level correlation while proving unique accreditation on-chain.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <QrCode className="w-4 h-4 mt-0.5 text-[#22FF77] shrink-0" />
                <span className="text-[#7A9984]">
                  <strong className="text-[#22FF77]">A4 Printable Certificates:</strong>{' '}
                  Finalized claims export a single-page cryptographic report with QR
                  verification.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Layers className="w-4 h-4 mt-0.5 text-[#22FF77] shrink-0" />
                <span className="text-[#7A9984]">
                  <strong className="text-[#22FF77]">IPFS Evidence Pinning:</strong> Full
                  article payloads remain hash-addressed for independent post-round audits.
                </span>
              </li>
            </ul>
          </div>

          {/* Certificate Terminal Specimen */}
          <div className="lg:col-span-6">
            <div className="crt-panel rounded-xl p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-[#163320] pb-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo.png"
                    alt="FactVerify Seal"
                    className="h-7 w-7 object-contain crt-logo"
                  />
                  <div>
                    <span className="block text-xs font-bold text-[#E6F4EA]">
                      FACTVERIFY_CERT_A4.PDF
                    </span>
                    <span className="block text-[10px] text-[#4B6B55]">
                      SETTLEMENT LEDGER · GANACHE L1 (5777)
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded bg-[#22FF77]/10 text-[#22FF77] text-[10px] font-bold border border-[#22FF77]/40">
                  VERIFIED
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="sm:col-span-2 space-y-3 text-xs">
                  <div>
                    <span className="block text-[10px] text-[#4B6B55]">CLAIM_HASH</span>
                    <span className="font-bold text-[#E6F4EA]">
                      0x9f4a7c2e...81d30b42
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#4B6B55]">
                      IPFS_EVIDENCE_CID
                    </span>
                    <span className="font-bold text-[#22FF77]">
                      QmX7b94kP2mN8v...4e8F2a
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="block text-[10px] text-[#4B6B55]">L1_HUMAN</span>
                      <span className="font-bold text-[#E6F4EA]">92%</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[#4B6B55]">NLP_MODEL</span>
                      <span className="font-bold text-[#22FF77]">88%</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center bg-[#040805] border border-[#163320] rounded-lg p-4">
                  <QrCode className="w-16 h-16 text-[#22FF77]" strokeWidth={1.25} />
                  <span className="text-[10px] text-[#7A9984] mt-2">
                    Scan On-Chain Proof
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Segregated Portals Section */}
      <section id="portals" className="border-t border-[#163320] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="space-y-2">
            <div className="text-xs font-bold">
              <span className="text-[#22FF77]">factverify@l1</span>
              <span className="text-[#E6F4EA]"> $ ./portals --auth</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-[#E6F4EA]">
              Role-Segregated Portals
            </h2>
            <p className="text-sm text-[#7A9984]">
              Access the network according to your cryptographic role—round governance or
              accredited claim evaluation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="crt-panel rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-bold text-[#22FF77]">
                    <Lock className="w-4 h-4" strokeWidth={1.75} />
                    <span>portal/admin-console/</span>
                  </span>
                  <span className="text-[#4B6B55]">rwx------</span>
                </div>
                <h3 className="text-base font-bold text-[#E6F4EA]">
                  Administrator Console
                </h3>
                <p className="text-xs sm:text-sm text-[#7A9984] leading-relaxed">
                  Initialize verification rounds, ingest multi-source claims with URL/file
                  parsing, accredit registered evaluators, and finalize dual-consensus
                  outcomes.
                </p>
              </div>
              <Link
                to="/Login"
                className="inline-flex items-center justify-between px-4 py-2.5 rounded-md crt-btn-primary text-xs transition-all"
              >
                <span>→ Open Admin Gateway</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="crt-panel rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-bold text-[#22FF77]">
                    <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                    <span>portal/evaluator-node/</span>
                  </span>
                  <span className="text-[#4B6B55]">rw-r--r--</span>
                </div>
                <h3 className="text-base font-bold text-[#E6F4EA]">
                  Evaluator Workspace
                </h3>
                <p className="text-xs sm:text-sm text-[#7A9984] leading-relaxed">
                  Register press or domain credentials on-chain, inspect anchored IPFS
                  claims alongside AI heuristics, cast ZK-shielded votes, and export QR
                  certificates.
                </p>
              </div>
              <Link
                to="/Login"
                className="inline-flex items-center justify-between px-4 py-2.5 rounded-md crt-btn-secondary text-xs font-bold transition-all"
              >
                <span>→ Open Evaluator Gateway</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Terminal Footer */}
      <footer className="border-t border-[#163320] bg-[#070D09] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#7A9984]">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="FactVerify"
              className="h-6 w-6 object-contain crt-logo"
            />
            <span className="font-bold text-[#22FF77]">factverify@l1</span>
            <span className="text-[#4B6B55]">
              {'// Decentralized Misinformation Detection & Verification'}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#architecture" className="hover:text-[#22FF77] transition-colors">
              ~/architecture
            </a>
            <a href="#workflow" className="hover:text-[#22FF77] transition-colors">
              ~/pipeline
            </a>
            <Link to="/Login" className="font-bold text-[#22FF77] hover:underline">
              → launch_app
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
