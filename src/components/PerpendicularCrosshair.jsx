import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crosshair, CheckCircle2, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

const TARGET_ROUNDS = [
  {
    id: 1,
    targetName: "Satellite Alpha",
    targetX: 3,
    targetY: 4,
    brief: "Calibrate the Horizontal & Vertical laser grid to lock onto Satellite Alpha at (3, 4).",
    explanation: "The horizontal line y = 4 and vertical line x = 3 meet at an exact 90° right angle. Their intersection is precisely (3, 4)!"
  },
  {
    id: 2,
    targetName: "Deep Space Beacon",
    targetX: -4,
    targetY: -2,
    brief: "Re-align beams to target Deep Space Beacon at (-4, -2).",
    explanation: "Notice how perpendicularity works in negative quadrants too: x = -4 and y = -2 intersect at (-4, -2) at a clean 90° angle."
  },
  {
    id: 3,
    targetName: "Quantum Orbital Hub",
    targetX: -2,
    targetY: 5,
    brief: "Establish crosshair lock on Quantum Orbital Hub at (-2, 5).",
    explanation: "Target locked! Horizontal line y = 5 has slope 0, and vertical line x = -2 has undefined slope. Together, they create the perfect Cartesian coordinate system."
  }
];

export default function PerpendicularCrosshair({ onComplete, playAudio, playSfx }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const currentRound = TARGET_ROUNDS[roundIdx];

  const [laserX, setLaserX] = useState(0); // Vertical laser line position (x = laserX)
  const [laserY, setLaserY] = useState(0); // Horizontal laser line position (y = laserY)
  const [isLocked, setIsLocked] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setLaserX(0);
    setLaserY(0);
    setIsLocked(false);
    setShowExplanation(false);
    setErrorMsg("");
  }, [roundIdx]);

  const dx = Math.abs(laserX - currentRound.targetX);
  const dy = Math.abs(laserY - currentRound.targetY);
  const isTargetMatched = dx === 0 && dy === 0;

  const handleLockIn = () => {
    if (isTargetMatched) {
      setIsLocked(true);
      setShowExplanation(true);
      setErrorMsg("");
      if (playAudio) playAudio("correct");
      if (playSfx) playSfx("correct");
    } else {
      setErrorMsg(`Crosshair is at (${laserX}, ${laserY}). Align both sliders to (${currentRound.targetX}, ${currentRound.targetY})!`);
      if (playAudio) playAudio("wrong");
      if (playSfx) playSfx("wrong");
    }
  };

  const handleNext = () => {
    if (roundIdx < TARGET_ROUNDS.length - 1) {
      setRoundIdx(roundIdx + 1);
    } else {
      onComplete();
    }
  };

  // SVG dimensions & coordinate scale (-5 to +5)
  const SVG_SIZE = 360;
  const PADDING = 30;
  const USABLE = SVG_SIZE - PADDING * 2;
  const toSvgX = (x) => PADDING + ((x + 5) / 10) * USABLE;
  const toSvgY = (y) => PADDING + ((5 - y) / 10) * USABLE;

  return (
    <div className="w-full flex flex-col items-center">
      {/* Header Banner */}
      <div className="w-full max-w-4xl bg-[#1d1f3b]/80 backdrop-blur-md rounded-2xl p-5 border border-white/10 shadow-xl mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#00f5d4] font-bold text-sm tracking-wider uppercase">
              <Crosshair className="w-4 h-4" /> Round {roundIdx + 1}: {currentRound.targetName}
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white mt-1">
              {currentRound.brief}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/60">Stage {roundIdx + 1} / {TARGET_ROUNDS.length}</span>
            <div className="flex gap-1.5">
              {TARGET_ROUNDS.map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-all ${
                    i === roundIdx ? 'bg-[#00f5d4] scale-125' : i < roundIdx ? 'bg-[#06d6a0]' : 'bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Real-time coordinates HUD */}
        <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-white/10 text-xs font-mono">
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-lg text-amber-300">
            <span>↔ Horizontal Beam:</span>
            <span className="font-bold text-sm text-[#ffc107]">y = {laserY}</span>
          </div>
          <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 rounded-lg text-cyan-300">
            <span>↕ Vertical Beam:</span>
            <span className="font-bold text-sm text-[#00f5d4]">x = {laserX}</span>
          </div>
          <div className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/30 px-3 py-1.5 rounded-lg text-purple-200">
            <span>📍 Crosshair Point:</span>
            <span className="font-bold text-sm text-white">({laserX}, {laserY})</span>
          </div>
          <div className="ml-auto flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg text-emerald-300">
            <span>Angle:</span>
            <span className="font-bold text-sm text-emerald-400">90° Perpendicular (⟂)</span>
          </div>
        </div>
      </div>

      {/* Main Grid & Controllers */}
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Interactive Coordinate Screen (7 cols) */}
        <div className="lg:col-span-7 bg-[#15172e] rounded-2xl p-4 border border-white/10 shadow-2xl flex flex-col items-center">
          <div className="w-full flex justify-between items-center mb-2 px-2 text-xs font-mono text-white/60">
            <span>Origin (0,0)</span>
            <span className="text-[#00f5d4] font-bold">Target: ({currentRound.targetX}, {currentRound.targetY})</span>
          </div>

          <div className="relative w-full max-w-[360px] aspect-square select-none">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="w-full h-full bg-[#0d0e1d] rounded-xl border border-white/10 shadow-inner"
            >
              {/* Grid Lines */}
              {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((val) => (
                <g key={`grid-pc-${val}`}>
                  <line
                    x1={toSvgX(val)}
                    y1={PADDING}
                    x2={toSvgX(val)}
                    y2={SVG_SIZE - PADDING}
                    stroke={val === 0 ? "rgba(255, 255, 255, 0.45)" : "rgba(255, 255, 255, 0.08)"}
                    strokeWidth={val === 0 ? "2" : "1"}
                  />
                  <line
                    x1={PADDING}
                    y1={toSvgY(val)}
                    x2={SVG_SIZE - PADDING}
                    y2={toSvgY(val)}
                    stroke={val === 0 ? "rgba(255, 255, 255, 0.45)" : "rgba(255, 255, 255, 0.08)"}
                    strokeWidth={val === 0 ? "2" : "1"}
                  />
                  {val !== 0 && (
                    <text
                      x={toSvgX(val)}
                      y={toSvgY(0) + 14}
                      fill="rgba(255,255,255,0.45)"
                      fontSize="9"
                      textAnchor="middle"
                      fontFamily="monospace"
                    >
                      {val}
                    </text>
                  )}
                  {val !== 0 && (
                    <text
                      x={toSvgX(0) - 8}
                      y={toSvgY(val) + 3}
                      fill="rgba(255,255,255,0.45)"
                      fontSize="9"
                      textAnchor="end"
                      fontFamily="monospace"
                    >
                      {val}
                    </text>
                  )}
                </g>
              ))}

              {/* Axis Labels */}
              <text x={SVG_SIZE - PADDING + 12} y={toSvgY(0) + 4} fill="#ffc107" fontSize="12" fontWeight="bold">X</text>
              <text x={toSvgX(0)} y={PADDING - 10} fill="#00f5d4" fontSize="12" fontWeight="bold" textAnchor="middle">Y</text>

              {/* Target Location */}
              <g>
                <circle
                  cx={toSvgX(currentRound.targetX)}
                  cy={toSvgY(currentRound.targetY)}
                  r="16"
                  fill="rgba(6, 214, 160, 0.2)"
                  className="animate-ping"
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                <circle
                  cx={toSvgX(currentRound.targetX)}
                  cy={toSvgY(currentRound.targetY)}
                  r="8"
                  fill="#06d6a0"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <text
                  x={toSvgX(currentRound.targetX) + (currentRound.targetX >= 2 ? -12 : 12)}
                  y={toSvgY(currentRound.targetY) - 10}
                  fill="#06d6a0"
                  fontSize="11"
                  fontWeight="bold"
                  textAnchor={currentRound.targetX >= 2 ? "end" : "start"}
                >
                  Target ({currentRound.targetX}, {currentRound.targetY})
                </text>
              </g>

              {/* Horizontal Laser (y = laserY) */}
              <line
                x1={PADDING - 10}
                y1={toSvgY(laserY)}
                x2={SVG_SIZE - PADDING + 10}
                y2={toSvgY(laserY)}
                stroke="#ffb703"
                strokeWidth="3.5"
                filter="drop-shadow(0 0 6px rgba(255, 183, 3, 0.9))"
              />

              {/* Vertical Laser (x = laserX) */}
              <line
                x1={toSvgX(laserX)}
                y1={PADDING - 10}
                x2={toSvgX(laserX)}
                y2={SVG_SIZE - PADDING + 10}
                stroke="#00f5d4"
                strokeWidth="3.5"
                filter="drop-shadow(0 0 6px rgba(0, 245, 212, 0.9))"
              />

              {/* 90-degree right angle indicator at intersection point */}
              <g transform={`translate(${toSvgX(laserX)}, ${toSvgY(laserY)})`}>
                <polyline
                  points="0,12 12,12 12,0"
                  fill="none"
                  stroke={isTargetMatched ? "#06d6a0" : "#ffffff"}
                  strokeWidth="2"
                />
                {/* Intersection glowing node */}
                <circle
                  cx="0"
                  cy="0"
                  r={isTargetMatched ? "7" : "5"}
                  fill={isTargetMatched ? "#06d6a0" : "#ffffff"}
                  stroke="#1d1f3b"
                  strokeWidth="2"
                />
              </g>
            </svg>
          </div>

          <div className="w-full text-center text-xs text-white/50 mt-3 font-mono">
            {isTargetMatched ? (
              <span className="text-[#06d6a0] font-bold">✨ Crosshair Aligned with Target! Click Lock In below!</span>
            ) : (
              <span>Move the horizontal & vertical sliders to match target point ({currentRound.targetX}, {currentRound.targetY}).</span>
            )}
          </div>
        </div>

        {/* Dual Beam Sliders & Feedback (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Vertical Laser Controller (Controls X) */}
          <div className="bg-[#15172e] rounded-2xl p-4 border border-white/10 shadow-xl">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold text-[#00f5d4] flex items-center gap-1.5">
                <span>↕</span> Vertical Line (x = k)
              </span>
              <span className="text-base font-black font-mono text-[#00f5d4] bg-[#00f5d4]/10 px-2.5 py-0.5 rounded-lg border border-[#00f5d4]/30">
                x = {laserX}
              </span>
            </div>
            <p className="text-xs text-white/60 mb-2">Slides left & right along the x-axis.</p>
            <input
              type="range"
              min="-5"
              max="5"
              step="1"
              value={laserX}
              disabled={isLocked}
              onChange={(e) => { setLaserX(parseInt(e.target.value, 10)); setErrorMsg(""); }}
              className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#00f5d4]"
            />
            <div className="flex justify-between text-[10px] text-white/40 mt-1 font-mono">
              <span>-5</span>
              <span>-3</span>
              <span>-1</span>
              <span>0</span>
              <span>1</span>
              <span>3</span>
              <span>5</span>
            </div>
            <div className="text-[11px] text-white/50 mt-2 font-mono flex justify-between">
              <span>Distance to target X:</span>
              <span className={dx === 0 ? "text-[#06d6a0] font-bold" : "text-amber-400"}>
                {dx === 0 ? "✓ 0 units (Perfect)" : `${dx} unit(s)`}
              </span>
            </div>
          </div>

          {/* Horizontal Laser Controller (Controls Y) */}
          <div className="bg-[#15172e] rounded-2xl p-4 border border-white/10 shadow-xl">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold text-[#ffb703] flex items-center gap-1.5">
                <span>↔</span> Horizontal Line (y = c)
              </span>
              <span className="text-base font-black font-mono text-[#ffb703] bg-[#ffb703]/10 px-2.5 py-0.5 rounded-lg border border-[#ffb703]/30">
                y = {laserY}
              </span>
            </div>
            <p className="text-xs text-white/60 mb-2">Slides up & down along the y-axis.</p>
            <input
              type="range"
              min="-5"
              max="5"
              step="1"
              value={laserY}
              disabled={isLocked}
              onChange={(e) => { setLaserY(parseInt(e.target.value, 10)); setErrorMsg(""); }}
              className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#ffb703]"
            />
            <div className="flex justify-between text-[10px] text-white/40 mt-1 font-mono">
              <span>-5</span>
              <span>-3</span>
              <span>-1</span>
              <span>0</span>
              <span>1</span>
              <span>3</span>
              <span>5</span>
            </div>
            <div className="text-[11px] text-white/50 mt-2 font-mono flex justify-between">
              <span>Distance to target Y:</span>
              <span className={dy === 0 ? "text-[#06d6a0] font-bold" : "text-amber-400"}>
                {dy === 0 ? "✓ 0 units (Perfect)" : `${dy} unit(s)`}
              </span>
            </div>
          </div>

          {/* Action / Next Button */}
          {errorMsg && !isLocked && (
            <div className="bg-rose-950/70 border border-rose-500/40 rounded-xl p-3 text-xs text-rose-200 font-semibold">
              {errorMsg}
            </div>
          )}
          {!isLocked ? (
            <button
              onClick={handleLockIn}
              className={`w-full py-4 rounded-xl font-bold font-display text-base transition-all flex items-center justify-center gap-2 shadow-lg ${
                isTargetMatched
                  ? "bg-gradient-to-r from-emerald-400 to-green-500 text-slate-950 hover:brightness-110 shadow-green-500/25"
                  : "bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:brightness-110 shadow-cyan-500/20"
              }`}
            >
              <ShieldCheck className="w-5 h-5" /> Lock Crosshair at ({laserX}, {laserY})
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="w-full py-4 rounded-xl font-bold font-display text-base bg-gradient-to-r from-[#06d6a0] to-[#05b384] text-slate-950 hover:brightness-110 shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 animate-pulse"
            >
              {roundIdx < TARGET_ROUNDS.length - 1 ? (
                <>Next Target <ArrowRight className="w-5 h-5" /></>
              ) : (
                <>Complete Station 2 <CheckCircle2 className="w-5 h-5" /></>
              )}
            </button>
          )}

          {/* Explanation Banner */}
          <AnimatePresence>
            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-emerald-950/70 border border-emerald-500/40 rounded-2xl p-4 text-emerald-100 shadow-xl"
              >
                <div className="flex items-center gap-2 font-bold text-emerald-400 text-sm mb-1">
                  <CheckCircle2 className="w-4 h-4" /> Perpendicular Target Acquired!
                </div>
                <p className="text-xs leading-relaxed text-emerald-100/90">
                  {currentRound.explanation}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}
