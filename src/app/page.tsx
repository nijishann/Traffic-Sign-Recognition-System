"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { CLASS_LABELS } from "@/lib/labels";
import { predict } from "@/lib/model";

type TopResult = { index: number; confidence: number };
type Result = {
  classIndex: number;
  confidence: number;
  topK: TopResult[];
  label: { en: string; bn: string };
};
type Lang = "bn" | "en";

const UI = {
  bn: {
    title: "ট্রাফিক সাইন শনাক্তকরণ সিস্টেম",
    subtitle: "ছবি আপলোড করুন — AI আপনাকে বলবে এটা কী ধরনের ট্রাফিক চিহ্ন",
    drag: "এখানে ছবি টেনে আনুন অথবা",
    browse: "ফাইল বেছে নিন",
    formats: "PNG, JPG, JPEG সমর্থিত",
    detecting: "শনাক্ত করা হচ্ছে...",
    loading: "মডেল লোড হচ্ছে... (প্রথমবার একটু সময় লাগবে)",
    result: "শনাক্তকৃত চিহ্ন",
    confidence: "নিশ্চয়তা",
    topResults: "সম্ভাব্য ফলাফল",
    voice: "ভয়েসে শুনুন",
    reset: "আবার চেষ্টা করুন",
    error: "মডেল লোড করতে সমস্যা হয়েছে। Page reload করুন।",
    author: "নির্মিত: নইমুল ইসলাম জিশান | Port City International University",
    accuracy: "মডেল নির্ভুলতা: ৯৯.১৬%",
    speaking: "বলা হচ্ছে...",
    loadingPct: "লোড হচ্ছে",
  },
  en: {
    title: "Traffic Sign Recognition System",
    subtitle: "Upload an image — AI will identify the traffic sign",
    drag: "Drag & drop image here or",
    browse: "Browse File",
    formats: "PNG, JPG, JPEG supported",
    detecting: "Detecting...",
    loading: "Loading model... (first time may take a moment)",
    result: "Detected Sign",
    confidence: "Confidence",
    topResults: "Top Results",
    voice: "Listen (Voice)",
    reset: "Try Again",
    error: "Failed to load model. Please reload the page.",
    author: "By: Noimul Islam Jishan | Port City International University",
    accuracy: "Model Accuracy: 99.16%",
    speaking: "Speaking...",
    loadingPct: "Loading",
  },
};

