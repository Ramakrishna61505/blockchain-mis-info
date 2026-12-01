import React, { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Cpu,
  Blocks,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Lock,
  Layers,
} from 'lucide-react';

const SAMPLE_CLAIMS = [
  {
    id: 'clm-01',
    label: 'energy_brief.pdf',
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
    label: 'market_rumor.url',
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
    label: 'preprint_v2.docx',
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
    eyebrow: '01 / INGESTION',
    title: 'Multi-Source Claim Parsing',
    summary:
      'Extract raw claims, web URLs, or PDF/DOCX/TXT files and anchor payloads to deterministic IPFS CIDs.',
    connector: 'INGEST',
    active: false,
  },
  {
    eyebrow: '02 / INFERENCE',
    title: 'Offline Transformer NLP',
    summary:
      'Local FastAPI inference computes credibility confidence and XAI linguistic risk heuristics on port 5000.',
    connector: 'INFER',
    active: false,
  },
  {
    eyebrow: '03 / CONSENSUS',
    title: 'ZK-Shielded L1 Voting',
    summary:
      'Accredited evaluators cast per-article votes via MetaMask with optional zero-knowledge nullifiers.',
    connector: 'SETTLE',
    active: false,
  },
  {
    eyebrow: '04 / SETTLEMENT',
    title: '50/50 Verdict & Audit PDF',
    summary:
      'Smart contract finalizes the hybrid verdict and mints a printable A4 audit report with QR proof.',
    connector: null,
    active: true,
  },
];

const PROTOCOL_SPECS = [
  {
    label: 'HYBRID FORMULA',
    title: '0.50 × L1 + 0.50 × NLP',
    desc: 'Balances decentralized human accountability with deterministic transformer scoring.',
  },
  {
    label: 'PRIVACY LAYER',
    title: 'ZK-Nullifier Mode',
    desc: 'Prevents wallet correlation during contentious rounds while enforcing single-vote uniqueness.',
  },
  {
    label: 'EVIDENCE INTEGRITY',
    title: 'IPFS + SHA-256 Audit',
    desc: 'Every claim body and uploaded artifact is hash-addressed and notarized on Ganache L1 (5777).',
  },
];

