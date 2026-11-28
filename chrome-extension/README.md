# FactVerify Chrome Extension (Manifest V3)
## Real-Time Web3 Misinformation Inspector

This Chrome Extension brings the decentralized misinformation detection framework directly into the browser, allowing users to verify online news articles, tweets, and social media posts in real-time.

---

### Key Capabilities
1. **Context Menu Highlight Inspection:**
   - Select any headline or paragraph on any website (e.g., Twitter/X, BBC, Reddit).
   - Right-click and choose **"Verify with FactVerify Web3"**.
   - An in-page floating trust pill immediately appears displaying the authenticity verdict and AI confidence percentage.
2. **One-Click Page Headline Detector:**
   - Click the extension icon in the Chrome toolbar.
   - Click **"Detect on Page"** to automatically pull the primary article headline (`h1` or page title).
   - Instant cryptographic hash (SHA-256) calculation and NLP credibility evaluation.
3. **Manual Claim Verification:**
   - Paste any suspicious text claim directly into the extension popup.
   - Receive immediate verdict, confidence score, and link back to the main Ethereum dApp portal.

---

### How to Install in Google Chrome / Brave / Edge
1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** using the toggle switch in the top-right corner.
3. Click the **"Load unpacked"** button in the top-left corner.
4. Select this directory:
   `C:\Users\shyam\Desktop\Git projects\blockchain framework for mis-info detection and verification\chrome-extension`
5. The **FactVerify - Web3 Misinformation Inspector** icon will appear in your browser extensions toolbar!

---

### Running the Backend Prerequisite
Ensure the Python NLP microservice is running:
```bash
python nlp_server.py
```
*(Runs on `http://127.0.0.1:5000`)*
