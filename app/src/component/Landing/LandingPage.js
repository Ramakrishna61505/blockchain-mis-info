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
    label: 'Energy Policy Brief',
    title: 'Grid Storage Deployment Exceeds 42 GW Across Regional Interconnects',
    source: 'reuters-energy-archive.pdf',
    cid: 'QmX7b9...4e8F2a',
    humanScore: 92,
    humanVotes: '23 Authentic · 2 Misinfo',
    nlpScore: 88,
    nlpSignal: 'Consistent primary citations; neutral hedging',
    verdict: 'VERIFIED AUTHENTIC',
    verdictTone: 'verified',
  },
  {
    id: 'clm-02',
    label: 'Viral Market Rumor',
    title: 'Central Clearinghouse Suspends All Cross-Border Settlement Rails',
    source: 'https://anon-wire.example/flash-99',
    cid: 'QmR3k1...9aC71d',
    humanScore: 14,
    humanVotes: '3 Authentic · 19 Misinfo',
    nlpScore: 18,
    nlpSignal: 'Urgency framing; zero corroborating filings',
    verdict: 'MISINFORMATION DETECTED',
    verdictTone: 'misinfo',
  },
  {
    id: 'clm-03',
    label: 'Clinical Preprint',
    title: 'Phase-II Trial Reports 31% Biomarker Reduction in Small Cohort',
    source: 'med-preprint-v2.docx',
    cid: 'QmP9d4...2bE50c',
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
    title: 'Multi-Source Ingestion',
    summary:
      'Submit raw claims, web URLs, or PDF, DOCX, and TXT documents. Content is parsed and anchored to deterministic IPFS identifiers.',
    meta: 'IPFS + SHA-256',
  },
  {
    icon: Cpu,
    title: 'Offline Transformer NLP',
    summary:
      'Local FastAPI inference evaluates linguistic credibility, framing bias, and explainable risk heuristics without external API leakage.',
    meta: 'Port 5000 · XAI',
  },
  {
    icon: EyeOff,
    title: 'ZK-Shielded Consensus',
    summary:
      'Accredited journalists and domain evaluators cast on-chain votes via MetaMask with optional zero-knowledge nullifiers.',
    meta: 'Ganache L1 · 5777',
  },
  {
    icon: QrCode,
    title: 'Final Settlement & QR Proof',
    summary:
      'The smart contract settles the 50/50 hybrid verdict and generates a printable A4 cryptographic certificate with QR verification.',
    meta: 'Immutable Ledger',
  },
];

