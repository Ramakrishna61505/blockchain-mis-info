import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Database, Cpu, ArrowRight, CheckCircle2 } from "lucide-react";

function UserHome(props) {
  const el = props.el || {};
  const [activeTab, setActiveTab] = useState("workflow");

  return (
    <div className="w-full max-w-6xl mx-auto py-8 px-4 md:px-8 font-sans space-y-6 obs-ambient-glow">
      {/* Top Executive Session Card */}
      <section className="obs-card p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 obs-eyebrow-active">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#B5C200]" strokeWidth={2} />
            <span>Verification Session Active</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[#F2F2F2] capitalize">
            {el.newsdetectionTitle || "Decentralized Misinformation Verification"}
          </h1>
          <p className="text-xs text-[#9A9B94] leading-relaxed">
            Session initialized by{" "}
            <span className="text-[#F2F2F2] font-medium">
              {el.adminName || "Protocol Governance"}
            </span>{" "}
            ({el.adminEmail || "governance@factverify.org"}). Evaluate claims on-chain
            with zero-knowledge privacy and transformer NLP synthesis.
          </p>
        </div>

        <Link
          to="/Voting"
          className="obs-btn-primary px-5 py-2.5 text-xs inline-flex items-center gap-2 flex-shrink-0 self-start md:self-auto"
        >
          <span>Open Verification Feed</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </Link>
      </section>

      {/* Two-Column Asymmetric Architectural Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Primary Obsidian Window */}
        <div className="lg:col-span-7 obs-window p-6 space-y-6">
          {/* Segmented Tab Bar */}
          <div className="flex p-1 bg-[#111111] rounded-[10px] border border-[#222222] text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("workflow")}
              className={`flex-1 py-2 px-3 rounded-[7px] font-medium transition-colors cursor-pointer ${
                activeTab === "workflow"
                  ? "bg-[#B5C200] text-[#111111] font-semibold"
                  : "text-[#9A9B94] hover:text-[#F2F2F2]"
              }`}
            >
              Workflow
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("protocol")}
              className={`flex-1 py-2 px-3 rounded-[7px] font-medium transition-colors cursor-pointer ${
                activeTab === "protocol"
                  ? "bg-[#B5C200] text-[#111111] font-semibold"
                  : "text-[#9A9B94] hover:text-[#F2F2F2]"
              }`}
            >
              Protocol Details
            </button>
          </div>

          {activeTab === "workflow" ? (
            <div className="space-y-4">
              <div className="p-5 rounded-[12px] border border-white/[0.08] bg-[#1C1D18]/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="obs-eyebrow-active">Identity Commitment</span>
                  <span className="text-[11px] font-mono text-[#9A9B94]">
                    On-Chain Registry
                  </span>
                </div>
                <h3 className="font-display text-base font-medium text-[#F2F2F2]">
                  Evaluator Accreditation &amp; Registry
                </h3>
                <p className="text-xs text-[#9A9B94]">
                  Submit domain credentials and generate a deterministic cryptographic
                  commitment on Ethereum.
                </p>
                <div className="pt-1">
                  <Link
                    to="/Registration"
                    className="inline-flex items-center gap-2 obs-btn-secondary px-4 py-2 text-xs"
                  >
                    <span>Proceed to Registration</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#B5C200]" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>

              <div className="p-5 rounded-[12px] border border-white/[0.08] bg-[#1C1D18]/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="obs-eyebrow-active">Evaluation Stream</span>
                  <span className="text-[11px] font-mono text-[#9A9B94]">
                    Dual Consensus
                  </span>
                </div>
                <h3 className="font-display text-base font-medium text-[#F2F2F2]">
                  Peer Verification &amp; ZK-Nullifier Shield
                </h3>
                <p className="text-xs text-[#9A9B94]">
                  Inspect anchored claims and cast verifiable votes with optional
                  zero-knowledge wallet shielding.
                </p>
                <div className="pt-1">
                  <Link
                    to="/Voting"
                    className="inline-flex items-center gap-2 obs-btn-primary px-4 py-2 text-xs"
                  >
                    <span>Cast Evaluations</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5 text-xs text-[#9A9B94] leading-relaxed">
              <p>
                <strong className="text-[#F2F2F2]">Dual Verification Formula:</strong>{" "}
                Final verdicts combine 50% decentralized human evaluator consensus on
                Ethereum with 50% offline transformer NLP confidence weights.
              </p>
              <p>
                <strong className="text-[#F2F2F2]">Zero-Knowledge Shield:</strong>{" "}
                Evaluators can enable anonymous ZK-nullifiers to prevent wallet-level
                correlation during contentious rounds.
              </p>
              <p>
                <strong className="text-[#F2F2F2]">IPFS Evidence Pinning:</strong> Full
                article bodies and extracted media are anchored to deterministic IPFS
                CIDs for tamper-proof auditability.
              </p>
            </div>
          )}

          {/* Clean Key-Value Spec Strip */}
          <div className="border-t border-[#222222] pt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#9A9B94]">Consensus Formula</span>
              <span className="font-mono font-semibold text-[#B5C200] tabular-nums">
                50% L1 + 50% NLP
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9A9B94]">Execution Layer</span>
              <span className="font-mono font-medium text-[#F2F2F2]">
                Ethereum Smart Contracts
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9A9B94]">Storage Protocol</span>
              <span className="font-mono font-medium text-[#F2F2F2]">
                IPFS + SHA-256
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Top-Bordered Stats Stack */}
        <div className="lg:col-span-5 obs-card p-6 space-y-6">
          <div className="obs-top-rule flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="obs-eyebrow block">CONSENSUS WEIGHTING</span>
              <div className="font-display text-2xl font-medium text-[#F2F2F2] font-mono tabular-nums">
                50% / 50%
              </div>
              <span className="text-xs text-[#B5C200] block">
                Human + Transformer AI
              </span>
            </div>
            <div className="h-10 w-10 rounded-[10px] bg-[#0B0B0B] border border-[#222222] text-[#B5C200] flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
            </div>
          </div>

          <div className="border-t border-white/[0.08] pt-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="obs-eyebrow block">EVIDENCE ANCHORING</span>
              <div className="font-display text-2xl font-medium text-[#F2F2F2] font-mono">
                IPFS + EVM
              </div>
              <span className="text-xs text-[#9A9B94] block">
                SHA-256 Content Identifiers
              </span>
            </div>
            <div className="h-10 w-10 rounded-[10px] bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center flex-shrink-0">
              <Database className="h-5 w-5" strokeWidth={1.5} />
            </div>
          </div>

          <div className="border-t border-white/[0.08] pt-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="obs-eyebrow block">SETTLEMENT LEDGER</span>
              <div className="font-display text-xl font-medium text-[#F2F2F2]">
                Immutable Audit
              </div>
              <div className="pt-1 flex items-center gap-2.5 text-xs">
                <Link
                  to="/Outcomes"
                  className="text-[#B5C200] font-medium hover:underline"
                >
                  Consensus Ledger →
                </Link>
                <span className="text-[#6B6C66]">·</span>
                <Link
                  to="/Final_Outcomes"
                  className="text-[#F2F2F2] font-medium hover:text-[#B5C200]"
                >
                  Dual AI →
                </Link>
              </div>
            </div>
            <div className="h-10 w-10 rounded-[10px] bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center flex-shrink-0">
              <Cpu className="h-5 w-5" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserHome;
