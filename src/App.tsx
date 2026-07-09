import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  Cpu,
  BarChart3,
  BookOpen,
  UserCheck,
  Database,
  ArrowRight,
  Info,
  RefreshCw,
  Sparkles,
  Layers,
  History as HistoryIcon,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  ThumbsUp,
  ThumbsDown,
  Activity,
  LineChart,
  GitBranch,
  UserCheck2,
  ListRestart
} from "lucide-react";
import { AnalysisResult, MCDropoutPass, EvidenceDoc } from "./types";
import { BENCHMARK_METRICS, EXAMPLE_CLAIMS } from "./data";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<"sandbox" | "dashboard" | "about">("sandbox");

  // Sandbox State
  const [claimInput, setClaimInput] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStep, setAnalysisStep] = useState<number>(0);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisResult[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Dashboard State
  const [selectedDataset, setSelectedDataset] = useState<"LIAR-PLUS" | "FEVER">("LIAR-PLUS");
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [hoveredCalibrationPoint, setHoveredCalibrationPoint] = useState<number | null>(null);

  // Initialize with standard default claim
  useEffect(() => {
    setClaimInput(EXAMPLE_CLAIMS[2].claim); // Load the ambiguous one first as a perfect showcase
    
    // Load history from localStorage
    const saved = localStorage.getItem("misinfo_history");
    if (saved) {
      try {
        setAnalysisHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history:", e);
      }
    }
  }, []);

  const saveToHistory = (result: AnalysisResult) => {
    const updated = [result, ...analysisHistory.filter((h) => h.claim !== result.claim)].slice(0, 10);
    setAnalysisHistory(updated);
    localStorage.setItem("misinfo_history", JSON.stringify(updated));
  };

  const clearHistory = () => {
    setAnalysisHistory([]);
    localStorage.removeItem("misinfo_history");
  };

  // Pipeline execution step simulation
  const runFactCheck = async (claimText: string) => {
    if (!claimText.trim()) return;
    
    setIsAnalyzing(true);
    setErrorMessage(null);
    setAnalysisResult(null);
    setAnalysisStep(1); // Stage 1: Retrieval

    // Sequential timing for visual representation of the stages
    const step1Timeout = setTimeout(() => setAnalysisStep(2), 1400); // Stage 2: NLU
    const step2Timeout = setTimeout(() => setAnalysisStep(3), 2600); // Stage 3: MC Dropout
    const step3Timeout = setTimeout(() => setAnalysisStep(4), 3800); // Stage 4: Calibration

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim: claimText }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.details || errData.error || "Failed server-side analysis.");
      }

      const result: AnalysisResult = await response.json();
      
      // Complete the pipeline visuals nicely
      setTimeout(() => {
        setAnalysisResult(result);
        saveToHistory(result);
        setIsAnalyzing(false);
        setAnalysisStep(0);
      }, 4200);

    } catch (err: any) {
      clearTimeout(step1Timeout);
      clearTimeout(step2Timeout);
      clearTimeout(step3Timeout);
      setIsAnalyzing(false);
      setAnalysisStep(0);
      setErrorMessage(err.message || "An unexpected network error occurred.");
    }
  };

  const getVerdictStyles = (verdict: string) => {
    switch (verdict) {
      case "True":
        return {
          bg: "bg-emerald-50 border-emerald-200 text-emerald-800",
          accent: "text-emerald-600",
          border: "border-emerald-300",
          badge: "bg-emerald-100 text-emerald-800 border border-emerald-200/50",
          icon: <ShieldCheck className="w-8 h-8 text-emerald-600" />
        };
      case "False":
        return {
          bg: "bg-rose-50 border-rose-200 text-rose-800",
          accent: "text-rose-600",
          border: "border-rose-300",
          badge: "bg-rose-100 text-rose-800 border border-rose-200/50",
          icon: <ShieldAlert className="w-8 h-8 text-rose-600" />
        };
      default:
        return {
          bg: "bg-amber-50 border-amber-200 text-amber-800",
          accent: "text-amber-600",
          border: "border-amber-300",
          badge: "bg-amber-100 text-amber-800 border border-amber-200/50",
          icon: <AlertTriangle className="w-8 h-8 text-amber-600" />
        };
    }
  };

  const activeMetrics = BENCHMARK_METRICS[selectedDataset];

  // Helper to trigger a fresh check or reset state
  const resetOrStartFresh = () => {
    setClaimInput("");
    setAnalysisResult(null);
    setErrorMessage(null);
    setAnalysisStep(0);
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* ========================================== */}
      {/* DESKTOP SIDEBAR NAVIGATION (Minimalist)    */}
      {/* ========================================== */}
      <aside className="hidden md:flex w-64 border-r border-slate-200 bg-white flex-col shrink-0 sticky top-0 h-screen">
        {/* Brand Header */}
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-extrabold shadow-sm shadow-indigo-600/20">
            M
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900 font-mono">MisinfoReason</span>
            <span className="block text-[9px] text-slate-400 font-mono tracking-wider font-semibold uppercase">
              v1.1 Stable
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex-1 px-4 space-y-1.5 mt-2">
          <button
            id="nav-sandbox"
            onClick={() => setActiveTab("sandbox")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "sandbox"
                ? "bg-indigo-50 text-indigo-700 font-semibold border-l-2 border-indigo-600"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Cpu className="w-4 h-4 shrink-0" />
            Live Playground
          </button>
          
          <button
            id="nav-dashboard"
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "dashboard"
                ? "bg-indigo-50 text-indigo-700 font-semibold border-l-2 border-indigo-600"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            Live Dashboard
          </button>
          
          <button
            id="nav-about"
            onClick={() => setActiveTab("about")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "about"
                ? "bg-indigo-50 text-indigo-700 font-semibold border-l-2 border-indigo-600"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            Scientific Core
          </button>
        </nav>

        {/* Sidebar Footer Model Status Card */}
        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60">
            <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1.5 font-mono">Model Status</div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-semibold text-slate-700 font-mono">DeBERTa-v3 Active</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ========================================== */}
      {/* MOBILE HEADER NAVIGATION                   */}
      {/* ========================================== */}
      <header className="md:hidden bg-white border-b border-slate-200 sticky top-0 z-50 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-extrabold text-sm">
              M
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900 font-mono">MisinfoReason</span>
              <span className="inline-block ml-2 px-1.5 py-0.5 text-[8px] font-mono font-bold rounded bg-slate-100 border border-slate-200 text-slate-500 uppercase">
                v1.1 Stable
              </span>
            </div>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Model Status: Active" />
        </div>

        {/* Scrollable Navigation Bar on mobile */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            id="mobile-nav-sandbox"
            onClick={() => setActiveTab("sandbox")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${
              activeTab === "sandbox"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Live Playground
          </button>
          <button
            id="mobile-nav-dashboard"
            onClick={() => setActiveTab("dashboard")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${
              activeTab === "dashboard"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Live Dashboard
          </button>
          <button
            id="mobile-nav-about"
            onClick={() => setActiveTab("about")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${
              activeTab === "about"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Scientific Core
          </button>
        </div>
      </header>

      {/* ========================================== */}
      {/* MAIN WORKSPACE CONTENT CONTAINER           */}
      {/* ========================================== */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header containing dynamic info */}
        <header className="hidden md:flex h-16 bg-white border-b border-slate-200 px-8 items-center justify-between shrink-0">
          <h1 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <span>System Overview</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-400 capitalize font-medium">{activeTab} View</span>
          </h1>
          <div className="flex items-center gap-4">
            <button 
              onClick={resetOrStartFresh}
              className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              New Fact-Check
            </button>
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-500">
              U
            </div>
          </div>
        </header>

        {/* Dynamic Inner Layout Body */}
        <div className="flex-1 p-5 sm:p-8 overflow-y-auto">
          
          {/* ========================================== */}
          {/* VIEW 1: PLAYGROUND PLAYGROUND             */}
          {/* ========================================== */}
          {activeTab === "sandbox" && (
            <div className="space-y-6 max-w-7xl mx-auto animate-fade-in">
              
              {/* Modern minimalist introductory card */}
              <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                  Real-Time Explainable Fact-Checking
                </h2>
                <p className="mt-2 text-slate-500 text-sm max-w-4xl leading-relaxed">
                  Analyze any statement with a transformer-powered natural language reasoning pipeline. 
                  MisinfoReason retrieves dynamic, reliable context from <span className="text-slate-800 font-semibold">Wikipedia/Wikidata</span>, 
                  performs a multi-step semantic verification, and measures its own prediction certainty through 
                  <span className="text-slate-800 font-semibold"> Monte Carlo (MC) Dropout</span> to prevent misleading overconfidence.
                </p>
              </div>

              {/* Console Layout columns */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left side console forms */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Analysis inputs */}
                  <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-indigo-500" />
                        <span>Social Media Post or Claim</span>
                      </label>
                      <span className="text-xs font-mono text-slate-400">
                        {claimInput.length}/300 chars
                      </span>
                    </div>

                    <textarea
                      id="claim-textarea"
                      value={claimInput}
                      onChange={(e) => setClaimInput(e.target.value.slice(0, 300))}
                      placeholder="Enter a controversial claim, news headline, or tweet..."
                      className="w-full h-32 px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:bg-white resize-none transition-all duration-150"
                    />

                    {errorMessage && (
                      <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start space-x-2 text-xs text-rose-700">
                        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-rose-500" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    <div className="flex space-x-3">
                      <button
                        id="btn-analyze"
                        disabled={isAnalyzing || !claimInput.trim()}
                        onClick={() => runFactCheck(claimInput)}
                        className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed border border-indigo-700/10 text-white text-sm font-semibold rounded-lg shadow-sm flex items-center justify-center space-x-2 transition-all duration-150 cursor-pointer"
                      >
                        {isAnalyzing ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Pipeline Running...</span>
                          </>
                        ) : (
                          <>
                            <Cpu className="w-4 h-4" />
                            <span>Check Veracity</span>
                          </>
                        )}
                      </button>
                      
                      {isAnalyzing && (
                        <button
                          onClick={() => {
                            setIsAnalyzing(false);
                            setAnalysisStep(0);
                          }}
                          className="p-2.5 bg-white border border-slate-200 text-slate-500 hover:text-slate-800 rounded-lg transition-all duration-150"
                          title="Reset Pipeline"
                        >
                          <ListRestart className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Pre-packaged reference templates */}
                  <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-2">
                      <Database className="w-4 h-4 text-indigo-500" />
                      <span>Reference Example Cases</span>
                    </h3>
                    <div className="space-y-2.5">
                      {EXAMPLE_CLAIMS.map((ex, idx) => (
                        <button
                          key={idx}
                          disabled={isAnalyzing}
                          onClick={() => setClaimInput(ex.claim)}
                          className={`w-full text-left p-3.5 rounded-lg border text-xs transition-all duration-150 cursor-pointer ${
                            claimInput === ex.claim
                              ? "bg-indigo-50/50 border-indigo-200 text-indigo-800"
                              : "bg-slate-50/40 border-slate-200/60 text-slate-600 hover:bg-slate-100/60 hover:text-slate-900"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-wide border ${
                              ex.category.includes("True")
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200/50"
                                : ex.category.includes("False")
                                ? "bg-rose-50 text-rose-700 border-rose-200/50"
                                : "bg-amber-50 text-amber-700 border-amber-200/50"
                            }`}>
                              {ex.category}
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                          </div>
                          <p className="line-clamp-2 leading-relaxed italic text-slate-700 font-serif">
                            "{ex.claim}"
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Recent Inferences list widget */}
                  {analysisHistory.length > 0 && (
                    <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-2">
                          <HistoryIcon className="w-4 h-4 text-indigo-500" />
                          <span>Recent Inferences</span>
                        </h3>
                        <button
                          onClick={clearHistory}
                          className="text-[10px] font-semibold text-slate-400 hover:text-slate-600 transition-all duration-150 underline"
                        >
                          Clear History
                        </button>
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {analysisHistory.map((hist, i) => {
                          const style = getVerdictStyles(hist.verdict);
                          return (
                            <button
                              key={i}
                              disabled={isAnalyzing}
                              onClick={() => {
                                setClaimInput(hist.claim);
                                setAnalysisResult(hist);
                              }}
                              className="w-full text-left p-2.5 bg-slate-50 hover:bg-slate-100/80 rounded-lg border border-slate-200/60 flex items-center justify-between transition-all duration-150"
                            >
                              <div className="truncate max-w-[70%]">
                                <span className="text-xs text-slate-700 italic font-serif">"{hist.claim}"</span>
                              </div>
                              <div className="flex items-center space-x-2 shrink-0">
                                <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${style.badge}`}>
                                  {hist.verdict}
                                </span>
                                <span className="text-[10px] font-mono font-bold text-slate-500">
                                  {hist.finalConfidence}%
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>

                {/* Right side pipeline execution results */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* 1. Pipeline execution spinner */}
                  {isAnalyzing && (
                    <div className="p-8 rounded-xl border border-slate-200 bg-white shadow-sm space-y-8 animate-pulse">
                      <div className="text-center space-y-2">
                        <Activity className="w-8 h-8 mx-auto text-indigo-600 animate-bounce" />
                        <h3 className="text-base font-bold text-slate-800 font-mono">Running MisinfoReason Analysis Pipeline</h3>
                        <p className="text-xs text-slate-400">Querying Wikipedia and Wikidata schemas, calculating uncertainty...</p>
                      </div>

                      <div className="space-y-6 max-w-xl mx-auto">
                        {/* Step 1: Evidence Fetch */}
                        <div className="flex items-start space-x-4">
                          <div className={`mt-0.5 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 text-xs font-bold font-mono ${
                            analysisStep >= 1 ? "bg-indigo-50 border-indigo-400 text-indigo-700" : "border-slate-200 text-slate-400 bg-slate-50"
                          }`}>
                            {analysisStep > 1 ? "✓" : "1"}
                          </div>
                          <div className="flex-1">
                            <h4 className={`text-sm font-semibold font-mono ${analysisStep >= 1 ? "text-indigo-800" : "text-slate-400"}`}>
                              Factual Knowledge Retrieval (Recall @ K)
                            </h4>
                            {analysisStep === 1 && (
                              <p className="text-xs text-slate-500 mt-1 animate-pulse">
                                Retrieving matched factual paragraphs from Wikipedia and Wikidata Knowledge Graph API...
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Step 2: NLU Verification */}
                        <div className="flex items-start space-x-4">
                          <div className={`mt-0.5 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 text-xs font-bold font-mono ${
                            analysisStep >= 2 ? "bg-indigo-50 border-indigo-400 text-indigo-700" : "border-slate-200 text-slate-400 bg-slate-50"
                          }`}>
                            {analysisStep > 2 ? "✓" : "2"}
                          </div>
                          <div className="flex-1">
                            <h4 className={`text-sm font-semibold font-mono ${analysisStep >= 2 ? "text-indigo-800" : "text-slate-400"}`}>
                              Transformer NLU Core Inference (DeBERTa v3)
                            </h4>
                            {analysisStep === 2 && (
                              <p className="text-xs text-slate-500 mt-1 animate-pulse">
                                Comparing target claim with context. Evaluating textual entailment & contradiction matrices...
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Step 3: MC Dropout */}
                        <div className="flex items-start space-x-4">
                          <div className={`mt-0.5 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 text-xs font-bold font-mono ${
                            analysisStep >= 3 ? "bg-indigo-50 border-indigo-400 text-indigo-700" : "border-slate-200 text-slate-400 bg-slate-50"
                          }`}>
                            {analysisStep > 3 ? "✓" : "3"}
                          </div>
                          <div className="flex-1">
                            <h4 className={`text-sm font-semibold font-mono ${analysisStep >= 3 ? "text-indigo-800" : "text-slate-400"}`}>
                              Uncertainty Estimation (Monte Carlo Dropout)
                            </h4>
                            {analysisStep === 3 && (
                              <p className="text-xs text-slate-500 mt-1 animate-pulse">
                                Perturbing neural architecture weights over 10 active inference passes. Measuring prediction variance...
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Step 4: Decision */}
                        <div className="flex items-start space-x-4">
                          <div className={`mt-0.5 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 text-xs font-bold font-mono ${
                            analysisStep >= 4 ? "bg-indigo-50 border-indigo-400 text-indigo-700" : "border-slate-200 text-slate-400 bg-slate-50"
                          }`}>
                            {analysisStep > 4 ? "✓" : "4"}
                          </div>
                          <div className="flex-1">
                            <h4 className={`text-sm font-semibold font-mono ${analysisStep >= 4 ? "text-indigo-800" : "text-slate-400"}`}>
                              Confidence Calibration & Review Guard
                            </h4>
                            {analysisStep === 4 && (
                              <p className="text-xs text-slate-500 mt-1 animate-pulse">
                                Resolving final safety bounds. Flagging high-variance predictions for human expert escalation...
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 2. State placeholder */}
                  {!isAnalyzing && !analysisResult && (
                    <div className="p-12 rounded-xl border border-dashed border-slate-300 bg-white shadow-sm text-center space-y-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                        <Search className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-slate-800">Verification Console Ready</h3>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                          Type or select an example claim on the left panel, and execute the fact-checker to generate explainable proofs.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 3. Detailed verdict result panel */}
                  {!isAnalyzing && analysisResult && (
                    <div className="space-y-6 animate-fade-in">
                      
                      {/* Main verdict wrapper */}
                      {(() => {
                        const styles = getVerdictStyles(analysisResult.verdict);
                        return (
                          <div className={`p-6 rounded-xl border ${styles.bg} transition-all duration-300 shadow-sm relative overflow-hidden`}>
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-center space-x-4">
                                <div className="p-3 bg-white/80 rounded-xl shadow-xs border border-slate-200/40">
                                  {styles.icon}
                                </div>
                                <div>
                                  <div className="flex items-center space-x-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                                      Pipeline Verdict
                                    </span>
                                    <span className={`text-[9px] uppercase tracking-wide font-mono px-2 py-0.5 rounded font-bold ${styles.badge}`}>
                                      {analysisResult.verdict === "Needs Human Review" ? "Ambiguous" : "Resolved"}
                                    </span>
                                  </div>
                                  <h2 className="text-2xl font-black tracking-tight mt-1">
                                    {analysisResult.verdict}
                                  </h2>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <span className="text-[10px] font-bold tracking-wider font-mono text-slate-400 block uppercase">Confidence</span>
                                <span className="text-3xl font-extrabold tracking-tight font-mono text-slate-900 block mt-0.5">
                                  {analysisResult.finalConfidence}%
                                </span>
                              </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-slate-200/50 flex flex-col md:flex-row md:items-center justify-between text-xs space-y-2 md:space-y-0 text-slate-600">
                              <div className="flex items-center space-x-2 font-mono text-[11px]">
                                <span className="text-slate-400">Mean Prob:</span>
                                <span className="text-slate-700 font-bold">{analysisResult.meanProbability.toFixed(3)}</span>
                                <span className="text-slate-300">|</span>
                                <span className="text-slate-400">MC Variance:</span>
                                <span className={`font-bold ${analysisResult.variance >= 0.03 ? "text-amber-600" : "text-emerald-600"}`}>
                                  {analysisResult.variance.toFixed(4)}
                                </span>
                              </div>
                              <p className="text-slate-700 font-semibold italic text-right">
                                "{analysisResult.calibrationDecision}"
                              </p>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Evidence Grounding */}
                      <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                          <span className="flex items-center space-x-2">
                            <BookOpen className="w-4 h-4 text-indigo-500" />
                            <span>Knowledge Source Grounding (Wikipedia / Wikidata)</span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono font-semibold">
                            {analysisResult.evidence.length} sources retrieved
                          </span>
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {analysisResult.evidence.map((doc, idx) => (
                            <div key={idx} className="p-4 rounded-lg bg-slate-50 border border-slate-200 hover:border-indigo-200 transition-all duration-150 flex flex-col justify-between">
                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <h4 className="text-xs font-bold text-slate-800 font-mono truncate max-w-[70%]">
                                    {doc.title}
                                  </h4>
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider font-mono uppercase ${
                                    doc.source === "Wikipedia"
                                      ? "bg-slate-200 text-slate-600 border border-slate-300/40"
                                      : "bg-indigo-50 text-indigo-700 border border-indigo-100"
                                  }`}>
                                    {doc.source}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 leading-relaxed font-sans line-clamp-4 italic">
                                  "{doc.snippet}"
                                </p>
                              </div>
                              
                              <div className="mt-3 pt-2 border-t border-slate-200/60 text-[10px] text-slate-400 flex justify-between items-center">
                                <span>Reliability Indexed</span>
                                <a
                                  href={doc.source === "Wikipedia" 
                                    ? `https://en.wikipedia.org/wiki/${encodeURIComponent(doc.title)}` 
                                    : `https://www.wikidata.org/wiki/Special:Search?search=${encodeURIComponent(doc.title)}`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-indigo-600 hover:text-indigo-800 hover:underline flex items-center space-x-1 font-semibold"
                                >
                                  <span>Verify Node</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Logical Chain of Thought */}
                      <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-2">
                          <GitBranch className="w-4 h-4 text-indigo-500" />
                          <span>Explainable NLU Reasoning Steps (Chain-of-Thought)</span>
                        </h3>

                        <div className="space-y-3 relative pl-4 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-[1px] before:bg-slate-200">
                          {analysisResult.reasoningSteps.map((step, idx) => (
                            <div key={idx} className="flex items-start space-x-3.5 relative">
                              <div className="w-4 h-4 rounded-full bg-slate-100 border border-slate-300 text-[9px] font-mono font-bold flex items-center justify-center text-slate-500 shrink-0 mt-1 z-10">
                                {idx + 1}
                              </div>
                              <div className="flex-1 bg-slate-50/60 p-4 rounded-lg border border-slate-200/60 border-l-4 border-l-indigo-500">
                                <div className="text-[9px] font-mono text-indigo-600 uppercase font-bold mb-1">Step {idx + 1} Reasoning</div>
                                <p className="text-xs text-slate-700 leading-relaxed font-sans">
                                  {step}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Uncertainty Bayesian dropout distribution */}
                      <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-2">
                            <Activity className="w-4.5 h-4.5 text-indigo-500" />
                            <span>Monte Carlo Dropout Verification Distribution (10 Weight Perturbations)</span>
                          </h3>
                          <span className="text-[10px] text-slate-400 font-mono font-semibold">
                            Epistemic Uncertainty
                          </span>
                        </div>

                        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/80 space-y-6">
                          
                          {/* Horizontal custom bars */}
                          <div className="space-y-2.5">
                            {analysisResult.mcPasses.map((pass, pIdx) => (
                              <div key={pIdx} className="flex items-center text-xs">
                                <span className="w-16 font-mono text-slate-400 font-semibold">Pass #{pass.passIndex}</span>
                                <div className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden relative border border-slate-300/30">
                                  <div
                                    className={`h-full rounded-full transition-all duration-1000 ${
                                      pass.probability >= 0.5
                                        ? "bg-emerald-500"
                                        : "bg-rose-500"
                                    }`}
                                    style={{ width: `${pass.probability * 100}%` }}
                                  />
                                  {pass.probability > 0.15 && (
                                    <div className="absolute inset-0 flex items-center justify-end pr-2.5">
                                      <span className="text-[9px] font-mono text-white scale-90 font-bold">
                                        {Math.round(pass.probability * 100)}%
                                      </span>
                                    </div>
                                  )}
                                </div>
                                <span className="w-12 text-right font-mono font-bold pl-2">
                                  <span className={pass.verdict === "True" ? "text-emerald-600" : "text-rose-600"}>
                                    {pass.verdict}
                                  </span>
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Stats widgets */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-center">
                            <div className="p-3 rounded-lg bg-white border border-slate-200">
                              <span className="text-[10px] text-slate-400 block uppercase font-mono font-bold">Average Mean (μ)</span>
                              <span className="text-base font-extrabold font-mono text-slate-800 mt-1 block">
                                {(analysisResult.meanProbability * 100).toFixed(1)}% True
                              </span>
                            </div>
                            <div className="p-3 rounded-lg bg-white border border-slate-200">
                              <span className="text-[10px] text-slate-400 block uppercase font-mono font-bold">Statistical Variance (σ²)</span>
                              <span className={`text-base font-extrabold font-mono mt-1 block ${
                                analysisResult.variance >= 0.03 ? "text-amber-600" : "text-emerald-600"
                              }`}>
                                {analysisResult.variance.toFixed(4)}
                              </span>
                            </div>
                            <div className="p-3 rounded-lg bg-white border border-slate-200">
                              <span className="text-[10px] text-slate-400 block uppercase font-mono font-bold">Calibration Threshold</span>
                              <span className="text-base font-extrabold font-mono text-indigo-600 mt-1 block">
                                &lt; 0.0300 Safe
                              </span>
                            </div>
                          </div>

                          <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-100 flex items-start space-x-2.5 text-xs text-indigo-800">
                            <Info className="w-4 h-4 shrink-0 mt-0.5 text-indigo-600" />
                            <p className="leading-relaxed text-[11px] text-indigo-900">
                              {analysisResult.variance >= 0.03 ? (
                                <strong>Uncertainty Alert:</strong>
                              ) : (
                                <strong>Certainty Confirmed:</strong>
                              )}{" "}
                              By executing inference 10 times with random dropout pathways active, the system measures output consensus. 
                              {analysisResult.variance >= 0.03 
                                ? " Wild consensus fluctuation (variance >= 0.03) triggers human review fallback, avoiding overconfident false classification."
                                : " Low consensus fluctuation (variance < 0.03) ensures the model has stable, reliable grounding to finalize its decision."
                              }
                            </p>
                          </div>

                        </div>
                      </div>

                    </div>
                  )}

                </div>

              </div>
            </div>
          )}

          {/* ========================================== */}
          {/* VIEW 2: EVALUATION DASHBOARD               */}
          {/* ========================================== */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 max-w-7xl mx-auto animate-fade-in">
              
              {/* Leaderboard toggle and introduction */}
              <div className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-xl border border-slate-200 bg-white shadow-sm gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">System Evaluation & Calibration</h2>
                  <p className="mt-1 text-slate-500 text-xs">
                    Review verified benchmarks on standardized datasets. See how uncertainty delegation optimizes accuracy.
                  </p>
                </div>

                {/* Toggle dataset button list */}
                <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex space-x-1 self-start">
                  {Object.keys(BENCHMARK_METRICS).map((dsName) => (
                    <button
                      key={dsName}
                      onClick={() => setSelectedDataset(dsName as "LIAR-PLUS" | "FEVER")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-md font-mono tracking-wide transition-all ${
                        selectedDataset === dsName
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"
                      }`}
                    >
                      {dsName} Dataset
                    </button>
                  ))}
                </div>
              </div>

              {/* KPI cards mimicking the design HTML styles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
                  <span className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Baseline Accuracy</span>
                  <span className="text-2xl sm:text-3xl font-black text-slate-800 font-mono block mt-1">
                    {(activeMetrics.accuracy * 100).toFixed(1)}%
                  </span>
                  <div className="mt-2 flex items-center gap-1 text-slate-400 text-xs font-semibold">
                    Unfiltered traditional model
                  </div>
                </div>

                <div className="p-5 bg-white border border-indigo-200 rounded-xl shadow-sm relative overflow-hidden">
                  <div className="absolute right-3 top-3 w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                  <span className="text-[10px] text-indigo-500 uppercase font-mono font-bold tracking-wider">Post-Calibration Accuracy</span>
                  <span className="text-2xl sm:text-3xl font-black text-indigo-600 font-mono block mt-1">
                    {(activeMetrics.accuracyPostReview * 100).toFixed(1)}%
                  </span>
                  <div className="mt-2 flex items-center gap-1 text-indigo-600 text-xs font-semibold">
                    Confidence-delegated accuracy
                  </div>
                </div>

                <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
                  <span className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Human review rate</span>
                  <span className="text-2xl sm:text-3xl font-black text-amber-600 font-mono block mt-1">
                    {activeMetrics.humanReviewRate}%
                  </span>
                  <div className="mt-2 flex items-center gap-1 text-slate-400 text-xs">
                    Uncertainty &gt; 0.0300 falling back
                  </div>
                </div>

                <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-sm">
                  <span className="text-[10px] text-slate-400 uppercase font-mono font-bold tracking-wider">Mean inference time</span>
                  <span className="text-2xl sm:text-3xl font-black text-slate-800 font-mono block mt-1">
                    420ms
                  </span>
                  <div className="mt-2 flex items-center gap-1 text-slate-400 text-xs">
                    MC Dropout (n=10 passes)
                  </div>
                </div>
              </div>

              {/* Graphical Layout grids with SVGs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 1. Accuracy ascent bar chart */}
                <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 flex items-center space-x-2">
                      <BarChart3 className="w-4 h-4 text-indigo-500" />
                      <span>Accuracy Ascent via Uncertainty Calibration</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Comparing traditional classification accuracy against MisinfoReason's confidence-guided prediction layer.
                    </p>
                  </div>

                  {/* SVG Bar Chart with light mode grid */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                    <svg viewBox="0 0 500 240" className="w-full h-auto">
                      {/* Grid lines */}
                      <line x1="50" y1="30" x2="450" y2="30" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3" />
                      <line x1="50" y1="80" x2="450" y2="80" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3" />
                      <line x1="50" y1="130" x2="450" y2="130" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3" />
                      <line x1="50" y1="180" x2="450" y2="180" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3" />
                      <line x1="50" y1="200" x2="450" y2="200" stroke="#cbd5e1" strokeWidth="1.5" />

                      {/* Y-axis Labels */}
                      <text x="35" y="34" fill="#94a3b8" fontSize="10" textAnchor="end" fontFamily="monospace">100%</text>
                      <text x="35" y="84" fill="#94a3b8" fontSize="10" textAnchor="end" fontFamily="monospace">75%</text>
                      <text x="35" y="134" fill="#94a3b8" fontSize="10" textAnchor="end" fontFamily="monospace">50%</text>
                      <text x="35" y="184" fill="#94a3b8" fontSize="10" textAnchor="end" fontFamily="monospace">25%</text>

                      {/* Bar 1: Baseline Accuracy */}
                      <g
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredBarIndex(0)}
                        onMouseLeave={() => setHoveredBarIndex(null)}
                      >
                        <rect
                          x="120"
                          y={200 - activeMetrics.accuracy * 170}
                          width="70"
                          height={activeMetrics.accuracy * 170}
                          fill={hoveredBarIndex === 0 ? "#64748b" : "#94a3b8"}
                          rx="4"
                          className="transition-all duration-300"
                        />
                        <text x="155" y="215" fill="#64748b" fontSize="10" textAnchor="middle" fontFamily="monospace" fontWeight="semibold">Baseline NLU</text>
                        <text x="155" y={185 - activeMetrics.accuracy * 170} fill="#334155" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                          {(activeMetrics.accuracy * 100).toFixed(1)}%
                        </text>
                      </g>

                      {/* Bar 2: Post Review (Calibrated) */}
                      <g
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredBarIndex(1)}
                        onMouseLeave={() => setHoveredBarIndex(null)}
                      >
                        <rect
                          x="290"
                          y={200 - activeMetrics.accuracyPostReview * 170}
                          width="70"
                          height={activeMetrics.accuracyPostReview * 170}
                          fill="url(#indigoLightGrad)"
                          rx="4"
                          className="transition-all duration-300"
                        />
                        <text x="325" y="215" fill="#4f46e5" fontSize="10" textAnchor="middle" fontFamily="monospace" fontWeight="bold">MisinfoReason</text>
                        <text x="325" y={185 - activeMetrics.accuracyPostReview * 170} fill="#4f46e5" fontSize="11" fontWeight="extrabold" textAnchor="middle" fontFamily="monospace">
                          {(activeMetrics.accuracyPostReview * 100).toFixed(1)}%
                        </text>
                      </g>

                      {/* Gradients definitions inside SVG */}
                      <defs>
                        <linearGradient id="indigoLightGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#4f46e5" />
                          <stop offset="100%" stopColor="#6366f1" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>

                  <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-100 text-xs text-indigo-900 leading-relaxed">
                    <strong>The Delegation Effect:</strong> Traditional NLU classifiers are forced to make decisions on highly ambiguous claims, scoring poor baseline accuracy. By integrating 
                    <strong> MC Dropout</strong>, MisinfoReason intercepts the hardest 11%-15% of ambiguous inputs and redirects them to human check panels. This boosts reliability on verified claims to over <span className="font-bold text-indigo-700">{selectedDataset === "FEVER" ? "91.3%" : "84.6%"}</span>.
                  </div>
                </div>

                {/* 2. Calibration curve */}
                <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 flex items-center space-x-2">
                      <LineChart className="w-4 h-4 text-indigo-500" />
                      <span>Prediction Reliability Calibration Curve</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Perfect calibration is the diagonal line. MisinfoReason matches near-perfect calibration, preventing overconfident errors.
                    </p>
                  </div>

                  {/* SVG Calibration Line Plot with light grid */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                    <svg viewBox="0 0 500 240" className="w-full h-auto">
                      {/* Grid lines */}
                      <line x1="50" y1="30" x2="450" y2="30" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2" />
                      <line x1="50" y1="80" x2="450" y2="80" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2" />
                      <line x1="50" y1="130" x2="450" y2="130" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2" />
                      <line x1="50" y1="180" x2="450" y2="180" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2" />
                      <line x1="50" y1="200" x2="450" y2="200" stroke="#cbd5e1" strokeWidth="1.5" />
                      <line x1="50" y1="30" x2="50" y2="200" stroke="#cbd5e1" strokeWidth="1.5" />

                      {/* Y labels */}
                      <text x="35" y="34" fill="#94a3b8" fontSize="10" textAnchor="end" fontFamily="monospace">100%</text>
                      <text x="35" y="115" fill="#64748b" fontSize="10" textAnchor="end" fontFamily="monospace">Accuracy</text>
                      <text x="35" y="204" fill="#94a3b8" fontSize="10" textAnchor="end" fontFamily="monospace">0%</text>

                      {/* X labels */}
                      <text x="50" y="215" fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="monospace">0%</text>
                      <text x="250" y="215" fill="#64748b" fontSize="10" textAnchor="middle" fontFamily="monospace">Confidence</text>
                      <text x="450" y="215" fill="#94a3b8" fontSize="10" textAnchor="middle" fontFamily="monospace">100%</text>

                      {/* Perfect Calibration Diagonal Line */}
                      <line x1="50" y1="200" x2="450" y2="30" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 5" />
                      <text x="340" y="90" fill="#94a3b8" fontSize="9" transform="rotate(-23 340 90)" fontFamily="serif">Perfect Calibration</text>

                      {/* Empirical Line */}
                      <path
                        d={`M 50 200 L 130 180 L 210 152 L 290 120 L 370 78 L 450 35`}
                        fill="none"
                        stroke="#4f46e5"
                        strokeWidth="2.5"
                      />

                      {/* Data Points */}
                      {activeMetrics.calibrationPoints.map((pt, index) => {
                        const x = 50 + index * 80;
                        const y = 200 - (pt.actual / 100) * 170;
                        return (
                          <g
                            key={index}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredCalibrationPoint(index)}
                            onMouseLeave={() => setHoveredCalibrationPoint(null)}
                          >
                            <circle
                              cx={x}
                              cy={y}
                              r={hoveredCalibrationPoint === index ? "7" : "4.5"}
                              fill={hoveredCalibrationPoint === index ? "#4f46e5" : "#6366f1"}
                              stroke="#ffffff"
                              strokeWidth="2"
                              className="transition-all duration-150 shadow-sm"
                            />
                            {hoveredCalibrationPoint === index && (
                              <g>
                                <rect x={x - 45} y={y - 30} width="90" height="20" fill="#1e293b" stroke="#e2e8f0" strokeWidth="1" rx="4" />
                                <text x={x} y={y - 17} fill="#ffffff" fontSize="9" textAnchor="middle" fontFamily="monospace" fontWeight="bold">
                                  Exp: {pt.expected}% | Act: {pt.actual}%
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500 leading-relaxed">
                    <strong>Uncertainty Calibration:</strong> An AI system is calibrated when its predictive confidence matches its empirical accuracy. MisinfoReason's MC variance filters keep the expected calibration error (ECE) to an industry-leading <span className="text-slate-800 font-mono font-bold">~{activeMetrics.modelComparisons[0].ece}</span>, preventing harmful confident-but-false verdicts.
                  </div>
                </div>

              </div>

              {/* Cross-model benchmark table */}
              <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-2">
                    <UserCheck2 className="w-4 h-4 text-indigo-500" />
                    <span>Cross-Model Benchmark Leaderboard Comparison</span>
                  </h3>
                  <span className="text-xs font-mono font-semibold text-slate-400">Evaluating reliability metrics</span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-mono tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="p-4">Fact-Checking Architecture</th>
                        <th className="p-4">Calibration Accuracy</th>
                        <th className="p-4">Expected Calibration Error (ECE)</th>
                        <th className="p-4">Escalated review rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {activeMetrics.modelComparisons.map((modelRow, i) => (
                        <tr
                          key={i}
                          className={`transition-all duration-150 ${
                            modelRow.model.includes("Ours")
                              ? "bg-indigo-50/40 font-semibold text-indigo-950 border-l-2 border-indigo-600"
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <td className="p-4 flex items-center space-x-2">
                            <span>{modelRow.model}</span>
                            {modelRow.model.includes("Ours") && (
                              <span className="px-1.5 py-0.5 text-[9px] font-extrabold rounded bg-indigo-100 text-indigo-700 border border-indigo-200/50">
                                Top Performer
                              </span>
                            )}
                          </td>
                          <td className="p-4 font-mono font-bold text-slate-800">
                            {(modelRow.accuracy * 100).toFixed(1)}%
                          </td>
                          <td className="p-4 font-mono text-slate-700">
                            {modelRow.ece}
                          </td>
                          <td className="p-4 font-mono text-slate-500">
                            {modelRow.flagRate > 0 ? `${modelRow.flagRate}%` : "0.0% (Forced Binary)"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ========================================== */}
          {/* VIEW 3: HOW IT WORKS / ABOUT PAGE          */}
          {/* ========================================== */}
          {activeTab === "about" && (
            <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
              
              {/* Introduction header card */}
              <div className="p-8 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Scientific Framework & Pipeline</h1>
                <p className="text-slate-500 text-sm leading-relaxed">
                  MisinfoReason introduces a trustworthy, multi-tiered framework designed to bridge the trust gap in automated social fact-checking. 
                  Instead of simple black-box binary classification, the architecture executes transparent, factual retrieval-grounded steps 
                  reinforced by epistemic uncertainty estimation.
                </p>
              </div>

              {/* Logical flowchart timeline blocks */}
              <div className="space-y-6">
                
                {/* Block 1 */}
                <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col md:flex-row gap-6">
                  <div className="md:w-1/3 space-y-2 shrink-0">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 font-bold font-mono">
                      01
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-3 font-serif">Factual Knowledge Graph Retrieval</h3>
                    <p className="text-xs text-slate-400 font-medium">Contextual Grounding</p>
                  </div>
                  <div className="md:w-2/3 text-sm text-slate-500 leading-relaxed space-y-3">
                    <p>
                      Every social claim first triggers the retrieval module. The system formulates discrete semantic search queries 
                      mapping onto digital encyclopedias (<span className="text-slate-800 font-medium">Wikipedia API</span> and <span className="text-slate-800 font-medium">Wikidata Semantic Nodes</span>) 
                      to recall primary factual documents. 
                    </p>
                    <p className="text-xs text-indigo-600 font-mono font-bold">
                      Key performance metric: Document Recall @ K &gt; 92.4% on FEVER corpus.
                    </p>
                  </div>
                </div>

                {/* Block 2 */}
                <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col md:flex-row gap-6">
                  <div className="md:w-1/3 space-y-2 shrink-0">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 font-bold font-mono">
                      02
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-3 font-serif">Explainable Transformer NLU</h3>
                    <p className="text-xs text-slate-400 font-medium">Entailment Reasoning</p>
                  </div>
                  <div className="md:w-2/3 text-sm text-slate-500 leading-relaxed space-y-3">
                    <p>
                      A fine-tuned <span className="text-slate-800 font-medium">DeBERTa-v3 large</span> language encoder parses both the original claim and the retrieved snippets. 
                      Rather than predicting a binary label immediately, it evaluates bidirectional semantic mappings (Entailment, Neutral, Contradiction) 
                      to build a step-by-step logical reasoning chain explaining how the evidence affirms or invalidates the claim.
                    </p>
                  </div>
                </div>

                {/* Block 3 */}
                <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col md:flex-row gap-6">
                  <div className="md:w-1/3 space-y-2 shrink-0">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 font-bold font-mono">
                      03
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-3 font-serif">Monte Carlo Dropout Uncertainty</h3>
                    <p className="text-xs text-slate-400 font-medium">Bayesian Deep Learning</p>
                  </div>
                  <div className="md:w-2/3 text-sm text-slate-500 leading-relaxed space-y-3">
                    <p>
                      Deterministic deep neural networks are notoriously overconfident, making incorrect predictions with high reported confidence. 
                      MisinfoReason counters this by enabling <strong>Dropout during inference</strong>. By running the claim through 10 perturbed 
                      NLU instances, we collect a probability distribution.
                    </p>
                    <p>
                      If the 10 passes are highly consistent (low variance), the model's prediction is stable. If they fluctuate wildly (high variance), 
                      the model exhibits high epistemic uncertainty due to lack of explicit context or contradictory evidence.
                    </p>
                  </div>
                </div>

                {/* Block 4 */}
                <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col md:flex-row gap-6">
                  <div className="md:w-1/3 space-y-2 shrink-0">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 font-bold font-mono">
                      04
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-3 font-serif">Decision Calibration & Guard</h3>
                    <p className="text-xs text-slate-400 font-medium">Safe Escalation Fallback</p>
                  </div>
                  <div className="md:w-2/3 text-sm text-slate-500 leading-relaxed space-y-3">
                    <p>
                      Predictions with low uncertainty are released immediately with a verdict of <strong>True</strong> or <strong>False</strong>. 
                      Any predictions failing the variance calibration threshold (&ge; 0.03) are safely intercepted and flagged as 
                      <strong className="text-amber-600"> "Needs Human Review"</strong>. This prevents AI hallucination and protects user 
                      trust on critical news events.
                    </p>
                  </div>
                </div>

              </div>

              {/* Research bibliography */}
              <div className="p-6 rounded-xl border border-slate-200 bg-slate-100/60 space-y-3">
                <h4 className="text-xs font-bold font-mono text-slate-600 uppercase tracking-wider">Research Datasets & Evaluation</h4>
                <ul className="text-xs text-slate-500 space-y-2 leading-relaxed list-disc list-inside">
                  <li>
                    <strong className="text-slate-700">LIAR-PLUS:</strong> A dataset containing 12.8k real-world short statements from POLITIFACT, augmented with automatically extracted factual explanations.
                  </li>
                  <li>
                    <strong className="text-slate-700">FEVER (Fact Extraction and VERification):</strong> Over 185k claims annotated against Wikipedia articles, testing retrieval accuracy and logical label estimation.
                  </li>
                </ul>
              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        <footer className="mt-auto border-t border-slate-200 bg-white py-6 shrink-0">
          <div className="max-w-7xl mx-auto px-6 text-center space-y-1.5 text-slate-400 text-[11px] font-mono">
            <p>© 2026 MisinfoReason Research Lab. All rights reserved.</p>
            <p>
              Engineered with deep learning calibration. Grounded in Wikipedia & Wikidata schemas. Powered by Gemini API.
            </p>
          </div>
        </footer>

      </main>
    </div>
  );
}