export default function LandingPage() {
  const [selectedId, setSelectedId] = useState(SAMPLE_CLAIMS[0].id);
  const activeClaim = SAMPLE_CLAIMS.find((c) => c.id === selectedId) || SAMPLE_CLAIMS[0];
  const combinedScore = Math.round((activeClaim.humanScore + activeClaim.nlpScore) / 2);

  const verdictBadgeClass =
    activeClaim.verdictTone === 'verified'
      ? 'bg-[#D8F3DC] text-[#1B4332] border-[#1B4332]/20'
      : activeClaim.verdictTone === 'misinfo'
      ? 'bg-[#FEE2E2] text-[#991B1B] border-[#991B1B]/20'
      : 'bg-[#FEF3C7] text-[#92400E] border-[#92400E]/20';

  return (
    <div className="min-h-screen bg-[#DDD7CC] text-[#12131A] font-mono selection:bg-[#12131A] selection:text-[#EAE4D9]">
      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#DDD7CC]/95 backdrop-blur-sm border-b border-[#C2B9AA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/logo.png"
              alt="FactVerify Logo"
              className="h-9 w-9 object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-[#12131A]">
                FactVerify
              </span>
              <span className="block text-[10px] tracking-wider uppercase text-[#5C5952]">
                Consensus Protocol
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[#5C5952]">
            <a href="#architecture" className="hover:text-[#12131A] transition-colors">
              Architecture
            </a>
            <a href="#workflow" className="hover:text-[#12131A] transition-colors">
              Workflow
            </a>
            <a href="#certificates" className="hover:text-[#12131A] transition-colors">
              ZK &amp; Certificates
            </a>
            <a href="#portals" className="hover:text-[#12131A] transition-colors">
              Portals
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/Login"
              className="hidden sm:inline-flex items-center px-3.5 py-2 text-xs font-semibold text-[#12131A] border border-[#C2B9AA] rounded-lg bg-[#EAE4D9] hover:bg-[#D1C9BC] transition-colors"
            >
              Portal Login
            </Link>
            <Link
              to="/Login"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#12131A] hover:bg-[#232533] rounded-lg transition-colors"
            >
              <span>Launch App</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </header>

      {/* First Viewport: Editorial Thesis + Interactive Dual-Consensus Specimen */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Thesis Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D8F3DC] text-[#1B4332] border border-[#1B4332]/20 text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#1B4332]" />
              <span>Ethereum L1 (5777) · Offline FastAPI NLP (5000)</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.12] text-[#12131A]">
              Verify Claims On-Chain. Cross-Check With Transformer AI.
            </h1>

            <p className="text-sm sm:text-base text-[#5C5952] leading-relaxed max-w-[62ch]">
              FactVerify pairs decentralized human evaluator consensus on Ethereum smart
              contracts with explainable offline NLP synthesis—anchoring every verdict to
              IPFS evidence and printable QR cryptographic certificates.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/Login"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-white bg-[#12131A] hover:bg-[#232533] rounded-xl transition-colors"
              >
                <span>Enter Verification Gateway</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
              <a
                href="#architecture"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#12131A] bg-[#EAE4D9] hover:bg-[#D1C9BC] border border-[#C2B9AA] rounded-xl transition-colors"
              >
                <span>Inspect 50/50 Formula</span>
              </a>
            </div>

            {/* Grounded Protocol Strip */}
            <div className="pt-4 border-t border-[#C2B9AA] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="block text-[#5C5952]">Consensus Model</span>
                <span className="font-semibold text-[#12131A]">50% L1 + 50% NLP</span>
              </div>
              <div>
                <span className="block text-[#5C5952]">Privacy Layer</span>
                <span className="font-semibold text-[#12131A]">ZK-Nullifier Shield</span>
              </div>
              <div>
                <span className="block text-[#5C5952]">Audit Output</span>
                <span className="font-semibold text-[#12131A]">IPFS CID + QR Proof</span>
              </div>
            </div>
          </div>

          {/* Right Live Consensus Specimen */}
          <div className="lg:col-span-5">
            <div className="bg-[#EAE4D9] border border-[#C2B9AA] rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-[#C2B9AA] pb-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#12131A]">
                  <Terminal className="w-4 h-4" strokeWidth={1.5} />
                  <span>Interactive Verdict Specimen</span>
                </div>
                <span className="text-[11px] text-[#5C5952]">Illustrative Data</span>
              </div>

              {/* Claim Selector Tabs */}
              <div className="grid grid-cols-3 gap-1.5 bg-[#D1C9BC] p-1 rounded-xl border border-[#C2B9AA]">
                {SAMPLE_CLAIMS.map((claim) => {
                  const isActive = claim.id === activeClaim.id;
                  return (
                    <button
                      key={claim.id}
                      type="button"
                      onClick={() => setSelectedId(claim.id)}
                      className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold transition-colors truncate ${
                        isActive
                          ? 'bg-[#12131A] text-white'
                          : 'text-[#5C5952] hover:text-[#12131A]'
                      }`}
                    >
                      {claim.label}
                    </button>
                  );
                })}
              </div>

              {/* Active Claim Details */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#5C5952]">
                  <span className="truncate">{activeClaim.source}</span>
                  <span className="shrink-0 font-semibold text-[#12131A]">
                    {activeClaim.cid}
                  </span>
                </div>
                <h2 className="text-sm sm:text-base font-bold leading-snug text-[#12131A]">
                  {activeClaim.title}
                </h2>
              </div>

              {/* 50 / 50 Dual Breakdown */}
              <div className="space-y-3 bg-[#DDD7CC] border border-[#C2B9AA] rounded-xl p-4">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[#5C5952] font-medium">
                      Human Evaluator Consensus (50%)
                    </span>
                    <span className="font-bold text-[#12131A] tabular-nums">
                      {activeClaim.humanScore}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#C2B9AA] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#12131A] transition-all duration-300"
                      style={{ width: `${activeClaim.humanScore}%` }}
                    />
                  </div>
                  <span className="block text-[11px] text-[#5C5952] mt-1">
                    {activeClaim.humanVotes}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[#5C5952] font-medium">
                      Transformer NLP Confidence (50%)
                    </span>
                    <span className="font-bold text-[#12131A] tabular-nums">
                      {activeClaim.nlpScore}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#C2B9AA] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1B4332] transition-all duration-300"
                      style={{ width: `${activeClaim.nlpScore}%` }}
                    />
                  </div>
                  <span className="block text-[11px] text-[#5C5952] mt-1">
                    XAI: {activeClaim.nlpSignal}
                  </span>
                </div>
              </div>

              {/* Final Combined Verdict */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <div>
                  <span className="block text-[11px] text-[#5C5952]">
                    Hybrid Settlement Score
                  </span>
                  <span className="text-xl font-bold text-[#12131A] tabular-nums">
                    {combinedScore}%
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-bold ${verdictBadgeClass}`}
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
      </section>

      {/* Dual-Consensus Architecture Section */}
      <section
        id="architecture"
        className="border-t border-[#C2B9AA] bg-[#D1C9BC] py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#12131A]">
              Dual-Consensus Architecture
            </h2>
            <p className="text-sm text-[#5C5952] leading-relaxed">
              Neither unverified crowd voting nor opaque black-box classifiers can anchor
              public trust alone. FactVerify binds cryptographic human accountability with
              deterministic local AI analysis.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Layer 1: Smart Contract */}
            <div className="bg-[#EAE4D9] border border-[#C2B9AA] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[#12131A]">
                  <Blocks className="w-5 h-5" strokeWidth={1.5} />
                  <span>Ethereum Smart Contract Consensus</span>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#D1C9BC] border border-[#C2B9AA] text-[11px] font-semibold text-[#12131A]">
                  50% Weight
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#5C5952] leading-relaxed">
                Deployed via <code className="text-[#12131A] font-semibold">newsDetection.sol</code>,
                the on-chain state machine governs round lifecycle, evaluator accreditation,
                and tamper-proof vote tallying through MetaMask signatures.
              </p>

              <dl className="grid grid-cols-2 gap-4 pt-3 border-t border-[#C2B9AA] text-xs">
                <div>
                  <dt className="text-[#5C5952]">Execution Network</dt>
                  <dd className="font-semibold text-[#12131A] mt-0.5">Ganache RPC (5777)</dd>
                </div>
                <div>
                  <dt className="text-[#5C5952]">Identity Guard</dt>
                  <dd className="font-semibold text-[#12131A] mt-0.5">Admin-Verified Wallets</dd>
                </div>
              </dl>
            </div>

            {/* Layer 2: Offline FastAPI NLP */}
            <div className="bg-[#EAE4D9] border border-[#C2B9AA] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[#12131A]">
                  <Cpu className="w-5 h-5" strokeWidth={1.5} />
                  <span>Offline Transformer NLP &amp; XAI Engine</span>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#D8F3DC] border border-[#1B4332]/20 text-[11px] font-semibold text-[#1B4332]">
                  50% Weight
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#5C5952] leading-relaxed">
                Powered by <code className="text-[#12131A] font-semibold">fastapi_server.py</code>,
                an offline transformer pipeline scores headline-body consistency, extracts
                explainable XAI heuristics, and continuously adapts from verified round
                outcomes.
              </p>

              <dl className="grid grid-cols-2 gap-4 pt-3 border-t border-[#C2B9AA] text-xs">
                <div>
                  <dt className="text-[#5C5952]">Inference Endpoint</dt>
                  <dd className="font-semibold text-[#12131A] mt-0.5">127.0.0.1:5000</dd>
                </div>
                <div>
                  <dt className="text-[#5C5952]">Feedback Loop</dt>
                  <dd className="font-semibold text-[#12131A] mt-0.5">Continuous Retraining</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Formula Banner */}
          <div className="bg-[#EAE4D9] border border-[#C2B9AA] rounded-xl px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-[#12131A]">
              Settlement Equation:
            </span>
            <code className="text-[#12131A] bg-[#DDD7CC] px-3 py-1.5 rounded-lg border border-[#C2B9AA]">
              Verdict = 0.50 × (AuthenticVotes / TotalVotes) + 0.50 × TransformerConfidence
            </code>
          </div>
        </div>
      </section>

      {/* End-to-End Pipeline Section */}
      <section id="workflow" className="border-t border-[#C2B9AA] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#12131A]">
              From Raw Claim to Immutable Proof
            </h2>
            <p className="text-sm text-[#5C5952] leading-relaxed">
              Every verification round follows a deterministic four-stage pipeline designed
              for auditability, source integrity, and evaluator privacy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PIPELINE_STAGES.map((stage) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.title}
                  className="bg-[#EAE4D9] border border-[#C2B9AA] rounded-2xl p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-[#D1C9BC] border border-[#C2B9AA] flex items-center justify-center text-[#12131A]">
                      <Icon className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-sm font-bold text-[#12131A]">{stage.title}</h3>
                    <p className="text-xs text-[#5C5952] leading-relaxed">{stage.summary}</p>
                  </div>
                  <div className="pt-3 border-t border-[#C2B9AA] text-[11px] font-semibold text-[#12131A]">
                    {stage.meta}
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
        className="border-t border-[#C2B9AA] bg-[#D1C9BC] py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#12131A]">
              Zero-Knowledge Privacy Meets Printable Audit Certificates
            </h2>
            <p className="text-sm text-[#5C5952] leading-relaxed">
              Contentious fact-checks require both evaluator protection and public
              verifiability. FactVerify separates identity shielding during voting from
              cryptographic proof after settlement.
            </p>

            <ul className="space-y-3 text-xs sm:text-sm text-[#12131A]">
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-[#1B4332] shrink-0" strokeWidth={1.75} />
                <span>
                  <strong>ZK-Nullifier Mode:</strong> Evaluators can shield wallet-level
                  correlation while still proving unique accreditation on-chain.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <QrCode className="w-4 h-4 mt-0.5 text-[#1B4332] shrink-0" strokeWidth={1.75} />
                <span>
                  <strong>A4 Printable Certificates:</strong> Finalized claims export a
                  single-page cryptographic authenticity report with embedded QR verification.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Layers className="w-4 h-4 mt-0.5 text-[#1B4332] shrink-0" strokeWidth={1.75} />
                <span>
                  <strong>IPFS Evidence Pinning:</strong> Full article bodies and uploaded
                  documents remain hash-addressed for independent post-round audits.
                </span>
              </li>
            </ul>
          </div>

          {/* Certificate Specimen */}
          <div className="lg:col-span-6">
            <div className="bg-[#EAE4D9] border border-[#C2B9AA] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#C2B9AA] pb-4">
                <div className="flex items-center gap-2.5">
                  <img src="/logo.png" alt="FactVerify Seal" className="h-7 w-7 object-contain" />
                  <div>
                    <span className="block text-xs font-bold text-[#12131A]">
                      FACTVERIFY AUTHENTICITY CERTIFICATE
                    </span>
                    <span className="block text-[10px] text-[#5C5952]">
                      SETTLEMENT LEDGER · GANACHE L1 (5777)
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#D8F3DC] text-[#1B4332] text-[10px] font-bold border border-[#1B4332]/20">
                  VERIFIED
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="sm:col-span-2 space-y-2.5 text-xs">
                  <div>
                    <span className="block text-[10px] text-[#5C5952]">CLAIM HASH</span>
                    <span className="font-semibold text-[#12131A]">
                      0x9f4a7c2e...81d30b42
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#5C5952]">IPFS EVIDENCE CID</span>
                    <span className="font-semibold text-[#12131A]">
                      QmX7b94kP2mN8v...4e8F2a
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="block text-[10px] text-[#5C5952]">L1 HUMAN</span>
                      <span className="font-bold text-[#12131A]">92%</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[#5C5952]">NLP MODEL</span>
                      <span className="font-bold text-[#1B4332]">88%</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center bg-[#DDD7CC] border border-[#C2B9AA] rounded-xl p-4">
                  <QrCode className="w-16 h-16 text-[#12131A]" strokeWidth={1.25} />
                  <span className="text-[10px] text-[#5C5952] mt-2">
                    Scan On-Chain Proof
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Segregated Portals Section */}
      <section id="portals" className="border-t border-[#C2B9AA] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#12131A]">
              Role-Segregated Portals
            </h2>
            <p className="text-sm text-[#5C5952]">
              Access the network according to your cryptographic role—round governance or
              accredited claim evaluation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#EAE4D9] border border-[#C2B9AA] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[#12131A]">
                  <Lock className="w-4 h-4" strokeWidth={1.75} />
                  <span>Administrator Console</span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C5952] leading-relaxed">
                  Initialize verification rounds, ingest multi-source claims with URL/file
                  parsing, accredit registered evaluators, and finalize dual-consensus
                  outcomes.
                </p>
              </div>
              <Link
                to="/Login"
                className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#12131A] text-white text-xs font-semibold hover:bg-[#232533] transition-colors"
              >
                <span>Open Admin Gateway</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-[#EAE4D9] border border-[#C2B9AA] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[#12131A]">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                  <span>Evaluator Workspace</span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C5952] leading-relaxed">
                  Register press or domain credentials on-chain, inspect anchored IPFS
                  claims alongside AI heuristics, cast ZK-shielded votes, and export QR
                  certificates.
                </p>
              </div>
              <Link
                to="/Login"
                className="inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#D1C9BC] text-[#12131A] border border-[#C2B9AA] text-xs font-semibold hover:bg-[#C2B9AA] transition-colors"
              >
                <span>Open Evaluator Gateway</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#C2B9AA] bg-[#D1C9BC] py-8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C5952]">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="FactVerify" className="h-6 w-6 object-contain" />
            <span className="font-bold text-[#12131A]">FactVerify</span>
            <span>· Decentralized Misinformation Detection &amp; Verification</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#architecture" className="hover:text-[#12131A] transition-colors">
              Architecture
            </a>
            <a href="#workflow" className="hover:text-[#12131A] transition-colors">
              Workflow
            </a>
            <Link to="/Login" className="font-semibold text-[#12131A] hover:underline">
              Launch App
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
