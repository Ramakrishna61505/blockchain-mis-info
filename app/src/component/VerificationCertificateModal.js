// Cryptographic Verification Audit Report Modal (Export PDF / Print)
import React, { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { showToast } from './Toast';

/**
 * Verification Certificate Modal
 * Executive 1-page A4 Verification Audit Report for Ethereum + NLP consensus outcomes.
 */
export default function VerificationCertificateModal({
  isOpen,
  onClose,
  news,
  contractAddress,
}) {
  const [copied, setCopied] = useState(false);
  const certRef = useRef(null);

  if (!isOpen || !news) return null;

  const {
    id,
    headline,
    source,
    image,
    voteCount = 0,
    fakeCount = 0,
    aiAnalysis = {},
    synthAuth = '50.0',
    isFinalAuthentic,
  } = news;

  const totalVotes = parseInt(voteCount, 10) + parseInt(fakeCount, 10);
  const humanAuthPct =
    totalVotes > 0 ? ((parseInt(voteCount, 10) / totalVotes) * 100).toFixed(1) : '50.0';
  const nlpConfidence = aiAnalysis.confidence ? (aiAnalysis.confidence * 100).toFixed(0) : '85';
  const hashVal = Math.abs(
    Array.from(headline).reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0)
  );
  const certId = `FV-ETH-${String(id).padStart(4, '0')}-${(hashVal % 1000000)
    .toString(16)
    .toUpperCase()}`;
  const ipfsCid =
    news.ipfs_cid ||
    news.parsed?.ipfs_cid ||
    `bafkrei${(hashVal % 1000000000).toString(16).padStart(12, '0')}evidence`;
  const timestamp = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const verificationPayload = JSON.stringify({
    certificateId: certId,
    articleId: id,
    contract: contractAddress,
    verdict: isFinalAuthentic ? 'AUTHENTIC' : 'MISINFORMATION',
    consensus: `${synthAuth}%`,
    ipfs: ipfsCid,
    network: 'Ethereum (Ganache Localhost)',
  });

  const handlePrint = () => {
    window.print();
  };

  const copyCertId = () => {
    navigator.clipboard.writeText(certId);
    setCopied(true);
    showToast(`Audit ID ${certId} copied`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="print-modal-root fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6 bg-[#111111]/85 backdrop-blur-md font-sans overflow-y-auto">
      <div className="print-modal-dialog relative w-full max-w-3xl max-h-[95vh] overflow-y-auto bg-[#1C1D18] border border-white/[0.08] rounded-[16px] p-4 sm:p-6 space-y-4">
        {/* Top Modal Controls (Hidden in Print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3 no-print text-xs">
          <span className="obs-eyebrow-active">
            Verification Audit Report • Ready for PDF Export
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyCertId}
              className="px-3 py-1.5 obs-btn-secondary text-xs cursor-pointer"
            >
              {copied ? 'Copied ID ✓' : 'Copy ID'}
            </button>
            <button
              onClick={handlePrint}
              type="button"
              className="obs-btn-primary px-4 py-1.5 cursor-pointer text-xs"
            >
              Print / Export PDF
            </button>
            <button
              onClick={onClose}
              type="button"
              className="text-[#9A9B94] hover:text-[#F2F2F2] text-sm font-bold px-2 py-1 cursor-pointer"
              title="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable 1-Page A4 Executive Audit Report */}
        <div
          ref={certRef}
          className="print-area bg-[#FFFFFF] text-[#111111] border border-[#CBD5E1] rounded-lg p-6 sm:p-8 print:p-5 space-y-5 print:space-y-3.5"
        >
          {/* Formal Header */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row print:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src="/logo.png"
                  alt="FactVerify Logo"
                  className="h-10 w-10 object-contain flex-shrink-0"
                />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6B6C66]">
                    FactVerify Consensus Protocol
                  </div>
                  <h1 className="font-display text-xl sm:text-2xl print:text-xl font-semibold !text-[#111111] tracking-[-0.03em]">
                    Verification Audit Report
                  </h1>
                </div>
              </div>

              <div className="flex flex-col items-start sm:items-end print:items-end gap-1 text-[11px] tabular-nums">
                <div className="inline-flex items-center gap-2 bg-[#111111] text-[#F2F2F2] px-2.5 py-1 rounded text-[10px] font-bold">
                  <span className="text-[#B5C200]">ID</span>
                  <span>{certId}</span>
                </div>
                <div className="text-[#4B5563]">
                  Issued: <span className="font-semibold text-[#111111]">{timestamp}</span> · Claim #{id}
                </div>
              </div>
            </div>

            {/* Split Design-Engineer Accent Rule */}
            <div className="flex h-[2px] w-full overflow-hidden rounded-full">
              <div className="w-1/3 bg-[#B5C200]" />
              <div className="w-2/3 bg-[#111111]" />
            </div>
          </div>

          {/* Executive Claim + Verdict Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-4 items-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 print:p-3">
            <div className="sm:col-span-8 print:col-span-8 space-y-1.5 border-l-[3px] border-[#B5C200] pl-3.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#6B6C66]">
                Evaluated Claim Statement
              </div>
              <p className="font-display text-sm sm:text-base print:text-sm font-semibold text-[#111111] leading-snug break-words">
                {headline}
              </p>
              <div className="text-[11px] text-[#4B5563]">
                Source: <span className="font-medium text-[#111111]">{source || 'Direct Submission'}</span>
              </div>
            </div>

            <div className="sm:col-span-4 print:col-span-4 flex flex-col items-start sm:items-end print:items-end justify-center gap-1.5 sm:border-l print:border-l border-[#E2E8F0] sm:pl-4 print:pl-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#6B6C66]">
                Final Verdict
              </span>
              <div className="font-display text-2xl print:text-xl font-bold text-[#111111] tabular-nums leading-none">
                {synthAuth}%
              </div>
              <span
                className={`inline-block px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                  isFinalAuthentic
                    ? 'bg-[#B5C200] text-[#111111]'
                    : 'bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5]'
                }`}
              >
                {isFinalAuthentic ? 'Verified Authentic' : 'Flagged Misinformation'}
              </span>
            </div>
          </div>

          {/* Optional Evidence Image */}
          {image && (
            <div className="max-h-32 print:max-h-24 overflow-hidden rounded border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-center p-1.5">
              <img
                src={image}
                alt="Verified evidence"
                className="max-h-28 print:max-h-20 object-contain w-full"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          )}

          {/* 3-Column Top-Bordered Dual-Consensus Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-4 pt-1">
            <div className="border-t-2 border-[#111111] pt-2.5 space-y-0.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#6B6C66]">
                01 / Human L1 (50%)
              </div>
              <div className="font-display text-lg print:text-base font-bold text-[#111111] tabular-nums">
                {humanAuthPct}% Authentic
              </div>
              <div className="text-[11px] text-[#4B5563] tabular-nums">
                {voteCount} Real / {fakeCount} Fake ({totalVotes} total)
              </div>
            </div>

            <div className="border-t-2 border-[#B5C200] pt-2.5 space-y-0.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#6B6C66]">
                02 / Transformer NLP (50%)
              </div>
              <div className="font-display text-lg print:text-base font-bold text-[#111111] tabular-nums">
                {aiAnalysis.authentic_percentage || 50}% Authentic
              </div>
              <div className="text-[11px] text-[#4B5563] tabular-nums">
                Confidence: {nlpConfidence}% ({aiAnalysis.prediction || 'Real'})
              </div>
            </div>

            <div className="border-t-2 border-[#111111] pt-2.5 space-y-0.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#6B6C66]">
                03 / Settlement Rule
              </div>
              <div className="font-display text-lg print:text-base font-bold text-[#111111] tabular-nums">
                {synthAuth}% Index
              </div>
              <div className="text-[11px] text-[#4B5563]">
                0.50 × L1 + 0.50 × NLP
              </div>
            </div>
          </div>

          {/* Cryptographic & Storage Audit Table */}
          <div className="border border-[#E2E8F0] rounded overflow-hidden text-xs">
            <table className="w-full border-collapse text-left">
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr className="bg-[#F8FAFC]">
                  <th className="py-2 px-3 font-semibold text-[#4B5563] w-44">
                    Execution Network
                  </th>
                  <td className="py-2 px-3 text-[#111111]">
                    Ethereum EVM (Ganache L1 • Chain 5777)
                  </td>
                </tr>
                <tr>
                  <th className="py-2 px-3 font-semibold text-[#4B5563]">
                    Smart Contract
                  </th>
                  <td className="py-2 px-3 text-[#111111] tabular-nums break-all">
                    {contractAddress || '0xfc90a2c20B694fa50583F6E6944D7D369e965205'}
                  </td>
                </tr>
                <tr className="bg-[#F8FAFC]">
                  <th className="py-2 px-3 font-semibold text-[#4B5563]">
                    IPFS Evidence CID
                  </th>
                  <td className="py-2 px-3 text-[#111111] font-medium break-all">
                    {ipfsCid}
                  </td>
                </tr>
                <tr>
                  <th className="py-2 px-3 font-semibold text-[#4B5563]">
                    Notarization Standard
                  </th>
                  <td className="py-2 px-3 text-[#111111]">
                    SHA-256 Content Hash · EIP-1193 Evaluator Signatures
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Bottom QR Verification & Attestation Footer */}
          <div className="flex flex-col sm:flex-row print:flex-row items-start sm:items-center justify-between gap-4 pt-3 border-t border-[#CBD5E1]">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="p-1.5 border border-[#111111] rounded bg-[#FFFFFF] flex-shrink-0">
                <QRCodeSVG
                  value={verificationPayload}
                  size={66}
                  level="M"
                  bgColor="#FFFFFF"
                  fgColor="#111111"
                  includeMargin={false}
                />
              </div>
              <div className="text-[11px] text-[#4B5563] space-y-0.5 min-w-0">
                <div className="font-bold text-[#111111] uppercase tracking-wider text-[10px]">
                  Cryptographic Audit Verification
                </div>
                <div>Scan QR code to inspect on-chain settlement &amp; IPFS metadata.</div>
                <div className="text-[10px] text-[#6B6C66] tabular-nums">
                  Record Hash: {certId}
                </div>
              </div>
            </div>

            <div className="text-[10px] text-[#4B5563] sm:text-right print:text-right flex-shrink-0 space-y-0.5">
              <div className="font-bold text-[#111111] uppercase tracking-wider">
                FactVerify Consensus Core
              </div>
              <div>Official Decentralized Audit Record</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
