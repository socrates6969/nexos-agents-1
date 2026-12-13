"use client";

import React, { useEffect, useRef } from "react";

export function HeroParticleField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let mouseX = -999;
    let mouseY = -999;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    // Generate synaptic wave field particles mirroring langchain.com's pinch-and-bloom particle ribbon
    const STRANDS = 22;
    const POINTS_PER_STRAND = 68;
    const ambientStars = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.4,
      a: 0.12 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
    }));

    let t = 0;
    const draw = () => {
      t += 0.012;
      ctx.clearRect(0, 0, width, height);

      // Subtle background ambient neural dust
      for (const s of ambientStars) {
        const sx = s.x * width;
        const sy = s.y * height;
        const twinkle = s.a + Math.sin(t * 2 + s.phase) * 0.08;
        ctx.fillStyle = `rgba(127, 200, 255, ${Math.max(0.05, twinkle)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Main synaptic pinch-and-expand wave field (converges around x=58%, blooms rightwards like langchain.com)
      const pinchX = width * 0.58;
      const centerY = height * 0.52;

      for (let strand = 0; strand < STRANDS; strand++) {
        const normStrand = (strand / (STRANDS - 1)) * 2 - 1; // -1..1
        for (let i = 0; i < POINTS_PER_STRAND; i++) {
          const u = i / (POINTS_PER_STRAND - 1);
          const x = width * 0.14 + u * width * 0.88;
          const distFromPinch = (x - pinchX) / (width * 0.32);

          // Hourglass / pinch envelope that expands dramatically to the right
          const rightBloom = x > pinchX ? Math.sin(Math.min(1, (x - pinchX) / (width * 0.36)) * Math.PI) : Math.abs(distFromPinch) * 0.72;
          const envelope = (x > pinchX ? 175 * rightBloom : 135 * Math.min(1.1, Math.abs(distFromPinch))) + 14;

          const wave = Math.sin(u * 6.5 - t * 1.7 + normStrand * 2.1) * 18;
          let y = centerY + normStrand * envelope + wave * Math.abs(normStrand);

          // Interactive cursor ripple
          const dx = x - mouseX;
          const dy = y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130 && dist > 1) {
            const push = (1 - dist / 130) * 18;
            y += (dy / dist) * push;
          }

          const brightness = x > pinchX ? 0.55 + rightBloom * 0.42 : 0.18 + (1 - Math.abs(normStrand)) * 0.28;
          const radius = x > pinchX ? 1.2 + rightBloom * 1.15 : 1.0;

          ctx.fillStyle =
            Math.abs(normStrand) < 0.3 && x > pinchX
              ? `rgba(229, 244, 255, ${brightness})`
              : `rgba(127, 200, 255, ${brightness * 0.85})`;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-95"
      aria-hidden="true"
    />
  );
}
