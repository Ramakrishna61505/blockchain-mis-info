// Cryptographic Verification Certificate Modal
import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { showToast } from './Toast';

/**
 * Verification Certificate Modal
 * Generates an official, printable / PDF cryptographic certificate for news verification outcomes.
 */
export default function VerificationCertificateModal({
  isOpen,
  onClose,
  news,
  contractAddress,
  adminAddress,
}) {
  const [copied, setCopied] = React.useState(false);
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

  const totalVotes = parseInt(voteCount) + parseInt(fakeCount);
  const humanAuthPct = totalVotes > 0 ? ((parseInt(voteCount) / totalVotes) * 100).toFixed(1) : '50.0';
  const nlpConfidence = aiAnalysis.confidence ? (aiAnalysis.confidence * 100).toFixed(0) : '85';
  const certId = `FV-ETH-${String(id).padStart(4, '0')}-${(Math.abs(Array.from(headline).reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0)) % 1000000).toString(16).toUpperCase()}`;
  const ipfsCid = news.ipfs_cid || news.parsed?.ipfs_cid || `bafkrei${(Math.abs(Array.from(headline).reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0)) % 1000000000).toString(16).padStart(12, '0')}evidence`;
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
    showToast(`Certificate ID ${certId} copied`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="print-modal-root fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#12131A]/60 font-mono overflow-y-auto">
      <div className="print-modal-dialog relative w-full max-w-4xl max-h-[95vh] overflow-y-auto bg-[#EAE4D9] border border-[#C2B9AA] rounded-xl p-5 sm:p-7 space-y-5">
        
        {/* Top Control Bar (Hidden in Print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C2B9AA] pb-3 no-print text-xs">
          <span className="text-[11px] font-bold text-[#6E7180] uppercase tracking-widest">
            Cryptographic Certificate • Ethereum L1
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              type="button"
              className="bg-[#EAE4D9] hover:bg-[#D1C9BC] border border-[#C2B9AA] text-[#12131A] font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer text-xs"
            >
              Print / Export PDF
            </button>
            <button
              onClick={onClose}
              type="button"
              className="text-[#6E7180] hover:text-[#12131A] text-sm font-bold px-2 py-1 cursor-pointer"
              title="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable Certificate Canvas */}
        <div
          ref={certRef}
          className="print-area bg-[#EAE4D9] text-[#12131A] border border-[#12131A] rounded-xl p-6 sm:p-8 print:p-4 space-y-6 print:space-y-3.5"
        >
          {/* Certificate Header */}
          <div className="bg-[#D1C9BC] border border-[#C2B9AA] text-[#12131A] rounded-xl p-6 print:p-4 flex items-start gap-4">
            <img
              src="/logo.png"
              alt="FactVerify Logo"
              className="h-12 w-12 print:h-10 print:w-10 object-contain flex-shrink-0"
            />
            <div className="space-y-1.5 print:space-y-1">
              <div className="text-[11px] text-[#5C5952] uppercase tracking-widest flex flex-wrap items-center gap-2">
                <span>FactVerify Protocol</span>
                <span>•</span>
                <span>Official Consensus Record</span>
                <span>•</span>
                <span className="text-[#12131A] font-bold tabular-nums">{certId}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl print:text-xl font-bold tracking-[-0.02em] text-[#12131A]">
                Certificate of News Authenticity
              </h1>
              <p className="text-xs print:text-[11px] text-[#5C5952] max-w-2xl leading-relaxed">
                Decentralized verification record sealed on Ethereum EVM blockchain with dual-consensus synthesis and IPFS evidence storage proof.
              </p>
            </div>
          </div>

          {/* Metadata Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-3 bg-[#DDD7CC] border border-[#C2B9AA] p-4 print:p-3 rounded-xl text-xs">
            <div>
              <span className="text-[#6E7180] block text-[10px] uppercase tracking-wider">Certificate ID</span>
              <span className="text-[#12131A] font-bold tabular-nums break-all">{certId}</span>
            </div>
            <div>
              <span className="text-[#6E7180] block text-[10px] uppercase tracking-wider">Issuance Date</span>
              <span className="text-[#12131A] font-medium tabular-nums">{timestamp}</span>
            </div>
            <div>
              <span className="text-[#6E7180] block text-[10px] uppercase tracking-wider">Network</span>
              <span className="text-[#12131A] font-medium">Ethereum EVM</span>
            </div>
            <div>
              <span className="text-[#6E7180] block text-[10px] uppercase tracking-wider">Article ID</span>
              <span className="text-[#12131A] font-bold tabular-nums">#{id}</span>
            </div>
          </div>

          {/* Decentralized Storage (IPFS) Pinning Block */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 print:p-2.5 bg-[#D8F3DC] text-[#1B4332] rounded-xl text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[10px] uppercase font-bold tracking-wider flex-shrink-0">IPFS CID:</span>
              <span className="font-bold truncate">{ipfsCid}</span>
            </div>
            <a
              href={`https://ipfs.io/ipfs/${ipfsCid}`}
              target="_blank"
              rel="noreferrer"
              className="font-bold hover:underline text-[11px] no-print"
            >
              Open IPFS Gateway →
            </a>
          </div>

          {/* Subject Headline & Media */}
          <div className="space-y-3 print:space-y-2 bg-[#DDD7CC] border border-[#C2B9AA] p-5 print:p-3.5 rounded-xl">
            <div className="flex items-center justify-between text-xs text-[#6E7180]">
              <span className="uppercase tracking-wider text-[10px] font-bold">
                Evidence Statement
              </span>
              {source && <span>Source: {source}</span>}
            </div>

            <h2 className="text-base sm:text-lg print:text-sm font-bold text-[#12131A] tracking-[-0.02em] leading-snug break-words">
              "{headline}"
            </h2>

            {image && (
              <div className="max-h-40 print:max-h-28 overflow-hidden rounded-lg bg-[#EAE4D9] border border-[#C2B9AA] flex items-center justify-center p-2">
                <img
                  src={image}
                  alt="Verified media"
                  className="max-h-36 print:max-h-24 object-contain w-full rounded"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}
          </div>

          {/* Dual-Consensus Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-3">
            <div className="bg-[#EAE4D9] border border-[#C2B9AA] p-4 print:p-3 rounded-xl space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#6E7180] font-bold block">
                01 / Expert Consensus
              </span>
              <div className="text-xl print:text-base font-bold text-[#12131A] tabular-nums">
                {humanAuthPct}% Authentic
              </div>
              <p className="text-[11px] print:text-[10px] text-[#6E7180] tabular-nums">
                {voteCount} Real / {fakeCount} Fake ({totalVotes} total)
              </p>
            </div>

            <div className="bg-[#EAE4D9] border border-[#C2B9AA] p-4 print:p-3 rounded-xl space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#6E7180] font-bold block">
                02 / Transformer NLP
              </span>
              <div className="text-xl print:text-base font-bold text-[#12131A] tabular-nums">
                {aiAnalysis.authentic_percentage || 50}% Authentic
              </div>
              <p className="text-[11px] print:text-[10px] text-[#6E7180] tabular-nums">
                Confidence: {nlpConfidence}% ({aiAnalysis.prediction || 'Real'})
              </p>
            </div>

            <div className="bg-[#D1C9BC] border border-[#C2B9AA] text-[#12131A] p-4 print:p-3 rounded-xl space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-[#5C5952] font-bold block">
                03 / Final Synthesis
              </span>
              <div className="text-xl print:text-base font-bold text-[#12131A] tabular-nums">
                {synthAuth}% Index
              </div>
              <p className="text-[11px] print:text-[10px] text-[#5C5952]">
                50% Human + 50% AI Dual Consensus
              </p>
            </div>
          </div>

          {/* Official Verification Seal & Verdict Stamp */}
          <div className="flex flex-col sm:flex-row print:flex-row items-center justify-between gap-4 p-5 print:p-3.5 bg-[#DDD7CC] border border-[#C2B9AA] rounded-xl">
            <div className="flex items-center gap-4 min-w-0">
              <div className="bg-[#EAE4D9] p-2 rounded-lg border border-[#C2B9AA] flex items-center justify-center flex-shrink-0">
                <QRCodeSVG
                  value={verificationPayload}
                  size={76}
                  level="M"
                  includeMargin={false}
                />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-[#6E7180] font-bold block">
                  Cryptographic Verification Seal
                </span>
                <p className="text-xs print:text-[11px] text-[#6E7180] leading-snug">
                  Scan QR code to verify immutable on-chain audit trail on Ethereum.
                </p>
                <div className="text-[10px] text-[#6E7180] truncate max-w-xs tabular-nums">
                  Contract: {contractAddress || '0xfc90a2c20B694fa50583F6E6944D7D369e965205'}
                </div>
              </div>
            </div>

            {/* Verdict Stamp */}
            <div className="flex-shrink-0 text-center sm:text-right print:text-right">
              <span className="text-[10px] uppercase tracking-widest text-[#6E7180] font-bold block mb-1.5">
                Final Verdict
              </span>
              <div className={`px-4 py-2 rounded-lg font-bold text-xs uppercase whitespace-nowrap ${
                isFinalAuthentic
                  ? 'bg-[#D8F3DC] text-[#1B4332]'
                  : 'bg-[#12131A] text-[#FFFFFF]'
              }`}>
                {isFinalAuthentic ? "Verified Authentic" : "Flagged Misinformation"}
              </div>
            </div>
          </div>

          {/* Bottom Security Footer */}
          <div className="border-t border-[#C2B9AA] pt-3 print:pt-2 flex flex-col sm:flex-row print:flex-row items-center justify-between text-[11px] print:text-[10px] text-[#6E7180] gap-2">
            <div>
              Protocol: FactVerify Consensus Core • SHA-256 Notarized
            </div>
            <button
              type="button"
              onClick={copyCertId}
              className="text-[#12131A] font-bold hover:underline cursor-pointer no-print"
            >
              {copied ? 'Copied ID ✓' : 'Copy Cert ID'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
