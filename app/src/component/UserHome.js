import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Database, Cpu, ArrowUpRight, CheckCircle2 } from "lucide-react";

function UserHome(props) {
  const el = props.el || {};
  const [activeTab, setActiveTab] = useState("workflow");

  return (
    <div className="w-full max-w-6xl mx-auto py-6 px-4 md:px-8 font-mono space-y-6">
      {/* Top Light-Grey Summary Banner */}
      <section className="bg-[#F1F8EC] border border-[#E2ECE0] text-[#111813] rounded-xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#E6F4DC] text-[#4EA828] text-[11px] font-bold uppercase tracking-wider">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Round Active • Ganache L1</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#111813] capitalize">
            {el.newsdetectionTitle || "Decentralized Misinformation Verification"}
          </h1>
          <p className="text-xs text-[#5A655D] leading-relaxed">
            Anchored by <span className="text-[#111813] font-semibold">{el.adminName || "Consensus Admin"}</span> ({el.adminEmail || "admin@factverify.org"}). Evaluate claims on-chain with zero-knowledge privacy and transformer NLP synthesis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
          <Link
            to="/Voting"
            className="bg-[#0D2B14] hover:bg-[#163E20] text-[#FFFFFF] px-4 py-2.5 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5"
          >
            <span>Open Verification Feed</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      </section>

      {/* Two-Column Asymmetric Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Primary White Interactive Card */}
        <div className="lg:col-span-7 bg-[#F7F8F9] border border-[#E2ECE0] rounded-xl p-6 space-y-6">
          {/* Segmented Tab Bar */}
          <div className="flex p-1 bg-[#F1F8EC] rounded-lg border border-[#E2ECE0] text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("workflow")}
              className={`flex-1 py-2 px-3 rounded-md font-semibold transition-colors cursor-pointer ${activeTab === "workflow"
                ? "bg-[#F7F8F9] text-[#111813] border border-[#E2ECE0]"
                : "text-[#5A655D] hover:text-[#111813] border border-transparent"
                }`}
            >
              WORKFLOW PHASES
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("protocol")}
              className={`flex-1 py-2 px-3 rounded-md font-semibold transition-colors cursor-pointer ${activeTab === "protocol"
                ? "bg-[#F7F8F9] text-[#111813] border border-[#E2ECE0]"
                : "text-[#5A655D] hover:text-[#111813] border border-transparent"
                }`}
            >
              PROTOCOL SPECS
            </button>
          </div>

          {activeTab === "workflow" ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-[#E2ECE0] bg-[#FFFFFF] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#5A655D]">
                    01 / Identity Commitment
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#E6F4DC] text-[#4EA828]">
                    ZK-Ready
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#111813] tracking-[-0.02em]">
                  Evaluator Accreditation & Registry
                </h3>
                <p className="text-xs text-[#5A655D]">
                  Submit press credentials and generate a deterministic cryptographic commitment on-chain.
                </p>
                <div className="pt-1">
                  <Link
                    to="/Registration"
                    className="inline-flex items-center gap-1.5 bg-[#F7F8F9] hover:bg-[#F1F8EC] border-[1.5px] border-[#82D93B] text-[#111813] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors"
                  >
                    <span>Proceed to Registration</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#E2ECE0] bg-[#FFFFFF] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#5A655D]">
                    02 / Evaluation Stream
                  </span>
                  <span className="text-[11px] font-semibold text-[#111813]">
                    Dual Consensus
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#111813] tracking-[-0.02em]">
                  Peer Verification & ZK-Nullifier Shield
                </h3>
                <p className="text-xs text-[#5A655D]">
                  Inspect extracted claims and cast verifiable votes with optional zero-knowledge anonymity.
                </p>
                <div className="pt-1">
                  <Link
                    to="/Voting"
                    className="inline-flex items-center gap-1.5 bg-[#0D2B14] hover:bg-[#163E20] text-[#FFFFFF] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors"
                  >
                    <span>Cast Evaluations</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs text-[#5A655D] leading-relaxed">
              <p>
                <strong className="text-[#111813]">Dual Verification Formula:</strong> Final verdicts combine 50% decentralized human evaluator consensus on Ethereum with 50% offline transformer NLP confidence weights.
              </p>
              <p>
                <strong className="text-[#111813]">Zero-Knowledge Shield:</strong> Evaluators can enable anonymous ZK-nullifiers to prevent wallet-level correlation during contentious rounds.
              </p>
              <p>
                <strong className="text-[#111813]">IPFS Evidence Pinning:</strong> Full article bodies and extracted media are anchored to deterministic IPFS CIDs for tamper-proof auditability.
              </p>
            </div>
          )}

          {/* Clean Key-Value Data List */}
          <div className="border-t border-[#E2ECE0] pt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#5A655D]">Consensus Formula</span>
              <span className="font-bold text-[#111813] tabular-nums">50% L1 + 50% NLP</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5A655D]">Execution Network</span>
              <span className="font-bold text-[#111813] tabular-nums">Ganache RPC (5777)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5A655D]">NLP Inference Port</span>
              <span className="font-bold text-[#111813] tabular-nums">127.0.0.1:5000</span>
            </div>
          </div>
        </div>

        {/* Right Column: Light-Grey Stats Stack */}
        <div className="lg:col-span-5 bg-[#F1F8EC] border border-[#E2ECE0] text-[#111813] rounded-xl p-6 divide-y divide-[#E2ECE0]">
          {/* Stat 1 */}
          <div className="pb-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs text-[#5A655D] font-medium block">
                Consensus Weighting
              </span>
              <div className="text-2xl font-bold text-[#111813] tabular-nums tracking-[-0.02em]">
                50% / 50%
              </div>
              <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-[#E6F4DC] text-[#4EA828]">
                Human + Transformer AI
              </span>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#E6F4DC] text-[#4EA828] flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
            </div>
          </div>

          {/* Stat 2 */}
          <div className="py-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs text-[#5A655D] font-medium block">
                Evidence Anchoring
              </span>
              <div className="text-2xl font-bold text-[#111813] tabular-nums tracking-[-0.02em]">
                IPFS + EVM
              </div>
              <span className="text-[11px] text-[#5A655D] block">
                SHA-256 Content Identifiers
              </span>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#F7F8F9] border border-[#E2ECE0] text-[#111813] flex items-center justify-center flex-shrink-0">
              <Database className="h-5 w-5" strokeWidth={1.5} />
            </div>
          </div>

          {/* Stat 3 */}
          <div className="pt-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs text-[#5A655D] font-medium block">
                Settlement Ledger
              </span>
              <div className="text-xl font-bold text-[#111813] tracking-[-0.02em]">
                Immutable Audit
              </div>
              <div className="pt-1 flex items-center gap-2">
                <Link
                  to="/Outcomes"
                  className="text-xs text-[#111813] font-semibold underline hover:text-[#5A655D] transition-colors"
                >
                  Consensus Ledger
                </Link>
                <span className="text-[#5A655D]">•</span>
                <Link
                  to="/Final_Outcomes"
                  className="text-xs text-[#111813] font-semibold underline hover:text-[#5A655D] transition-colors"
                >
                  Dual AI
                </Link>
              </div>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#F7F8F9] border border-[#E2ECE0] text-[#111813] flex items-center justify-center flex-shrink-0">
              <Cpu className="h-5 w-5" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserHome;