export default function Home() {
  const [lang, setLang] = useState<Lang>("bn");
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "detecting" | "done" | "error">("idle");
  const [loadPct, setLoadPct] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const t = UI[lang];

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    setResult(null);
    setStatus("idle");
    setErrorMsg("");
    const reader = new FileReader();
    reader.onload = (e) => setImage(e.target?.result as string);
    reader.readAsDataURL(file);
  }, []);

  useEffect(() => {
    if (!image) return;
    const img = imgRef.current;
    if (!img) return;
    const run = () => runPrediction(img);
    if (img.complete && img.naturalWidth > 0) run();
    else img.onload = run;
  }, [image]);

  const runPrediction = async (img: HTMLImageElement) => {
    setStatus("loading");
    setLoadPct(0);

    // Simulate load progress
    const interval = setInterval(() => {
      setLoadPct((p) => Math.min(p + 2, 90));
    }, 100);

    try {
      setStatus("detecting");
      const res = await predict(img);
      clearInterval(interval);
      setLoadPct(100);
      setResult({
        ...res,
        label: CLASS_LABELS[res.classIndex],
      });
      setStatus("done");
    } catch (e) {
      clearInterval(interval);
      console.error("Prediction error:", e);
      setErrorMsg(t.error);
      setStatus("error");
    }
  };

  const speak = () => {
    if (!result || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const text =
      lang === "bn"
        ? `এটি একটি ${result.label.bn} চিহ্ন। নিশ্চয়তা ${result.confidence.toFixed(1)} শতাংশ।`
        : `This is a ${result.label.en} sign. Confidence: ${result.confidence.toFixed(1)} percent.`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "bn" ? "bn-BD" : "en-US";
    u.rate = 0.9;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setStatus("idle");
    setErrorMsg("");
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const confColor = (c: number) =>
    c >= 85 ? "bg-green-500" : c >= 60 ? "bg-yellow-500" : "bg-red-500";
  const confTextColor = (c: number) =>
    c >= 85 ? "text-green-400" : c >= 60 ? "text-yellow-400" : "text-red-400";

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center text-xl">🚦</div>
            <div>
              <h1 className="text-base font-bold leading-tight">
                {lang === "bn" ? "ট্রাফিক সাইন AI" : "Traffic Sign AI"}
              </h1>
              <p className="text-xs text-blue-300">{t.accuracy}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-white/10 rounded-full p-1">
            <button
              onClick={() => setLang("bn")}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${lang === "bn" ? "bg-blue-500 text-white" : "text-white/60 hover:text-white"}`}
            >বাংলা</button>
            <button
              onClick={() => setLang("en")}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${lang === "en" ? "bg-blue-500 text-white" : "text-white/60 hover:text-white"}`}
            >English</button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-2 bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
            {t.title}
          </h2>
          <p className="text-white/50 text-sm max-w-lg mx-auto">{t.subtitle}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-start">
          {/* LEFT — Upload */}
          <div className="space-y-4">
            {!image ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all select-none
                  ${dragging ? "border-blue-400 bg-blue-500/20 scale-[1.02]" : "border-white/20 hover:border-blue-400 hover:bg-white/5"}`}
              >
                <div className="text-5xl mb-4">📷</div>
                <p className="text-white/60 text-sm mb-3">{t.drag}</p>
                <span className="inline-block px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-full text-sm font-semibold transition-colors">
                  {t.browse}
                </span>
                <p className="text-white/30 text-xs mt-3">{t.formats}</p>
              </div>
            ) : (
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-black/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imgRef}
                  src={image}
                  alt="Uploaded traffic sign"
                  className="w-full object-contain max-h-72"
                  crossOrigin="anonymous"
                />
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />

            {image && (
              <button
                onClick={reset}
                className="w-full py-3 rounded-xl border border-white/20 hover:bg-white/10 transition-colors text-white/60 hover:text-white text-sm"
              >
                ↩ {t.reset}
              </button>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { icon: "🎯", val: "99.16%", label: lang === "bn" ? "নির্ভুলতা" : "Accuracy" },
                { icon: "🏷️", val: "43", label: lang === "bn" ? "শ্রেণী" : "Classes" },
                { icon: "🧠", val: "CNN", label: lang === "bn" ? "মডেল" : "Model" },
              ].map((c) => (
                <div key={c.label} className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="text-xl mb-1">{c.icon}</div>
                  <div className="text-sm font-bold text-blue-300">{c.val}</div>
                  <div className="text-xs text-white/40">{c.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT — Result */}
          <div className="space-y-4">
            {/* Loading */}
            {(status === "loading" || status === "detecting") && (
              <div className="rounded-2xl bg-white/5 border border-white/10 p-8 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
                <p className="text-white/70 text-sm">
                  {status === "loading" ? t.loading : t.detecting}
                </p>
                {loadPct > 0 && (
                  <div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-blue-500 transition-all duration-300"
                        style={{ width: `${loadPct}%` }}
                      />
                    </div>
                    <p className="text-xs text-white/30 mt-1">{t.loadingPct}: {loadPct}%</p>
                  </div>
                )}
              </div>
            )}

            {/* Error */}
            {status === "error" && (
              <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-6 text-center space-y-3">
                <div className="text-4xl">⚠️</div>
                <p className="text-red-300 text-sm">{errorMsg}</p>
                <button
                  onClick={() => { if (imgRef.current) runPrediction(imgRef.current); }}
                  className="px-4 py-2 bg-red-600/50 hover:bg-red-600 rounded-lg text-sm transition-colors"
                >
                  {lang === "bn" ? "আবার চেষ্টা" : "Retry"}
                </button>
              </div>
            )}

            {/* Result */}
            {status === "done" && result && (
              <div className="space-y-3">
                {/* Main result */}
                <div className="rounded-2xl bg-gradient-to-br from-blue-600/20 to-cyan-600/10 border border-blue-400/30 p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">✅</span>
                    <span className="text-sm font-semibold text-green-300">{t.result}</span>
                  </div>

                  <div className="bg-white/5 rounded-xl p-4 text-center space-y-1">
                    <p className="text-xl font-bold text-white">{result.label.bn}</p>
                    <p className="text-sm text-white/50">{result.label.en}</p>
                    <p className="text-xs text-white/25">Class #{result.classIndex}</p>
                  </div>

                  {/* Confidence bar */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-white/50">{t.confidence}</span>
                      <span className={`font-bold ${confTextColor(result.confidence)}`}>
                        {result.confidence.toFixed(2)}%
                      </span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2.5">
                      <div
                        className={`h-2.5 rounded-full transition-all duration-700 ${confColor(result.confidence)}`}
                        style={{ width: `${Math.min(result.confidence, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Voice */}
                  <button
                    onClick={speak}
                    disabled={speaking}
                    className={`w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2
                      ${speaking ? "bg-purple-700/50 text-purple-300 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-500 text-white"}`}
                  >
                    <span className={speaking ? "animate-pulse" : ""}>🔊</span>
                    {speaking ? t.speaking : t.voice}
                  </button>
                </div>

                {/* Top-5 results */}
                {result.topK.length > 1 && (
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2">
                    <p className="text-xs text-white/40 font-medium mb-3">{t.topResults}</p>
                    {result.topK.map((r, i) => (
                      <div key={r.index} className="flex items-center gap-3">
                        <span className="text-xs text-white/30 w-4">#{i + 1}</span>
                        <div className="flex-1">
                          <div className="flex justify-between text-xs mb-1">
                            <span className={`truncate ${i === 0 ? "text-white font-medium" : "text-white/50"}`}>
                              {lang === "bn" ? CLASS_LABELS[r.index].bn : CLASS_LABELS[r.index].en}
                            </span>
                            <span className={`ml-2 font-mono ${i === 0 ? "text-green-400" : "text-white/30"}`}>
                              {r.confidence.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-1">
                            <div
                              className={`h-1 rounded-full ${i === 0 ? "bg-green-400" : "bg-white/20"}`}
                              style={{ width: `${Math.min(r.confidence, 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Placeholder */}
            {status === "idle" && !image && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center text-white/30">
                <div className="text-5xl mb-3">🚦</div>
                <p className="text-sm">
                  {lang === "bn" ? "ছবি আপলোড করলে এখানে ফলাফল দেখাবে" : "Results will appear here after upload"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="border-t border-white/10 mt-10 py-5 text-center text-white/25 text-xs">
        <p>{t.author}</p>
        <p className="mt-1">GTSRB Dataset · TensorFlow.js · Next.js</p>
      </footer>
    </main>
  );
}
