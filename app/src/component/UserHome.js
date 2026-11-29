import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Database, Cpu, ArrowUpRight, CheckCircle2 } from "lucide-react";

function UserHome(props) {
  const el = props.el || {};
  const [activeTab, setActiveTab] = useState("workflow");

  return (
    <div className="w-full max-w-6xl mx-auto py-6 px-4 md:px-8 font-mono space-y-6">
      {/* Top Light-Grey Summary Banner */}
      <section className="bg-[#070D09] border border-[#163320] text-[#E6F4EA] rounded-xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0B1910] text-[#22FF77] text-[11px] font-bold uppercase tracking-wider">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Round Active • Ganache L1</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#E6F4EA] capitalize">
            {el.newsdetectionTitle || "Decentralized Misinformation Verification"}
          </h1>
          <p className="text-xs text-[#7A9984] leading-relaxed">
            Anchored by <span className="text-[#E6F4EA] font-semibold">{el.adminName || "Consensus Admin"}</span> ({el.adminEmail || "admin@factverify.org"}). Evaluate claims on-chain with zero-knowledge privacy and transformer NLP synthesis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
          <Link
            to="/Voting"
            className="bg-[#22FF77] hover:bg-[#3DFF88] text-[#040805] px-4 py-2.5 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5"
          >
            <span>Open Verification Feed</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      </section>

      {/* Two-Column Asymmetric Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Primary White Interactive Card */}
        <div className="lg:col-span-7 bg-[#0A120D] border border-[#163320] rounded-xl p-6 space-y-6">
          {/* Segmented Tab Bar */}
          <div className="flex p-1 bg-[#070D09] rounded-lg border border-[#163320] text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("workflow")}
              className={`flex-1 py-2 px-3 rounded-md font-semibold transition-colors cursor-pointer ${
                activeTab === "workflow"
                  ? "bg-[#0A120D] text-[#E6F4EA] border border-[#163320]"
                  : "text-[#7A9984] hover:text-[#E6F4EA] border border-transparent"
              }`}
            >
              WORKFLOW PHASES
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("protocol")}
              className={`flex-1 py-2 px-3 rounded-md font-semibold transition-colors cursor-pointer ${
                activeTab === "protocol"
                  ? "bg-[#0A120D] text-[#E6F4EA] border border-[#163320]"
                  : "text-[#7A9984] hover:text-[#E6F4EA] border border-transparent"
              }`}
            >
              PROTOCOL SPECS
            </button>
          </div>

          {activeTab === "workflow" ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-[#163320] bg-[#040805] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A9984]">
                    01 / Identity Commitment
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#0B1910] text-[#22FF77]">
                    ZK-Ready
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#E6F4EA] tracking-[-0.02em]">
                  Evaluator Accreditation & Registry
                </h3>
                <p className="text-xs text-[#7A9984]">
                  Submit press credentials and generate a deterministic cryptographic commitment on-chain.
                </p>
                <div className="pt-1">
                  <Link
                    to="/Registration"
                    className="inline-flex items-center gap-1.5 bg-[#0A120D] hover:bg-[#070D09] border-[1.5px] border-[#22FF77] text-[#E6F4EA] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors"
                  >
                    <span>Proceed to Registration</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#163320] bg-[#040805] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A9984]">
                    02 / Evaluation Stream
                  </span>
                  <span className="text-[11px] font-semibold text-[#E6F4EA]">
                    Dual Consensus
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#E6F4EA] tracking-[-0.02em]">
                  Peer Verification & ZK-Nullifier Shield
                </h3>
                <p className="text-xs text-[#7A9984]">
                  Inspect extracted claims and cast verifiable votes with optional zero-knowledge anonymity.
                </p>
                <div className="pt-1">
                  <Link
                    to="/Voting"
                    className="inline-flex items-center gap-1.5 bg-[#22FF77] hover:bg-[#3DFF88] text-[#040805] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors"
                  >
                    <span>Cast Evaluations</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs text-[#7A9984] leading-relaxed">
              <p>
                <strong className="text-[#E6F4EA]">Dual Verification Formula:</strong> Final verdicts combine 50% decentralized human evaluator consensus on Ethereum with 50% offline transformer NLP confidence weights.
              </p>
              <p>
                <strong className="text-[#E6F4EA]">Zero-Knowledge Shield:</strong> Evaluators can enable anonymous ZK-nullifiers to prevent wallet-level correlation during contentious rounds.
              </p>
              <p>
                <strong className="text-[#E6F4EA]">IPFS Evidence Pinning:</strong> Full article bodies and extracted media are anchored to deterministic IPFS CIDs for tamper-proof auditability.
              </p>
            </div>
          )}

          {/* Clean Key-Value Data List */}
          <div className="border-t border-[#163320] pt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#7A9984]">Consensus Formula</span>
              <span className="font-bold text-[#E6F4EA] tabular-nums">50% L1 + 50% NLP</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#7A9984]">Execution Network</span>
              <span className="font-bold text-[#E6F4EA] tabular-nums">Ganache RPC (5777)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#7A9984]">NLP Inference Port</span>
              <span className="font-bold text-[#E6F4EA] tabular-nums">127.0.0.1:5000</span>
            </div>
          </div>
        </div>

        {/* Right Column: Light-Grey Stats Stack */}
        <div className="lg:col-span-5 bg-[#070D09] border border-[#163320] text-[#E6F4EA] rounded-xl p-6 divide-y divide-[#163320]">
          {/* Stat 1 */}
          <div className="pb-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs text-[#7A9984] font-medium block">
                Consensus Weighting
              </span>
              <div className="text-2xl font-bold text-[#E6F4EA] tabular-nums tracking-[-0.02em]">
                50% / 50%
              </div>
              <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-[#0B1910] text-[#22FF77]">
                Human + Transformer AI
              </span>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#0B1910] text-[#22FF77] flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
            </div>
          </div>

          {/* Stat 2 */}
          <div className="py-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs text-[#7A9984] font-medium block">
                Evidence Anchoring
              </span>
              <div className="text-2xl font-bold text-[#E6F4EA] tabular-nums tracking-[-0.02em]">
                IPFS + EVM
              </div>
              <span className="text-[11px] text-[#7A9984] block">
                SHA-256 Content Identifiers
              </span>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#0A120D] border border-[#163320] text-[#E6F4EA] flex items-center justify-center flex-shrink-0">
              <Database className="h-5 w-5" strokeWidth={1.5} />
            </div>
          </div>

          {/* Stat 3 */}
          <div className="pt-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs text-[#7A9984] font-medium block">
                Settlement Ledger
              </span>
              <div className="text-xl font-bold text-[#E6F4EA] tracking-[-0.02em]">
                Immutable Audit
              </div>
              <div className="pt-1 flex items-center gap-2">
                <Link
                  to="/Outcomes"
                  className="text-xs text-[#E6F4EA] font-semibold underline hover:text-[#7A9984] transition-colors"
                >
                  Consensus Ledger
                </Link>
                <span className="text-[#7A9984]">•</span>
                <Link
                  to="/Final_Outcomes"
                  className="text-xs text-[#E6F4EA] font-semibold underline hover:text-[#7A9984] transition-colors"
                >
                  Dual AI
                </Link>
              </div>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#0A120D] border border-[#163320] text-[#E6F4EA] flex items-center justify-center flex-shrink-0">
              <Cpu className="h-5 w-5" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserHome;
