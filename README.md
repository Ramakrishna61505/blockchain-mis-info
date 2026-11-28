# FactVerify — Decentralized Misinformation Detection & Verification Platform
### Synthesizing Offline Transformer NLP & Continuous Learning with Ethereum Smart Contract Consensus

[![Ethereum](https://img.shields.io/badge/Ethereum-Blockchain-3C3C3D?logo=ethereum&logoColor=white)](https://ethereum.org/)
[![Solidity](https://img.shields.io/badge/Solidity-0.5.16-363636?logo=solidity&logoColor=white)](https://soliditylang.org/)
[![Truffle](https://img.shields.io/badge/Truffle-v5.11.5-5E464D?logo=truffle&logoColor=white)](https://trufflesuite.com/truffle/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.1-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Python-3.8--3.11-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Microservice-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![MetaMask](https://img.shields.io/badge/MetaMask-Web3_Wallet-F6851B?logo=metamask&logoColor=white)](https://metamask.io/)

> **FactVerify** is an end-to-end decentralized fact-checking ecosystem combining Ethereum smart-contract consensus, explainable offline NLP inference, zero-knowledge evaluator privacy, IPFS evidence pinning, and printable QR cryptographic authenticity certificates.  
> **Repository:** [https://github.com/Ramakrishna61505/blockchain-mis-info.git](https://github.com/Ramakrishna61505/blockchain-mis-info.git)  
> **Author & Lead Developer:** Ramakrishna ([@Ramakrishna61505](https://github.com/Ramakrishna61505))

---

## 📑 Table of Contents
1. [Executive Summary & Problem Statement](#-executive-summary--problem-statement)
2. [System Architecture](#-system-architecture)
3. [Key Features & Innovations](#-key-features--innovations)
4. [Directory Structure](#-directory-structure)
5. [Prerequisites & System Requirements](#-prerequisites--system-requirements)
6. [Quick Start (One-Click Launcher)](#-quick-start-one-click-launcher)
7. [Manual Step-by-Step Installation & Execution](#-manual-step-by-step-installation--execution)
8. [MetaMask Wallet & Ganache Configuration](#-metamask-wallet--ganache-configuration)
9. [Smart Contract Specification (`newsDetection.sol`)](#-smart-contract-specification-newsdetectionsol)
10. [Troubleshooting & FAQs](#-troubleshooting--faqs)
11. [Project Information & Author](#-project-information--author)

---

## 💡 Executive Summary & Problem Statement

Viral misinformation across social feeds, digital tabloids, and synthetic media threatens public health, financial markets, and institutional trust. Standalone automated classifiers suffer from:
- **Catastrophic Forgetting & Model Drift**: Static datasets become obsolete as new narratives emerge.
- **Black-Box Opacity**: Probabilistic scores without explainable heuristics or immutable audit trails fail public scrutiny.
- **Centralized Moderation Bias**: Single-point fact-checking authorities are vulnerable to censorship and editorial bias.

### The Solution: Dual-Consensus Verification (50% L1 + 50% NLP)
FactVerify implements a **hybrid dual-layer consensus architecture**:
1. **Immutable On-Chain Governance (`newsDetection.sol`)**: Manages verification rounds, evaluator accreditation, and tamper-proof per-article voting on Ethereum.
2. **Offline FastAPI NLP & XAI Engine (`fastapi_server.py`)**: Extracts multi-source claims (text, URLs, `.pdf`, `.docx`, `.txt`), computes credibility confidence + explainable AI (XAI) signals, and continuously retrains from verified round outcomes.
3. **50/50 Settlement & Cryptographic Proof**: Combines **50% Human Evaluator Consensus** with **50% Transformer/NLP Confidence** into a final verdict backed by IPFS content identifiers and printable A4 QR certificates.

---

## 🏛 System Architecture

```mermaid
flowchart TD
    subgraph INGESTION["1. Multi-Source Ingestion & IPFS Layer"]
        A1["Web Article URL"] --> EXT["FastAPI NLP Microservice\n(fastapi_server.py · Port 5000)"]
        A2["Documents (.pdf, .docx, .txt)"] --> EXT
        A3["Direct Headline / Claim Text"] --> EXT
        EXT --> IPFS["IPFS Evidence Pinning\n(utils/ipfs.js)"]
    end

    subgraph NLP_SERVICE["2. Offline NLP & Continuous Learning Layer"]
        EXT --> P1["Feature Extraction & XAI Heuristics"]
        P1 --> P2["Transformer / SGD Classifier Inference"]
        P2 --> P3["Credibility Score & Linguistic Signals"]
        FEED["Consensus Feedback (/api/feedback)"] -->|Incremental Retrain| P2
    end

    subgraph BLOCKCHAIN["3. Ethereum Ledger (Ganache GUI · Port 7545 · Network 5777)"]
        SC["Smart Contract (newsDetection.sol)"]
        SC --> S1["Admin Profile & Round Lifecycle"]
        SC --> S2["Accredited Evaluator Registry"]
        SC --> S3["Per-Article Voting & ZK-Nullifier Mode"]
        SC --> S4["Immutable Authentic / Fake Tallies"]
    end

    subgraph FRONTEND["4. FactVerify React DApp (Port 3000) & Chrome Extension"]
        LP["Landing Page (/) & Portal Gateway (/Login)"]
        UI1["Admin Console (AddNews, Evaluator Verification)"]
        UI2["Evaluator Workspace (Registration, Verification Feed)"]
        UI3["Consensus Ledger & Dual AI Synthesis (50/50)"]
        CERT["Printable A4 QR Authenticity Certificates"]
    end

    INGESTION -->|Extracted Payload & CID| FRONTEND
    FRONTEND -->|MetaMask Tx: addNews / vote| BLOCKCHAIN
    BLOCKCHAIN -->|On-Chain Tallies| UI3
    NLP_SERVICE -->|AI Confidence & XAI| UI3
    UI3 -->|0.50 L1 + 0.50 NLP| CERT
    UI3 -->|Stream Verified Outcome| FEED
```

---

## 🚀 Key Features & Innovations

### 1. Landing Page & Segregated Dual-Portal Gateway
- **Public Landing Page (`/`)**: Introduces the FactVerify protocol with an interactive **Dual-Consensus Specimen** demonstrating live 50/50 L1 + NLP scoring, pipeline stages, ZK privacy, and certificate previews.
- **Role-Segregated Authentication (`/Login`)**: Separates **Administrator Console** (`root auth` + MetaMask) and **Evaluator Workspace** (on-chain registration + admin accreditation check) via `PortalLogin.js`.

### 2. Multi-Source Content Ingestion & IPFS Pinning
- **Web Link Scraping**: Extracts headlines, article body text, and OpenGraph imagery via BeautifulSoup.
- **Document Parsing**: Supports `.pdf` (`pypdf`), `.docx` (`python-docx`), and `.txt` uploads, extracting embedded media to `app/public/uploads/`.
- **IPFS Evidence Pinning**: Anchors full article payloads to deterministic IPFS content identifiers (`utils/ipfs.js` & `app/public/ipfs_store/`).

### 3. Independent Per-Article Voting & ZK-Nullifier Shield
- Evaluators can vote once per published claim via `hasEvaluatedNews[newsId][address]`.
- Optional **ZK-Nullifier Mode (`utils/zkVoting.js`)** shields wallet-level correlation during contentious rounds while preserving on-chain uniqueness.

### 4. Dual-Consensus Synthesis & Printable QR Certificates
- **Visual Analytics (`Final_Outcomes.js`)**: Side-by-side breakdown of Ethereum human consensus (50%) and Transformer/NLP confidence (50%) with search/filter controls and ratio bars.
- **Printable A4 Certificates (`VerificationCertificateModal.js`)**: Exports single-page cryptographic authenticity reports with embedded **QR verification codes** (`qrcode.react`).

### 5. Closed-Loop Continuous NLP Learning & Chrome Extension
- Finalized consensus outcomes can be streamed directly to `/api/feedback` to update model weights and log training history in `NLP/continuous_learning_data.json`.
- Includes an unpacked **Chrome Extension (`chrome-extension/`)** for quick in-browser claim checks against the local service.

---

## 📂 Directory Structure

```text
├── contracts/                        # Ethereum Solidity Smart Contracts
│   ├── Migrations.sol                # Truffle migration state tracking
│   └── newsDetection.sol             # Core fact-checking smart contract
├── migrations/                       # Truffle deployment scripts
│   ├── 1_initial_migration.js        # Deploy Migrations contract
│   └── 2_deploy_contracts.js         # Deploy newsDetection contract
├── fastapi_server.py                 # Primary FastAPI NLP, Scraping & XAI Microservice (Port 5000)
├── nlp_server.py                     # Legacy Flask NLP fallback server
├── NLP/                              # NLP datasets, notebooks, and saved models
│   ├── classifying_fake_news_*.ipynb # Model training & evaluation notebooks
│   ├── continuous_learning_data.json # Continuous learning feedback logs
│   ├── keras_metadata.pb             # Saved Keras model metadata
│   └── saved_model.pb                # Saved TensorFlow model weights
├── chrome-extension/                 # Browser extension for inline claim verification
│   ├── manifest.json                 # Extension manifest (MV3)
│   ├── background.js / content.js    # Page extraction & background messaging
│   └── popup.html / popup.js         # Extension UI
├── app/                              # React.js Frontend DApp (Warm Sand / Light-Grey Theme)
│   ├── public/
│   │   ├── ipfs_store/               # Local deterministic IPFS evidence store
│   │   ├── uploads/                  # Extracted document images
│   │   ├── logo.png                  # Borderless FactVerify brand mark
│   │   └── index.html                # HTML template (JetBrains Mono)
│   ├── src/
│   │   ├── component/
│   │   │   ├── Landing/LandingPage.js            # Public landing page & live specimen
│   │   │   ├── Auth/PortalLogin.js               # Segregated Admin & Evaluator gateway
│   │   │   ├── Admin/AddNews/AddNews.js          # Multi-source claim publisher
│   │   │   ├── Admin/Verification/Verification.js# Evaluator accreditation & revocation
│   │   │   ├── Voting/Voting.js                  # Evaluator verification feed & ZK toggle
│   │   │   ├── Registration/Registration.js      # On-chain evaluator registration
│   │   │   ├── Outcomes/Outcomes.js              # Consensus ledger & tallies
│   │   │   ├── Final_Outcomes/Final_Outcomes.js  # 50/50 Dual AI synthesis & retrain
│   │   │   ├── Navbar/                           # Navigation, NavigationAdmin, TopHeader
│   │   │   ├── ConfirmModal.js                   # Web3 transaction confirmation modal
│   │   │   ├── NewsDetailModal.js                # Full claim & evidence reader modal
│   │   │   ├── VerificationCertificateModal.js   # Printable A4 QR authenticity certificate
│   │   │   ├── RouteProgress.js / SkeletonLoader.js / Toast.js
│   │   │   ├── Home.js / UserHome.js / AdminOnly.js / NotInit.js
│   │   ├── contracts/                # Compiled Truffle ABI artifacts (newsDetection.json)
│   │   ├── utils/                    # ipfs.js & zkVoting.js helpers
│   │   ├── getWeb3.js                # Web3 & MetaMask provider initialization
│   │   ├── App.js                    # React Router & route transitions
│   │   └── index.css                 # Tailwind CSS, print rules & animations
│   ├── package.json                  # React dependencies
│   └── tailwind.config.js            # Warm Sand & Obsidian theme config
├── truffle-config.js                 # Ganache GUI (7545) & Solidity 0.5.16 settings
├── run.bat                           # Interactive multi-process Windows launcher
├── HOW_TO_RUN.md                     # Step-by-step setup walkthrough
└── README.md                         # Project documentation
```

---

## 💻 Prerequisites & System Requirements

| Software / Tool | Recommended Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | `v16.x` – `v20.x` | Truffle execution & React runtime |
| **npm** | `v8.x` or higher | Frontend dependency manager |
| **Truffle Suite** | `v5.11.5` | Smart contract compilation & deployment |
| **Ganache GUI** | Latest | Local Ethereum blockchain (`127.0.0.1:7545`, Network ID `5777`) |
| **MetaMask** | Browser Extension | Web3 wallet & transaction signing |
| **Python** | `3.8` – `3.11` | FastAPI NLP microservice, scraping & ML inference |

---

## ⚡ Quick Start (One-Click Launcher)

For Windows users, run the interactive launcher at the repository root:

```cmd
.\run.bat
```

Select **`[A]`** to launch Ganache, the Python NLP backend (`127.0.0.1:5000`), and the React DApp (`http://localhost:3000`).

---

## 🛠 Manual Step-by-Step Installation & Execution

### 1. Clone the Repository
```bash
git clone https://github.com/Ramakrishna61505/blockchain-mis-info.git
cd blockchain-mis-info
```

### 2. Start Ganache GUI
Open **Ganache GUI** (Quickstart Workspace) listening on **`127.0.0.1:7545`** with Network ID **`5777`**.
> - **Account 0**: Administrator / Contract Deployer.  
> - **Account 1+**: Evaluators / Fact-Checkers.

### 3. Compile & Migrate Smart Contracts
```powershell
$env:APPDATA = "$pwd\.truffle_data"
npx truffle compile
npx truffle migrate --reset
```
*Exports updated ABI artifacts to `app/src/contracts/newsDetection.json`.*

### 4. Install & Launch the FastAPI NLP Microservice
```bash
pip install fastapi uvicorn python-multipart requests scikit-learn numpy beautifulsoup4 pypdf python-docx lxml
python fastapi_server.py
```
*Listens on `http://127.0.0.1:5000` (health check at `/api/health`).*

### 5. Install & Run the React DApp
```powershell
cd app
npm install --legacy-peer-deps
$env:NODE_OPTIONS="--openssl-legacy-provider"
npm start
```
*Opens in your browser at `http://localhost:3000` (unauthenticated visitors see the Landing Page at `/`, and `Launch App` routes to `/Login`).*

---

## 🦊 MetaMask Wallet & Ganache Configuration

1. Install **MetaMask** from [metamask.io](https://metamask.io).
2. Add the local Ganache network manually:
   - **Network Name**: `Ganache Localhost`
   - **New RPC URL**: `http://127.0.0.1:7545`
   - **Chain ID**: `1337` (or `5777` depending on Ganache workspace settings)
   - **Currency Symbol**: `ETH`
3. Import **Account (0)** (Admin) and **Account (1)** (Evaluator) private keys from Ganache into MetaMask.

---

## 📜 Smart Contract Specification (`newsDetection.sol`)

- **Solidity Version**: `^0.5.16` (200 optimizer runs)
- **Ganache Port / Network**: `127.0.0.1:7545` (`5777`)

### Key Data Structures
```solidity
struct News {
    uint256 newsId;
    string newsPost;        // Pipe-delimited / JSON metadata (headline, body, media, source)
    uint256 voteCount;      // Authentic votes
    uint256 fakeCount;      // Misinformation votes
    uint256 votePercetage;
}

struct Evaluator {
    address evaluatorAddress;
    string name;
    string idn;
    string profession;
    bool isVerified;        // Authorized by Administrator
    bool hasVoted;
    bool isRegistered;
}
```

### Core Functions
| Function | Access | Description |
| :--- | :--- | :--- |
| `setnewsDetectionDetails(...)` | `onlyAdmin` | Initializes round metadata and starts evaluation (`start = true`). |
| `addNews(string _newsPost)` | `onlyAdmin` | Publishes a new claim record to `newsDetails`. |
| `registerAsEvaluator(...)` | Public | Submits evaluator credentials for admin verification. |
| `verifyEvaluator(bool, address)` | `onlyAdmin` | Approves or revokes an evaluator's voting privileges. |
| `vote(uint256 newsId, bool isFake)` | Verified Evaluator | Records an immutable vote per article (`hasEvaluatedNews`). |
| `hasEvaluatorVoted(newsId, address)` | Public View | Returns `true` if the evaluator already voted on `newsId`. |
| `endnewsDetection()` | `onlyAdmin` | Concludes the active verification round. |

---

## ❓ Troubleshooting & FAQs

1. **"Transaction has been reverted by the EVM" when voting**
   - Ensure the round is active (`start == true`), your wallet is verified by the Admin, and you haven't already voted on that `newsId`. If needed, redeploy with `npx truffle migrate --reset`.
2. **NLP service offline / `"Failed to fetch"` on port `5000`**
   - Run `python fastapi_server.py` and verify `http://127.0.0.1:5000/api/health` returns `online`.
3. **OpenSSL 3.0 error (`ERR_OSSL_EVP_UNSUPPORTED`) on Node 17+**
   - Set `$env:NODE_OPTIONS = "--openssl-legacy-provider"` before `npm start`.
4. **Truffle `EPERM` config error on Windows**
   - Set `$env:APPDATA = "$pwd\.truffle_data"` before running `truffle compile` or `truffle migrate`.
5. **MetaMask "Nonce too high" after restarting Ganache**
   - MetaMask -> Settings -> Advanced -> **Clear activity and nonce data**.

---

## 📄 Project Information & Author

- **Creator & Lead Developer**: Ramakrishna ([@Ramakrishna61505](https://github.com/Ramakrishna61505))
- **License**: MIT License — open for academic, educational, and research extension.
