import React, { useState, useMemo } from "react";

// Regular expressions for Explainable AI (XAI) linguistic indicators
const SENSATIONAL_REGEX = /\b(shocking|unbelievable|miracle|secret|exposed|banned|hoax|conspiracy|crisis|apocalypse|catastrophe|disaster|panic|must see|jaw-dropping|explosive|scandal|furious|viral)\b/i;
const SPECULATIVE_REGEX = /\b(allegedly|claims?|rumors?|unconfirmed|supposedly|purportedly|sources say|anonymous|speculation|may have|might be|whispers)\b/i;
const INSTITUTIONAL_REGEX = /\b(confirmed|official|spokesperson|reuters|associated press|peer-reviewed|study|researchers?|university|investigation|data show(ed|s)?|documented|published in|statement|evidence)\b/i;

export default function NewsDetailModal({ isOpen, onClose, news }) {
  const [showXaiDetails, setShowXaiDetails] = useState(true);

  // Extract and analyze sentences for the dedicated XAI section
  const xaiFindings = useMemo(() => {
    if (!news) return { flaggedSentences: [], totalSentences: 0, sensationalCount: 0, speculativeCount: 0, institutionalCount: 0, objectivityScore: 100 };
    const text = news.body || news.headline || "";
    const rawSentences = text.split(/(?<=[.?!])\s+/).filter(Boolean);

    let sensationalCount = 0;
    let speculativeCount = 0;
    let institutionalCount = 0;
    const flaggedSentences = [];

    rawSentences.forEach((sentence, index) => {
      const hasSensational = SENSATIONAL_REGEX.test(sentence);
      const hasSpeculative = SPECULATIVE_REGEX.test(sentence);
      const hasInstitutional = INSTITUTIONAL_REGEX.test(sentence);

      if (hasSensational || hasSpeculative || hasInstitutional) {
        let tag = "Neutral";
        let tone = "neutral";
        if (hasSensational) {
          tag = "Sensational / Emotional Urgency";
          tone = "sensational";
          sensationalCount++;
        } else if (hasSpeculative) {
          tag = "Unverified Claim / Speculation";
          tone = "speculative";
          speculativeCount++;
        } else if (hasInstitutional) {
          tag = "Institutional Sourcing & Attribution";
          tone = "institutional";
          institutionalCount++;
        }

        flaggedSentences.push({
          id: index + 1,
          text: sentence.trim(),
          tag,
          tone,
        });
      }
    });

    const totalSentences = rawSentences.length || 1;
    const sensationalRatio = Math.round((sensationalCount / totalSentences) * 100);
    const attributionRatio = Math.round((institutionalCount / totalSentences) * 100);
    const objectivityScore = Math.max(10, Math.min(100, 100 - sensationalRatio - speculativeCount * 15 + attributionRatio * 10));

    return {
      flaggedSentences,
      totalSentences,
      sensationalCount,
      speculativeCount,
      institutionalCount,
      sensationalRatio,
      attributionRatio,
      objectivityScore,
    };
  }, [news]);

  if (!isOpen || !news) return null;

  const {
    id,
    headline,
    body,
    image,
    source,
    url,
    voteCount = 0,
    fakeCount = 0,
    aiAnalysis,
  } = news;

  const totalVotes = parseInt(voteCount) + parseInt(fakeCount);
  const authPct = totalVotes > 0 ? ((parseInt(voteCount) / totalVotes) * 100).toFixed(1) : null;
  const fakePct = totalVotes > 0 ? ((parseInt(fakeCount) / totalVotes) * 100).toFixed(1) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#040805]/80 font-mono">
      <div className="bg-[#0A120D] border border-[#163320] rounded-xl max-w-4xl w-full p-6 space-y-6 max-h-[92vh] overflow-y-auto">
        {/* Header Metadata Bar */}
        <div className="flex items-start justify-between border-b border-[#163320] pb-3 gap-3">
          <div>
            <div className="text-[11px] text-[#7A9984] uppercase tracking-widest flex items-center gap-2 mb-1">
              <span>Evidence Record</span>
              {id !== undefined && (
                <>
                  <span>•</span>
                  <span className="text-[#E6F4EA] font-bold tabular-nums">
                    CLAIM #{String(id).padStart(4, '0')}
                  </span>
                </>
              )}
              {source && (
                <>
                  <span>•</span>
                  <span>{source}</span>
                </>
              )}
            </div>
            <h2 className="text-lg md:text-xl font-bold text-[#E6F4EA] tracking-[-0.02em] leading-snug">
              {headline}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#7A9984] hover:text-[#E6F4EA] text-sm font-bold p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Media / Image */}
        {image && (
          <div className="bg-[#040805] border border-[#163320] p-2 rounded-lg max-h-80 flex items-center justify-center">
            <img
              src={image}
              alt="News media"
              className="max-h-76 object-contain w-full rounded"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
        )}

        {/* Source Link if from Web URL */}
        {url && (
          <div className="flex flex-wrap items-center justify-between p-3 rounded-lg bg-[#040805] border border-[#163320] text-xs gap-2">
            <span className="text-[#7A9984] truncate max-w-md">URL: {url}</span>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="text-[#E6F4EA] font-bold hover:underline"
            >
              Open Source URL →
            </a>
          </div>
        )}

        {/* IPFS Decentralized Storage Proof */}
        {news.ipfs_cid && (
          <div className="flex flex-wrap items-center justify-between p-3 rounded-lg bg-[#0B1910] text-[#22FF77] text-xs gap-2">
            <span className="font-medium">
              IPFS CID: <strong className="font-bold">{news.ipfs_cid}</strong>
            </span>
            <a
              href={`https://ipfs.io/ipfs/${news.ipfs_cid}`}
              target="_blank"
              rel="noreferrer"
              className="font-bold hover:underline"
            >
              IPFS Gateway →
            </a>
          </div>
        )}

        {/* 1. DOCUMENT CONTENT */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-[#7A9984] block">
            Article / Evidence Full Text
          </label>
          <div className="bg-[#040805] border border-[#163320] p-4 rounded-lg text-[#E6F4EA] text-xs leading-relaxed max-h-64 overflow-y-auto whitespace-pre-wrap">
            {body || headline}
          </div>
        </div>

        {/* 2. EXPLAINABLE AI (XAI) DIAGNOSTICS (Obsidian Panel) */}
        <div className="bg-[#070D09] border border-[#163320] text-[#E6F4EA] p-5 rounded-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#163320] pb-3 text-xs">
            <div>
              <div className="text-[10px] text-[#7A9984] uppercase tracking-widest">
                AI Diagnostics • Explainable Heuristics
              </div>
              <h3 className="text-sm font-bold text-[#E6F4EA] mt-0.5">
                Linguistic Heuristics & Sentiment Diagnostics
              </h3>
            </div>
            <button
              onClick={() => setShowXaiDetails(!showXaiDetails)}
              type="button"
              className="bg-[#0B1910] hover:border-[#22FF77] border border-[#1E462B] text-[#E6F4EA] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
            >
              {showXaiDetails ? "Hide XAI" : "Show XAI"}
            </button>
          </div>

          {/* XAI Quantitative Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-[#0A120D] border border-[#163320] p-3.5 rounded-lg">
              <span className="text-[#7A9984] block text-[10px] uppercase tracking-widest mb-1">Objectivity</span>
              <div className="text-lg font-bold text-[#E6F4EA] tabular-nums">
                {xaiFindings.objectivityScore}%
              </div>
            </div>

            <div className="bg-[#0A120D] border border-[#163320] p-3.5 rounded-lg">
              <span className="text-[#7A9984] block text-[10px] uppercase tracking-widest mb-1">Sensationalism</span>
              <div className="text-lg font-bold text-[#E6F4EA] tabular-nums">
                {xaiFindings.sensationalCount} phrases
              </div>
            </div>

            <div className="bg-[#0A120D] border border-[#163320] p-3.5 rounded-lg">
              <span className="text-[#7A9984] block text-[10px] uppercase tracking-widest mb-1">Attributions</span>
              <div className="text-lg font-bold text-[#0B1910] tabular-nums">
                {xaiFindings.institutionalCount} verified
              </div>
            </div>
          </div>

          {/* XAI Flagged Sentences List */}
          {showXaiDetails && (
            <div className="space-y-2 pt-2 border-t border-[#163320]">
              <span className="text-[10px] uppercase tracking-widest text-[#7A9984] block mb-1">
                Detected Semantic Indicators
              </span>
              {xaiFindings.flaggedSentences.length > 0 ? (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {xaiFindings.flaggedSentences.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg bg-[#163320] text-xs text-[#FFFFFF] space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px]">
                        <span className="text-[#7A9984] tabular-nums">
                          Sentence #{item.id}
                        </span>
                        <span className={item.tone === "institutional" ? "px-2 py-0.5 rounded bg-[#0B1910] text-[#22FF77] font-bold" : "text-[#FFFFFF] font-bold"}>
                          {item.tag}
                        </span>
                      </div>
                      <p className="leading-relaxed text-[#FFFFFF]">"{item.text}"</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-[#0A120D] border border-[#163320] rounded-lg text-xs text-[#7A9984]">
                  No sensational or speculative linguistic patterns detected.
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. CONSENSUS & AI STATS */}
        {(totalVotes > 0 || aiAnalysis) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#163320] text-xs">
            {totalVotes > 0 && (
              <div className="bg-[#040805] border border-[#163320] p-3.5 rounded-lg space-y-1">
                <div className="text-[#7A9984] uppercase tracking-wider text-[10px] font-bold">Blockchain Consensus</div>
                <div className="text-[#E6F4EA] tabular-nums">
                  Authentic: <strong>{authPct}%</strong> ({voteCount} votes)
                </div>
                <div className="text-[#E6F4EA] tabular-nums">
                  Misinfo: <strong>{fakePct}%</strong> ({fakeCount} votes)
                </div>
              </div>
            )}

            {aiAnalysis && (
              <div className="bg-[#040805] border border-[#163320] p-3.5 rounded-lg space-y-1">
                <div className="text-[#7A9984] uppercase tracking-wider text-[10px] font-bold">AI Classification (NLP)</div>
                <div className="text-[#E6F4EA]">
                  Prediction: <strong>{aiAnalysis.prediction}</strong>
                </div>
                <div className="text-[#E6F4EA] tabular-nums">
                  Confidence: <strong>{((aiAnalysis.confidence || 0.85) * 100).toFixed(0)}%</strong>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Close Button */}
        <div className="flex justify-end pt-2 border-t border-[#163320]">
          <button
            type="button"
            onClick={onClose}
            className="bg-[#0A120D] hover:bg-[#070D09] border border-[#163320] text-[#E6F4EA] font-bold px-5 py-2 rounded-lg text-xs transition-colors cursor-pointer"
          >
            Close Reader
          </button>
        </div>
      </div>
    </div>
  );
}
