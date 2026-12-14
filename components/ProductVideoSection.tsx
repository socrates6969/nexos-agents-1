"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, Pause, Maximize2, RotateCcw, ArrowRight, BookOpen } from "lucide-react";

const CHAPTERS = [
  { id: "problem", index: "01", label: "Cost Problem", time: 0.2, desc: "Why stateless agents overpay on every turn" },
  { id: "harness", index: "02", label: "Harness Slice", time: 5.4, desc: "Prune 15 tools to 2 (-64.4% prompt tokens)" },
  { id: "router", index: "03", label: "Dynamic Router", time: 10.4, desc: "KAN spline routing across 5 model tiers" },
  { id: "swarm", index: "04", label: "Swarm + Hive", time: 16.0, desc: "CRDT work-stealing & C(v)=v² voting" },
  { id: "roi", index: "05", label: "Compound ROI", time: 21.0, desc: "$37,800 → $1,663/mo (-95.6%)" },
];

export function ProductVideoSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(25);

  const activeChapterIdx = (() => {
    for (let i = CHAPTERS.length - 1; i >= 0; i--) {
      if (currentTime >= CHAPTERS[i].time - 0.3) return i;
    }
    return 0;
  })();

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => setCurrentTime(v.currentTime);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onMeta = () => {
      if (Number.isFinite(v.duration) && v.duration > 0) setDuration(v.duration);
    };
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("loadedmetadata", onMeta);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("loadedmetadata", onMeta);
    };
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  };

  const seekTo = (sec: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = sec;
    setCurrentTime(sec);
    v.play().catch(() => {});
  };

  const restart = () => seekTo(0);

  const openFullscreen = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      id="how-it-works"
      className="scroll-mt-28 bg-[#030710] text-[#e5f4ff] py-24 sm:py-28 border-t border-white/10"
    >
      <div className="max-w-[1340px] mx-auto px-6">
        {/* Minimalist Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="font-mono text-[11.5px] uppercase tracking-[0.22em] text-[#7fc8ff] mb-3">
              Product Film · 25 Seconds
            </div>
            <h2 className="font-display text-[36px] sm:text-[52px] font-extralight leading-[1.06] tracking-tight text-white">
              See how Nexos cuts <span className="text-[#a6f4c5]">95.6%</span> of token spend.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 font-mono text-[13px] text-[#cce9ff]/80 hover:text-white transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#7fc8ff]" />
              <span>Full technical docs →</span>
            </Link>
            <Link href="/pricing" className="btn-primary-dark py-2.5 px-5 text-[13px]">
              <span>Start from $79/mo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Cinema Player Container */}
        <div className="rounded-2xl border border-white/15 bg-[#070c18] p-2.5 sm:p-3 shadow-[0_32px_90px_rgba(0,0,0,0.7)]">
          <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#030710] group">
            <video
              ref={videoRef}
              className="w-full h-full object-cover cursor-pointer"
              poster="/video/nexos-how-it-works-poster.jpg"
              playsInline
              muted
              loop
              preload="metadata"
              onClick={togglePlay}
            >
              <source src="/video/nexos-how-it-works.webm" type="video/webm" />
            </video>

            {/* Centered Play Overlay when Paused */}
            {!playing && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play Nexos product explainer video"
                className="absolute inset-0 flex flex-col items-center justify-center bg-[#030710]/35 backdrop-blur-[2px] transition-opacity hover:bg-[#030710]/20"
              >
                <span className="w-20 h-20 rounded-full bg-[#e5f4ff] text-[#030710] flex items-center justify-center shadow-[0_0_50px_rgba(127,200,255,0.55)] transition-transform duration-300 group-hover:scale-105">
                  <Play className="w-8 h-8 fill-current ml-1" />
                </span>
                <span className="mt-4 font-mono text-[12px] uppercase tracking-[0.2em] text-white/90 bg-[#030710]/75 px-4 py-1.5 rounded-full border border-white/15">
                  Watch How Nexos Works · 0:25
                </span>
              </button>
            )}

            {/* Minimal Bottom Controls Bar */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#030710]/80 backdrop-blur-xl border border-white/15">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause video" : "Play video"}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0"
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>

              {/* Clickable Timeline Scrubber */}
              <div
                role="slider"
                tabIndex={0}
                aria-label="Video playback progress"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  seekTo(frac * duration);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") seekTo(Math.min(duration, currentTime + 2));
                  if (e.key === "ArrowLeft") seekTo(Math.max(0, currentTime - 2));
                }}
                className="flex-1 h-2 rounded-full bg-white/15 overflow-hidden cursor-pointer"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#006ddd] via-[#7fc8ff] to-[#a6f4c5] transition-all duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <span className="font-mono text-[11.5px] text-[#cce9ff]/75 tabular-nums shrink-0">
                0:{Math.floor(currentTime).toString().padStart(2, "0")} / 0:25
              </span>

              <button
                type="button"
                onClick={restart}
                aria-label="Restart video"
                className="p-1.5 rounded-lg text-[#cce9ff]/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={openFullscreen}
                aria-label="Fullscreen video"
                className="p-1.5 rounded-lg text-[#cce9ff]/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive 5-Chapter Jump Strip */}
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2">
            {CHAPTERS.map((ch, idx) => {
              const active = idx === activeChapterIdx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => seekTo(ch.time)}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    active
                      ? "bg-[#101c33] border-[#7fc8ff]/70 text-white"
                      : "bg-[#060a14] border-white/10 text-[#cce9ff]/65 hover:border-white/25 hover:text-white"
                  }`}
                >
                  <div className="font-mono text-[11px] text-[#7fc8ff]">
                    {ch.index} · {ch.label}
                  </div>
                  <div className="text-[12px] mt-1 leading-snug opacity-80">{ch.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