export default function LandingPage() {
  const [selectedId, setSelectedId] = useState(SAMPLE_CLAIMS[0].id);
  const activeClaim = SAMPLE_CLAIMS.find((c) => c.id === selectedId) || SAMPLE_CLAIMS[0];
  const combinedScore = Math.round((activeClaim.humanScore + activeClaim.nlpScore) / 2);

  const verdictBadgeClass =
    activeClaim.verdictTone === 'verified'
      ? 'bg-[#B5C200] text-[#111111]'
      : activeClaim.verdictTone === 'misinfo'
        ? 'bg-[#EF4444]/15 text-[#FCA5A5] border border-[#EF4444]/40'
        : 'bg-[#7E8700]/25 text-[#F2F2F2] border border-[#7E8700]';

  return (
    <div className="min-h-screen bg-[#111111] text-[#F2F2F2] font-mono selection:bg-[#B5C200] selection:text-[#111111]">
      {/* Sticky Obsidian Header */}
      <header className="sticky top-0 z-40 bg-[#111111]/90 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/logo.png"
              alt="FactVerify Logo"
              className="h-8 w-8 object-contain obsidian-logo transition-transform duration-200 group-hover:scale-105"
            />
            <div className="leading-tight">
              <span className="block text-sm font-display font-medium tracking-[-0.02em] text-[#F2F2F2]">
                FactVerify
              </span>
              <span className="block text-[10px] tracking-[0.1em] uppercase text-[#6B6C66]">
                L1:5777 • NLP:5000
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[#9A9B94]">
            <a href="#pipeline" className="hover:text-[#F2F2F2] transition-colors">
              Pipeline
            </a>
            <a href="#architecture" className="hover:text-[#F2F2F2] transition-colors">
              Architecture
            </a>
            <a href="#audits" className="hover:text-[#F2F2F2] transition-colors">
              ZK &amp; Audits
            </a>
            <a href="#portals" className="hover:text-[#F2F2F2] transition-colors">
              Portals
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/Login"
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs obs-btn-secondary"
            >
              Portal Login
            </Link>
            <Link
              to="/Login"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs obs-btn-primary"
            >
              <span>Launch App</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with Diffused Olive-Chartreuse Ambient Glow */}
      <section className="obs-ambient-glow">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Thesis */}
            <div className="lg:col-span-6 space-y-6">
              <div className="obs-eyebrow-active">
                DUAL-CONSENSUS PROTOCOL • ETHEREUM L1 + OFFLINE NLP
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-normal tracking-[-0.03em] leading-[1.08] text-[#F2F2F2]">
                Verify Claims On-Chain. Cross-Check With{' '}
                <span className="text-[#B5C200]">Transformer AI</span>.
              </h1>

              <p className="text-sm sm:text-base text-[#9A9B94] leading-relaxed max-w-[58ch]">
                FactVerify synthesizes decentralized Ethereum evaluator consensus with
                explainable offline FastAPI NLP inference—anchoring every verdict to{' '}
                <span className="text-[#B5C200]">IPFS CIDs</span>,{' '}
                <span className="text-[#B5C200]">ZK-nullifier</span> privacy, and
                printable A4 audit reports.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/Login"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm obs-btn-primary"
                >
                  <span>Enter Verification Gateway</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>
                <a
                  href="#pipeline"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm obs-btn-secondary"
                >
                  <span>Inspect Pipeline</span>
                </a>
              </div>
            </div>

            {/* Right Code / Token Window Specimen */}
            <div className="lg:col-span-6">
              <div className="obs-window overflow-hidden">
                {/* macOS Monochrome Dark Window Header */}
                <div className="px-4 py-3 border-b border-[#222222] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#333333]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#333333]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#333333]" />
                  </div>
                  <span className="text-[11px] text-[#6B6C66]">
                    verdict_specimen.json
                  </span>
                  <span className="text-[10px] text-[#B5C200] font-semibold">
                    LIVE_SIM
                  </span>
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                  {/* Claim Switcher */}
                  <div className="grid grid-cols-3 gap-1.5 bg-[#111111] p-1 rounded-[10px] border border-[#222222]">
                    {SAMPLE_CLAIMS.map((claim) => {
                      const isActive = claim.id === activeClaim.id;
                      return (
                        <button
                          key={claim.id}
                          type="button"
                          onClick={() => setSelectedId(claim.id)}
                          className={`px-2.5 py-1.5 rounded-[7px] text-[11px] font-semibold transition-colors truncate ${isActive
                            ? 'bg-[#B5C200] text-[#111111]'
                            : 'text-[#9A9B94] hover:text-[#F2F2F2]'
                            }`}
                        >
                          {claim.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Claim Metadata */}
                  <div className="space-y-2 border-b border-[#222222] pb-4">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate text-[#6B6C66]">{activeClaim.source}</span>
                      <span className="shrink-0 text-[#B5C200] font-semibold">
                        {activeClaim.cid}
                      </span>
                    </div>
                    <h2 className="font-display text-base sm:text-lg font-medium text-[#F2F2F2] leading-snug">
                      {activeClaim.title}
                    </h2>
                  </div>

                  {/* Dual Consensus Metrics */}
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-[#9A9B94]">
                          Human Evaluator Consensus (50%)
                        </span>
                        <span className="font-bold text-[#F2F2F2] tabular-nums">
                          {activeClaim.humanScore}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#1C1D18] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#F2F2F2] transition-all duration-300"
                          style={{ width: `${activeClaim.humanScore}%` }}
                        />
                      </div>
                      <span className="block text-[11px] text-[#6B6C66] mt-1">
                        {activeClaim.humanVotes}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-[#9A9B94]">
                          Transformer NLP Confidence (50%)
                        </span>
                        <span className="font-bold text-[#B5C200] tabular-nums">
                          {activeClaim.nlpScore}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#1C1D18] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#B5C200] transition-all duration-300"
                          style={{ width: `${activeClaim.nlpScore}%` }}
                        />
                      </div>
                      <span className="block text-[11px] text-[#6B6C66] mt-1">
                        XAI: {activeClaim.nlpSignal}
                      </span>
                    </div>
                  </div>

                  {/* Final Settlement Row */}
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#222222]">
                    <div>
                      <span className="obs-eyebrow block">HYBRID INDEX</span>
                      <span className="font-display text-2xl font-medium text-[#B5C200] tabular-nums">
                        {combinedScore}%
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[11px] font-bold ${verdictBadgeClass}`}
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

          {/* Top-Bordered Feature Columns (2px solid #B5C200) */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
            {PROTOCOL_SPECS.map((spec) => (
              <div key={spec.label} className="obs-top-rule space-y-2">
                <div className="obs-eyebrow-active">{spec.label}</div>
                <div className="font-display text-lg font-medium text-[#F2F2F2]">
                  {spec.title}
                </div>
                <p className="text-xs text-[#9A9B94] leading-relaxed">{spec.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architectural Pipeline Section with Flow Connectors */}
      <section
        id="pipeline"
        className="border-t border-white/[0.08] py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <div className="obs-eyebrow-active">SYSTEM WORKFLOW</div>
            <h2 className="font-display text-2xl sm:text-4xl font-normal tracking-[-0.03em] text-[#F2F2F2]">
              From Raw Claim to Immutable{' '}
              <span className="text-[#B5C200]">Settlement</span>
            </h2>
            <p className="text-sm text-[#9A9B94] leading-relaxed">
              Every verification round executes a four-stage pipeline engineered for
              source integrity, zero-knowledge privacy, and cryptographic auditability.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-stretch gap-3">
            {PIPELINE_STAGES.map((stage) => (
              <Fragment key={stage.eyebrow}>
                <div
                  className={`flex-1 p-5 sm:p-6 flex flex-col justify-between space-y-4 ${stage.active ? 'obs-accent-card' : 'obs-card'
                    }`}
                >
                  <div className="space-y-3">
                    <div
                      className={
                        stage.active
                          ? 'text-[10px] font-bold tracking-[0.1em] uppercase text-[#111111]/75'
                          : 'obs-eyebrow-active'
                      }
                    >
                      {stage.eyebrow}
                    </div>
                    <h3
                      className={`font-display text-lg font-medium ${stage.active ? '!text-[#111111]' : 'text-[#F2F2F2]'
                        }`}
                    >
                      {stage.title}
                    </h3>
                    <p
                      className={`text-xs leading-relaxed ${stage.active ? 'text-[#111111]/85' : 'text-[#9A9B94]'
                        }`}
                    >
                      {stage.summary}
                    </p>
                  </div>
                </div>

                {stage.connector && (
                  <div className="flex lg:flex-col items-center justify-center py-1 lg:px-1 shrink-0">
                    <span className="text-[#B5C200] text-sm font-bold leading-none">
                      →
                    </span>
                    <span className="text-[9px] uppercase tracking-[0.12em] text-[#B5C200] font-semibold mt-1 ml-1.5 lg:ml-0">
                      {stage.connector}
                    </span>
                  </div>
                )}
              </Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Dual-Consensus Architecture Bento */}
      <section
        id="architecture"
        className="border-t border-white/[0.08] py-16 lg:py-20 obs-ambient-glow"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <div className="obs-eyebrow">ARCHITECTURE</div>
            <h2 className="font-display text-2xl sm:text-4xl font-normal tracking-[-0.03em] text-[#F2F2F2]">
              Two Independent Truth Engines
            </h2>
            <p className="text-sm text-[#9A9B94]">
              On-chain human governance paired with local transformer inference.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="obs-card p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs font-bold text-[#F2F2F2]">
                  <Blocks className="w-4 h-4 text-[#B5C200]" strokeWidth={1.75} />
                  <span>Ethereum Smart Contract Consensus</span>
                </div>
                <span className="obs-eyebrow-active">50% WEIGHT</span>
              </div>
              <p className="text-xs sm:text-sm text-[#9A9B94] leading-relaxed">
                Deployed via <code>newsDetection.sol</code> on Ganache RPC (7545),
                enforcing round state transitions, admin-verified evaluator accreditation,
                and single-vote-per-article guarantees.
              </p>
              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs text-[#6B6C66]">
                <span>Solidity 0.5.16 • Chain 5777</span>
                <span className="text-[#B5C200]">EIP-1193 MetaMask</span>
              </div>
            </div>

            <div className="obs-card p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs font-bold text-[#F2F2F2]">
                  <Cpu className="w-4 h-4 text-[#B5C200]" strokeWidth={1.75} />
                  <span>Offline FastAPI NLP &amp; XAI Engine</span>
                </div>
                <span className="obs-eyebrow-active">50% WEIGHT</span>
              </div>
              <p className="text-xs sm:text-sm text-[#9A9B94] leading-relaxed">
                Powered by <code>fastapi_server.py</code> on port 5000, computing
                credibility probabilities, explainable heuristics, and incremental
                retraining from finalized round outcomes.
              </p>
              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs text-[#6B6C66]">
                <span>127.0.0.1:5000 • Continuous Fit</span>
                <span className="text-[#B5C200]">Zero API Leakage</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ZK Privacy & Audit Report Section */}
      <section id="audits" className="border-t border-white/[0.08] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="obs-eyebrow-active">PRIVACY &amp; ATTESTATION</div>
            <h2 className="font-display text-2xl sm:text-4xl font-normal tracking-[-0.03em] text-[#F2F2F2]">
              Zero-Knowledge Privacy Meets{' '}
              <span className="text-[#B5C200]">Audit Reports</span>
            </h2>
            <p className="text-sm text-[#9A9B94] leading-relaxed">
              Shield evaluator identities during voting while generating clean,
              standardized A4 audit reports with scannable QR verification after
              settlement.
            </p>

            <ul className="space-y-3 text-xs sm:text-sm text-[#9A9B94]">
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-[#B5C200] shrink-0" />
                <span>
                  <strong className="text-[#F2F2F2]">ZK-Nullifier Shield:</strong>{' '}
                  Prevent wallet-level correlation while proving accreditation on-chain.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <QrCode className="w-4 h-4 mt-0.5 text-[#B5C200] shrink-0" />
                <span>
                  <strong className="text-[#F2F2F2]">Minimalist Audit PDF:</strong>{' '}
                  Single-page printable verification ledger with embedded QR payload.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Layers className="w-4 h-4 mt-0.5 text-[#B5C200] shrink-0" />
                <span>
                  <strong className="text-[#F2F2F2]">IPFS Content Addressing:</strong>{' '}
                  Deterministic CIDs anchor full article bodies for independent audits.
                </span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="obs-window p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-[#222222] pb-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo.png"
                    alt="FactVerify Seal"
                    className="h-7 w-7 object-contain obsidian-logo"
                  />
                  <div>
                    <span className="obs-eyebrow block">AUDIT SPECIMEN</span>
                    <span className="text-xs font-bold text-[#F2F2F2]">
                      Verification Audit Report
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded bg-[#B5C200] text-[#111111] text-[10px] font-bold">
                  VERIFIED
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="sm:col-span-2 space-y-2.5 text-xs">
                  <div>
                    <span className="obs-eyebrow block">CLAIM_HASH</span>
                    <span className="font-bold text-[#F2F2F2]">
                      0x9f4a7c2e...81d30b42
                    </span>
                  </div>
                  <div>
                    <span className="obs-eyebrow block">IPFS_CID</span>
                    <span className="font-bold text-[#B5C200]">
                      QmX7b94kP2mN8v...4e8F2a
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="obs-eyebrow block">L1_HUMAN</span>
                      <span className="font-bold text-[#F2F2F2]">92%</span>
                    </div>
                    <div>
                      <span className="obs-eyebrow block">NLP_CORE</span>
                      <span className="font-bold text-[#B5C200]">88%</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center bg-[#111111] border border-[#222222] rounded-[12px] p-4">
                  <QrCode className="w-16 h-16 text-[#B5C200]" strokeWidth={1.25} />
                  <span className="text-[10px] text-[#6B6C66] mt-2">
                    Scan On-Chain Proof
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Segregated Portals Section */}
      <section id="portals" className="border-t border-white/[0.08] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <div className="obs-eyebrow">ACCESS GATEWAY</div>
            <h2 className="font-display text-2xl sm:text-4xl font-normal tracking-[-0.03em] text-[#F2F2F2]">
              Role-Segregated Portals
            </h2>
            <p className="text-sm text-[#9A9B94]">
              Cryptographically separated workflows for round governance and claim
              evaluation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="obs-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#F2F2F2]">
                    <Lock className="w-4 h-4 text-[#B5C200]" strokeWidth={1.75} />
                    <span>Administrator Console</span>
                  </span>
                  <span className="obs-eyebrow-active">ROOT AUTH</span>
                </div>
                <p className="text-xs sm:text-sm text-[#9A9B94] leading-relaxed">
                  Initialize verification rounds, ingest multi-source claims, accredit
                  registered evaluators, and finalize dual-consensus outcomes.
                </p>
              </div>
              <Link
                to="/Login"
                className="inline-flex items-center justify-between px-5 py-2.5 text-xs obs-btn-primary"
              >
                <span>Open Admin Gateway</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="obs-card p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#F2F2F2]">
                    <ShieldCheck className="w-4 h-4 text-[#B5C200]" strokeWidth={1.75} />
                    <span>Evaluator Workspace</span>
                  </span>
                  <span className="obs-eyebrow">ACCREDITED</span>
                </div>
                <p className="text-xs sm:text-sm text-[#9A9B94] leading-relaxed">
                  Register press or domain credentials on-chain, inspect anchored IPFS
                  claims alongside AI heuristics, and cast ZK-shielded votes.
                </p>
              </div>
              <Link
                to="/Login"
                className="inline-flex items-center justify-between px-5 py-2.5 text-xs obs-btn-secondary"
              >
                <span>Open Evaluator Gateway</span>
                <ArrowRight className="w-4 h-4 text-[#B5C200]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0B0B0B] py-8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B6C66]">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="FactVerify"
              className="h-6 w-6 object-contain obsidian-logo"
            />
            <span className="font-bold text-[#F2F2F2]">FactVerify</span>
            <span>· Technical Obsidian Consensus Engine</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#pipeline" className="hover:text-[#F2F2F2] transition-colors">
              Pipeline
            </a>
            <a href="#architecture" className="hover:text-[#F2F2F2] transition-colors">
              Architecture
            </a>
            <Link to="/Login" className="font-bold text-[#B5C200] hover:underline">
              Launch App →
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
