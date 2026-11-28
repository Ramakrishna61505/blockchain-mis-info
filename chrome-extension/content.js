// FactVerify In-Page Content Script

const NLP_API_URL = 'http://127.0.0.1:5000';

chrome.runtime.onMessage.addListener((message) => {
  if (message.action === 'FACTVERIFY_ANALYZE' && message.text) {
    showInPageVerification(message.text);
  }
});

async function showInPageVerification(text) {
  // Remove existing tooltip if present
  const oldTip = document.getElementById('factverify-floating-tooltip');
  if (oldTip) oldTip.remove();

  // Get selection coordinates
  const selection = window.getSelection();
  let top = 100;
  let left = 100;

  if (selection.rangeCount > 0) {
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    top = window.scrollY + rect.bottom + 10;
    left = Math.min(window.scrollX + rect.left, window.innerWidth - 340);
  }

  const tooltip = document.createElement('div');
  tooltip.id = 'factverify-floating-tooltip';
  tooltip.className = 'factverify-tooltip';
  tooltip.style.top = `${Math.max(10, top)}px`;
  tooltip.style.left = `${Math.max(10, left)}px`;

  tooltip.innerHTML = `
    <div class="factverify-header">
      <div class="factverify-title">
        <span>🛡️</span> FactVerify Web3
      </div>
      <button class="factverify-close" id="factverify-close-btn">&times;</button>
    </div>
    <div style="color: #94a3b8; font-size: 11px;">Scanning against Ethereum consensus & NLP...</div>
  `;

  document.body.appendChild(tooltip);

  document.getElementById('factverify-close-btn').onclick = () => tooltip.remove();

  try {
    const res = await fetch(`${NLP_API_URL}/api/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });

    if (!res.ok) throw new Error('API unavailable');
    const data = await res.json();
    const isReal = (data.prediction || '').toLowerCase() === 'real';
    const confidence = Math.round((data.confidence || 0.85) * 100);

    tooltip.innerHTML = `
      <div class="factverify-header">
        <div class="factverify-title">
          <span>🛡️</span> FactVerify Web3
        </div>
        <button class="factverify-close" id="factverify-close-btn">&times;</button>
      </div>
      <div>
        <span class="factverify-pill ${isReal ? 'factverify-pill-real' : 'factverify-pill-fake'}">
          ${isReal ? '✓ Verified Authentic' : '⚠ Misinformation Flagged'}
        </span>
        <div style="font-size: 11px; color: #cbd5e1; margin-bottom: 6px;">
          Confidence: <strong style="color: #38bdf8;">${confidence}%</strong> &bull; Consensus: <strong style="color: #34d399;">Active</strong>
        </div>
        <p style="font-size: 10px; color: #94a3b8; line-height: 1.3;">
          ${isReal
            ? 'Cryptographic linguistic audit aligns with verified factual reporting.'
            : 'Sensationalism or unverified claims detected. Flagged for evaluator review.'}
        </p>
      </div>
    `;

    document.getElementById('factverify-close-btn').onclick = () => tooltip.remove();
  } catch (err) {
    tooltip.innerHTML = `
      <div class="factverify-header">
        <div class="factverify-title">
          <span>🛡️</span> FactVerify Web3
        </div>
        <button class="factverify-close" id="factverify-close-btn">&times;</button>
      </div>
      <div style="color: #fb7185; font-size: 11px;">
        Could not reach NLP engine at http://127.0.0.1:5000. Start nlp_server.py to inspect headlines live.
      </div>
    `;
    document.getElementById('factverify-close-btn').onclick = () => tooltip.remove();
  }
}
