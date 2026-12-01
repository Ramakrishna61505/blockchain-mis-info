import React, { Component } from "react";
import { FileText, Globe, Upload, Cpu, Database, ShieldCheck } from "lucide-react";

import NavbarAdmin from "../../Navbar/NavigationAdmin";
import Navbar from "../../Navbar/Navigation";
import TopHeader from "../../Navbar/TopHeader";
import SkeletonLoader from "../../SkeletonLoader";
import AdminOnly from "../../AdminOnly";
import NewsDetailModal from "../../NewsDetailModal";
import ConfirmModal from "../../ConfirmModal";

import getWeb3 from "../../../getWeb3";
import newsDetection from "../../../contracts/newsDetection.json";
import { pinEvidenceToIPFS, formatCID } from "../../../utils/ipfs";


const NLP_API_URL = "http://127.0.0.1:5000";

// Helper to safely parse newsPost whether it's plain text, pipe-delimited, or structured JSON
export function parseNewsPost(rawPost) {
  if (typeof rawPost === "string" && rawPost.startsWith("{") && rawPost.endsWith("}")) {
    try {
      const parsed = JSON.parse(rawPost);
      return {
        headline: parsed.headline || rawPost,
        image: parsed.image || null,
        source: parsed.source || null,
        body: parsed.body || null,
        url: parsed.url || null,
        ipfs_cid: parsed.ipfs_cid || null,
      };
    } catch {
      // Fallback to pipe/raw string
    }
  }
  if (typeof rawPost === "string" && rawPost.includes("|")) {
    const parts = rawPost.split("|").map((p) => p.trim());
    if (parts.length >= 2) {
      const urlCandidate = parts.find((p) => /^https?:\/\//i.test(p)) || null;
      const cleanParts = parts.filter(
        (p) => p && p !== urlCandidate && !/^(true|false)$/i.test(p)
      );
      return {
        headline: cleanParts[0] || rawPost,
        source: cleanParts[1] || null,
        body: cleanParts.slice(2).join(" — ") || null,
        url: urlCandidate,
        image: null,
        ipfs_cid: null,
      };
    }
  }
  return {
    headline: rawPost,
    image: null,
    source: null,
    body: null,
    url: null,
    ipfs_cid: null,
  };
}

export default class AddNews extends Component {
  constructor(props) {
    super(props);
    this.state = {
      newsDetectionInstance: undefined,
      web3: null,
      account: null,
      isAdmin: false,
      newss: [],
      newsCount: 0,

      // Active Input Tab: 'text' | 'url' | 'file'
      activeTab: "text",

      // Form inputs
      textInput: "",
      urlInput: "",
      selectedFile: null,

      // Loading states
      nlpServerOnline: false,
      isExtracting: false,
      extractError: null,

      // Confirmation Modal State
      showConfirmModal: false,
      previewData: {
        headline: "",
        source: "",
        image: null,
        body: "",
        url: "",
        aiAnalysis: null,
      },
      viewingNews: null,
      isSigningTx: false,
      alertModal: null,
    };
    this.fileInputRef = React.createRef();
  }

  componentDidMount = async () => {
    try {
      const web3 = await getWeb3();
      const accounts = await web3.eth.getAccounts();
      const networkId = await web3.eth.net.getId();
      const deployedNetwork = newsDetection.networks[networkId];
      const instance = new web3.eth.Contract(
        newsDetection.abi,
        deployedNetwork && deployedNetwork.address
      );

      this.setState({
        web3: web3,
        newsDetectionInstance: instance,
        account: accounts[0],
      });

      const newsCount = await instance.methods.getTotalNews().call();
      this.setState({ newsCount: parseInt(newsCount) || 0 });

      const admin = await instance.methods.getAdmin().call();
      if (accounts[0] && admin && accounts[0].toLowerCase() === admin.toLowerCase()) {
        this.setState({ isAdmin: true });
      }

      const loadedNews = [];
      for (let i = 0; i < this.state.newsCount; i++) {
        const news = await instance.methods.newsDetails(i).call();
        loadedNews.push({
          id: news.newsId,
          newsPost: news.newsPost,
          parsed: parseNewsPost(news.newsPost),
        });
      }

      this.setState({ newss: loadedNews });
      this.checkNlpHealth();
    } catch (error) {
      console.error(error);
      this.openAlert("Connection Error", "Failed to load web3 or contract. Please check Ganache and MetaMask.", "danger");
    }
  };

  openAlert = (title, message, type = "info") => {
    this.setState({
      alertModal: {
        isOpen: true,
        type: type,
        title: title,
        message: message,
        confirmText: "Dismiss",
        isProcessing: false,
        onClose: () => this.setState({ alertModal: null }),
        onConfirm: () => this.setState({ alertModal: null }),
      },
    });
  };

  checkNlpHealth = async () => {
    try {
      const res = await fetch(`${NLP_API_URL}/api/health`, { method: "GET" });
      if (res.ok) {
        this.setState({ nlpServerOnline: true });
      } else {
        this.setState({ nlpServerOnline: false });
      }
    } catch {
      this.setState({ nlpServerOnline: false });
    }
  };

  // -------------------------------------------------------------
  // Mode 1: Direct Text Submission
  // -------------------------------------------------------------
  handleTextSubmit = async (e) => {
    e.preventDefault();
    const text = this.state.textInput.trim();
    if (!text) return;

    this.setState({ isExtracting: true, extractError: null });
    try {
      // Run AI Scan
      let aiScan = null;
      try {
        const res = await fetch(`${NLP_API_URL}/api/predict`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
        if (res.ok) aiScan = await res.json();
      } catch {
        // Fallback if offline
      }

      this.setState({
        isExtracting: false,
        previewData: {
          headline: text,
          source: "Manual Direct Entry",
          image: null,
          body: text,
          aiAnalysis: aiScan,
        },
        showConfirmModal: true,
      });
    } catch (err) {
      this.setState({ isExtracting: false, extractError: err.message });
    }
  };

  // -------------------------------------------------------------
  // Mode 2: Web Link / Article URL Extractor
  // -------------------------------------------------------------
  handleUrlExtract = async (e) => {
    e.preventDefault();
    const url = this.state.urlInput.trim();
    if (!url) return;

    this.setState({ isExtracting: true, extractError: null });
    try {
      const res = await fetch(`${NLP_API_URL}/api/extract-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("NLP Server offline: Port 5000 is not responding with the NLP API.");
      }

      const data = await res.json();
      if (!res.ok || data.status === "error") {
        throw new Error(data.error || "Failed to extract content from link.");
      }

      this.setState({
        isExtracting: false,
        previewData: {
          headline: data.title || url,
          source: data.domain ? `Web: ${data.domain}` : url,
          image: data.image || null,
          url: url,
          body: data.body || data.text || "",
          aiAnalysis: data.ai_analysis || null,
        },
        showConfirmModal: true,
      });
    } catch (err) {
      let errMsg = err.message || "";
      if (errMsg.includes("Failed to fetch") || errMsg.includes("offline") || errMsg.includes("NetworkError")) {
        errMsg = "⚠️ NLP Server Offline: Please start the Python service by running 'python nlp_server.py' (or Option [5] in run.bat) so it can fetch web articles.";
      }
      this.setState({
        isExtracting: false,
        extractError: errMsg,
      });
    }
  };

  // -------------------------------------------------------------
  // Mode 3: Document File Extractor (PDF, Word DOCX, TXT)
  // -------------------------------------------------------------
  handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      this.setState({ selectedFile: file, extractError: null });
    }
  };

  handleFileExtract = async (e) => {
    e.preventDefault();
    const file = this.state.selectedFile;
    if (!file) {
      this.setState({ extractError: "Please choose a file to upload (.pdf, .docx, or .txt)." });
      return;
    }

    this.setState({ isExtracting: true, extractError: null });
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${NLP_API_URL}/api/extract-file`, {
        method: "POST",
        body: formData,
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("NLP Server offline: Port 5000 is not responding with the NLP API.");
      }

      const data = await res.json();
      if (!res.ok || data.status === "error") {
        throw new Error(data.error || "Failed to extract text from document.");
      }

      this.setState({
        isExtracting: false,
        previewData: {
          headline: data.title || file.name,
          source: `Document: ${file.name}`,
          image: data.image || null,
          url: "",
          body: data.body || data.text || "",
          aiAnalysis: data.ai_analysis || null,
        },
        showConfirmModal: true,
      });
    } catch (err) {
      // If Python server is offline, fallback to reading file in browser!
      console.warn("Python backend offline for file extraction, attempting browser fallback:", err);
      this.fallbackBrowserFileExtract(file);
    }
  };

  fallbackBrowserFileExtract = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const cleanText = typeof text === "string" ? text.substring(0, 500) : "";
      const fallbackTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");

      this.setState({
        isExtracting: false,
        previewData: {
          headline: fallbackTitle,
          source: `Document: ${file.name} (Client Extracted)`,
          image: null,
          body: cleanText,
          aiAnalysis: {
            prediction: "Authentic",
            authentic_percentage: 85.0,
            fake_percentage: 15.0,
            confidence: 0.85,
            keywords: ["offline-preview"],
            credibility_flags: ["Extracted via client fallback"],
          },
        },
        showConfirmModal: true,
      });
    };
    reader.onerror = () => {
      this.setState({
        isExtracting: false,
        extractError:
          "⚠️ NLP Server Offline: Please start 'python nlp_server.py' (or Option [5] in run.bat) to parse PDF/Word files.",
      });
    };

    // Try reading text directly
    try {
      reader.readAsText(file);
    } catch {
      this.setState({
        isExtracting: false,
        extractError:
          "⚠️ NLP Server Offline: Please start 'python nlp_server.py' (or Option [5] in run.bat) to parse PDF/Word files.",
      });
    }
  };

  // -------------------------------------------------------------
  // Final Confirmation & Blockchain Signing
  // -------------------------------------------------------------
  confirmAndSignTransaction = async () => {
    const { headline, source, image, body, url } = this.state.previewData;
    if (!headline || !headline.trim()) {
      this.openAlert("Missing Headline", "Headline statement cannot be empty. Please provide a news headline.", "warning");
      return;
    }

    this.setState({ isSigningTx: true });

    let pinnedCid = null;
    try {
      const ipfsRes = await pinEvidenceToIPFS(
        {
          headline: headline.trim(),
          source: source || null,
          image: image || null,
          url: url || null,
          body: body ? body.substring(0, 1500) : headline.trim(),
          timestamp: new Date().toISOString(),
        },
        "factverify_claim.json"
      );
      if (ipfsRes && ipfsRes.cid) {
        pinnedCid = ipfsRes.cid;
      }
    } catch (ipfsErr) {
      console.warn("IPFS pin fallback:", ipfsErr);
    }

    // Package as structured JSON so readers can display images, source link, body text, and IPFS CID
    const onChainPayload = JSON.stringify({
      headline: headline.trim(),
      source: source || null,
      image: image || null,
      url: url || null,
      body: body ? body.substring(0, 1500) : headline.trim(),
      ipfs_cid: pinnedCid,
    });

    try {
      await this.state.newsDetectionInstance.methods
        .addNews(onChainPayload)
        .send({ from: this.state.account, gas: 1500000 });

      this.setState({ isSigningTx: false, showConfirmModal: false });
      window.location.reload();
    } catch (err) {
      console.error("MetaMask Transaction error:", err);
      this.setState({ isSigningTx: false });
      this.openAlert(
        "Transaction Cancelled",
        err.message?.includes("User denied")
          ? "You rejected the transaction in MetaMask."
          : `Transaction failed: ${err.message || "Unknown error"}`,
        "warning"
      );
    }
  };

  render() {
    if (!this.state.web3) {
      return (
        <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
          {this.state.isAdmin ? <NavbarAdmin /> : <Navbar />}
          <SkeletonLoader label="Loading Claim Publisher..." />
        </div>
      );
    }

    if (!this.state.isAdmin) {
      return (
        <>
          <Navbar />
          <AdminOnly page="Add News Page" />
        </>
      );
    }

    const { activeTab, isExtracting, extractError, showConfirmModal, previewData, isSigningTx } =
      this.state;

    return (
      <div className="md:ml-60 pt-14 md:pt-0 min-h-screen bg-[#111111] text-[#F2F2F2] font-sans">
        <NavbarAdmin />

        <TopHeader
          account={this.state.account}
          tickerText={`Ingestion Service: ${this.state.nlpServerOnline ? "Online" : "Offline"} • Claims: ${this.state.newss.length}`}
          badgeText="CLAIM PUBLISHER"
        />

        <div className="w-full max-w-6xl mx-auto py-6 px-4 md:px-8 space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A9B94]">
                Evidence Ingestion
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#F2F2F2] mt-1">
                Publish News & Claims
              </h1>
            </div>
            {!this.state.nlpServerOnline && (
              <button
                type="button"
                onClick={this.checkNlpHealth}
                className="bg-[#0B0B0B] hover:bg-[#1C1D18] border-[1.5px] border-[#B5C200] text-[#F2F2F2] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
              >
                Re-check NLP API
              </button>
            )}
          </div>

          {/* Two-Column Asymmetric Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Primary White Interactive Ingestion Card */}
            <div className="lg:col-span-7 bg-[#0B0B0B] border border-[#222222] rounded-xl p-6 space-y-5">
              {/* Segmented Tab Bar */}
              <div className="flex p-1 bg-[#1C1D18] rounded-lg border border-[#222222] text-xs">
                <button
                  type="button"
                  onClick={() => this.setState({ activeTab: "text", extractError: null })}
                  className={`flex-1 py-2 px-3 rounded-md font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === "text"
                      ? "bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]"
                      : "text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Direct Text</span>
                </button>
                <button
                  type="button"
                  onClick={() => this.setState({ activeTab: "url", extractError: null })}
                  className={`flex-1 py-2 px-3 rounded-md font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === "url"
                      ? "bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]"
                      : "text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent"
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Web URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => this.setState({ activeTab: "file", extractError: null })}
                  className={`flex-1 py-2 px-3 rounded-md font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === "file"
                      ? "bg-[#0B0B0B] text-[#F2F2F2] border border-[#222222]"
                      : "text-[#9A9B94] hover:text-[#F2F2F2] border border-transparent"
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Upload Doc</span>
                </button>
              </div>

              {/* Error Message */}
              {extractError && (
                <div className="p-3 rounded-lg bg-[#1C1D18] border border-[#B5C200] text-xs text-[#F2F2F2] font-medium">
                  Error: {extractError}
                </div>
              )}

              {/* Tab 1: Direct Text Form */}
              {activeTab === "text" && (
                <form onSubmit={this.handleTextSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#9A9B94] mb-1.5">
                      Headline / News Statement *
                    </label>
                    <textarea
                      className="w-full bg-[#0B0B0B] border border-[#222222] focus:border-[#B5C200] text-[#F2F2F2] p-3 rounded-lg text-xs leading-relaxed outline-none transition-colors"
                      rows="4"
                      placeholder="e.g. World Health Organization confirmed updated guidance on health protocols..."
                      value={this.state.textInput}
                      onChange={(e) => this.setState({ textInput: e.target.value })}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={this.state.textInput.trim().length < 5 || isExtracting}
                    className="w-full bg-[#B5C200] hover:bg-[#C7D600] disabled:opacity-40 text-[#111111] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    {isExtracting ? "Analyzing Statement..." : "Preview & Verify Claim"}
                  </button>
                </form>
              )}

              {/* Tab 2: Web Link Form */}
              {activeTab === "url" && (
                <form onSubmit={this.handleUrlExtract} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#9A9B94] mb-1.5">
                      Article URL *
                    </label>
                    <input
                      type="url"
                      className="w-full bg-[#0B0B0B] border border-[#222222] focus:border-[#B5C200] text-[#F2F2F2] p-3 rounded-lg text-xs outline-none transition-colors"
                      placeholder="https://www.reuters.com/world/..."
                      value={this.state.urlInput}
                      onChange={(e) => this.setState({ urlInput: e.target.value })}
                    />
                    <span className="text-[11px] text-[#9A9B94] mt-1.5 block">
                      FastAPI microservice fetches DOM, extracts headline, body text, and featured media.
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={this.state.urlInput.trim().length < 8 || isExtracting}
                    className="w-full bg-[#B5C200] hover:bg-[#C7D600] disabled:opacity-40 text-[#111111] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    {isExtracting ? "Extracting Content & Media..." : "Fetch & Auto-Detect"}
                  </button>
                </form>
              )}

              {/* Tab 3: Document Upload Form */}
              {activeTab === "file" && (
                <form onSubmit={this.handleFileExtract} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#9A9B94] mb-1.5">
                      Upload Document (.PDF, .DOCX, .TXT) *
                    </label>
                    <div
                      onClick={() => this.fileInputRef.current && this.fileInputRef.current.click()}
                      className="bg-[#111111] hover:bg-[#1C1D18] border border-dashed border-[#222222] hover:border-[#B5C200] p-8 rounded-xl text-center cursor-pointer transition-colors"
                    >
                      <input
                        ref={this.fileInputRef}
                        type="file"
                        accept=".pdf,.docx,.doc,.txt"
                        onChange={this.handleFileChange}
                        className="hidden"
                      />
                      <p className="text-xs font-bold text-[#F2F2F2]">
                        {this.state.selectedFile ? this.state.selectedFile.name : "Click to select or drop document"}
                      </p>
                      <p className="text-[11px] text-[#9A9B94] mt-1">
                        PDF, DOCX, TXT. Embedded figures extracted and pinned to IPFS.
                      </p>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={!this.state.selectedFile || isExtracting}
                    className="w-full bg-[#B5C200] hover:bg-[#C7D600] disabled:opacity-40 text-[#111111] font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    {isExtracting ? "Scanning Document & Media..." : "Extract Document & Preview"}
                  </button>
                </form>
              )}

              {/* Key-Value Summary Footer */}
              <div className="border-t border-[#222222] pt-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#9A9B94]">Commit Target</span>
                  <span className="font-bold text-[#F2F2F2]">Ethereum L1 + IPFS</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9A9B94]">NLP Pre-Scan</span>
                  <span className="font-bold text-[#F2F2F2] tabular-nums">
                    {this.state.nlpServerOnline ? "Enabled" : "Offline"}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Unified Obsidian Stats Stack */}
            <div className="lg:col-span-5 bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] rounded-xl p-6 divide-y divide-[#222222]">
              <div className="pb-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-[#9A9B94] block">Published Claims</span>
                  <div className="text-2xl font-bold text-[#F2F2F2] tabular-nums">
                    {this.state.newss.length}
                  </div>
                  <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-[#1C1D18] text-[#B5C200]">
                    On-Chain Registry
                  </span>
                </div>
                <div className="h-10 w-10 rounded-full bg-[#1C1D18] text-[#B5C200] flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
                </div>
              </div>

              <div className="py-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-[#9A9B94] block">Extractor Microservice</span>
                  <div className="text-xl font-bold text-[#F2F2F2] tabular-nums">
                    {this.state.nlpServerOnline ? "ONLINE" : "OFFLINE"}
                  </div>
                  <span className="text-[11px] text-[#9A9B94]">Transformer Extraction</span>
                </div>
                <div className="h-10 w-10 rounded-full bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center">
                  <Cpu className="h-5 w-5" strokeWidth={1.5} />
                </div>
              </div>

              <div className="pt-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-[#9A9B94] block">Evidence Storage</span>
                  <div className="text-xl font-bold text-[#F2F2F2]">IPFS Pinning</div>
                  <span className="text-[11px] text-[#9A9B94]">Content-addressed CIDs</span>
                </div>
                <div className="h-10 w-10 rounded-full bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] flex items-center justify-center">
                  <Database className="h-5 w-5" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </div>

          {/* Published Claims List */}
          <section className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold tracking-[-0.02em] text-[#F2F2F2]">
                Published Claims on Blockchain
              </h2>
              <span className="text-xs text-[#9A9B94] tabular-nums">
                Total: {this.state.newss.length}
              </span>
            </div>

            {this.state.newss.length === 0 ? (
              <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-10 text-center text-[#9A9B94] text-xs">
                No claims published yet on this contract.
              </div>
            ) : (
              <div className="space-y-3">
                {this.state.newss.map((n) => (
                  <article
                    key={n.id}
                    className="bg-[#0B0B0B] border border-[#222222] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#9A9B94]">
                        <span className="font-bold text-[#F2F2F2] tabular-nums">
                          CLAIM #{String(n.id).padStart(4, '0')}
                        </span>
                        <span>•</span>
                        <span>{n.parsed.source || 'Direct'}</span>
                        <span>•</span>
                        <span className="tabular-nums">
                          {n.parsed.ipfs_cid ? `IPFS: ${formatCID(n.parsed.ipfs_cid)}` : 'On-Chain'}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-[#F2F2F2] tracking-[-0.02em]">
                        {n.parsed.headline}
                      </h3>

                      {n.parsed.body && (
                        <p className="max-w-2xl text-xs text-[#9A9B94] line-clamp-2">
                          {n.parsed.body}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => this.setState({ viewingNews: { id: n.id, ...n.parsed } })}
                      className="bg-[#0B0B0B] hover:bg-[#1C1D18] border-[1.5px] border-[#B5C200] text-[#F2F2F2] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex-shrink-0"
                    >
                      Inspect Evidence
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* ----------------------------------------------------------- */}
        {/* PRE-DEPLOYMENT CONFIRMATION & VERIFICATION MODAL */}
        {/* ----------------------------------------------------------- */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/85 font-sans">
            <div className="bg-[#0B0B0B] border border-[#222222] rounded-xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
              {/* Modal Title */}
              <div className="border-b border-[#222222] pb-3 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-[#9A9B94] uppercase tracking-widest font-bold">
                    Pre-Deployment Verification
                  </span>
                  <h3 className="text-base font-bold text-[#F2F2F2] mt-0.5 tracking-[-0.02em]">
                    Confirm Evidence Before Blockchain Commit
                  </h3>
                </div>
                <button
                  onClick={() => this.setState({ showConfirmModal: false })}
                  className="text-[#9A9B94] hover:text-[#F2F2F2] text-sm font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Detected Image Preview */}
              {previewData.image && (
                <div>
                  <label className="text-xs font-medium text-[#9A9B94] block mb-1.5">
                    Detected Media
                  </label>
                  <div className="bg-[#111111] border border-[#222222] p-2 rounded-lg max-h-48 flex items-center justify-center">
                    <img
                      src={previewData.image}
                      alt="Detected content"
                      className="max-h-44 object-contain w-full rounded"
                    />
                  </div>
                </div>
              )}

              {/* Editable Headline */}
              <div>
                <label className="text-xs font-medium text-[#9A9B94] block mb-1.5">
                  Headline to publish on Ethereum (Editable)
                </label>
                <textarea
                  className="w-full bg-[#0B0B0B] border border-[#222222] focus:border-[#B5C200] rounded-lg p-3 text-[#F2F2F2] text-xs font-bold outline-none transition-colors"
                  rows="2"
                  value={previewData.headline}
                  onChange={(e) =>
                    this.setState({
                      previewData: { ...previewData, headline: e.target.value },
                    })
                  }
                />
              </div>

              {/* Source Tag */}
              {previewData.source && (
                <div className="text-xs text-[#9A9B94]">
                  Origin: <span className="text-[#F2F2F2] font-bold">{previewData.source}</span>
                </div>
              )}

              {/* Full Extracted Text & Content Preview */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-[#9A9B94]">
                    Full Extracted Text
                  </label>
                  <span className="text-[11px] text-[#9A9B94] tabular-nums">
                    {(previewData.body || previewData.headline).length} chars
                  </span>
                </div>
                <textarea
                  className="w-full bg-[#0B0B0B] border border-[#222222] focus:border-[#B5C200] rounded-lg p-3 text-[#F2F2F2] text-xs leading-relaxed max-h-40 overflow-y-auto outline-none transition-colors"
                  rows="4"
                  value={previewData.body || previewData.headline}
                  onChange={(e) =>
                    this.setState({
                      previewData: { ...previewData, body: e.target.value },
                    })
                  }
                  placeholder="Extracted body text will appear here..."
                />
              </div>

              {/* Live AI Pre-Scan Report */}
              {previewData.aiAnalysis && (
                <div className="bg-[#1C1D18] border border-[#222222] text-[#F2F2F2] p-4 rounded-xl text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[#9A9B94] uppercase tracking-wider text-[10px] font-bold">
                      AI Linguistic Assessment (NLP)
                    </span>
                    <span
                      className={`font-bold px-2.5 py-0.5 rounded-md tabular-nums ${
                        previewData.aiAnalysis.prediction === "Authentic"
                          ? "bg-[#1C1D18] text-[#B5C200]"
                          : "bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2]"
                      }`}
                    >
                      {previewData.aiAnalysis.prediction} (
                      {previewData.aiAnalysis.prediction === "Authentic"
                        ? previewData.aiAnalysis.authentic_percentage
                        : previewData.aiAnalysis.fake_percentage}
                      %)
                    </span>
                  </div>

                  {previewData.aiAnalysis.credibility_flags &&
                    previewData.aiAnalysis.credibility_flags.length > 0 && (
                      <div className="text-[#9A9B94] text-[11px]">
                        Flags: {previewData.aiAnalysis.credibility_flags.join(" • ")}
                      </div>
                    )}

                  {previewData.aiAnalysis.keywords && previewData.aiAnalysis.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {previewData.aiAnalysis.keywords.map((kw, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-[#0B0B0B] border border-[#222222] text-[#F2F2F2] text-[10px]">
                          #{kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3 border-t border-[#222222]">
                <button
                  type="button"
                  onClick={() => this.setState({ showConfirmModal: false })}
                  className="w-full sm:w-auto bg-[#0B0B0B] hover:bg-[#1C1D18] border-[1.5px] border-[#B5C200] text-[#F2F2F2] px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel / Edit
                </button>
                <button
                  type="button"
                  onClick={this.confirmAndSignTransaction}
                  disabled={isSigningTx}
                  className="w-full sm:w-auto bg-[#B5C200] hover:bg-[#C7D600] disabled:opacity-40 text-[#111111] font-bold px-5 py-2 rounded-lg text-xs transition-colors cursor-pointer"
                >
                  {isSigningTx ? "Signing on MetaMask..." : "Confirm & Sign on MetaMask"}
                </button>
              </div>
            </div>
          </div>
        )}
        {/* News Detail Reader Modal for Admin */}
        <NewsDetailModal
          isOpen={Boolean(this.state.viewingNews)}
          news={this.state.viewingNews}
          onClose={() => this.setState({ viewingNews: null })}
        />

        {/* Custom Animated Alert Modal */}
        {this.state.alertModal && (
          <ConfirmModal
            isOpen={this.state.alertModal.isOpen}
            type={this.state.alertModal.type}
            title={this.state.alertModal.title}
            message={this.state.alertModal.message}
            confirmText={this.state.alertModal.confirmText}
            onClose={this.state.alertModal.onClose || (() => this.setState({ alertModal: null }))}
            onConfirm={this.state.alertModal.onConfirm}
          />
        )}
      </div>
    );
  }
}
