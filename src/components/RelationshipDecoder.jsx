import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { KeyRound, CheckCircle2, ArrowRight, Sparkles, HelpCircle } from 'lucide-react';

const DECODER_CHALLENGES = [
  {
    id: 1,
    title: "Cipher Alpha: The Fixed Elevation",
    points: [
      { x: -4, y: 3 },
      { x: -1, y: 3 },
      { x: 2, y: 3 },
      { x: 5, y: 3 }
    ],
    constantCoord: "y",
    constantVal: 3,
    type: "horizontal",
    equation: "y = 3",
    distanceQuestion: "What is the distance between (-4, 3) and (5, 3)?",
    distanceAns: 9,
    distanceOptions: [7, 9, 11],
    tip: "Look closely at the coordinate table: every point has the exact same y-value!"
  },
  {
    id: 2,
    title: "Cipher Beta: The Pillar Alignment",
    points: [
      { x: -2, y: -3 },
      { x: -2, y: 0 },
      { x: -2, y: 2 },
      { x: -2, y: 4 }
    ],
    constantCoord: "x",
    constantVal: -2,
    type: "vertical",
    equation: "x = -2",
    distanceQuestion: "What is the vertical distance between (-2, -3) and (-2, 4)?",
    distanceAns: 7,
    distanceOptions: [5, 7, 8],
    tip: "Notice that every point has x = -2! That creates a vertical line straight up and down."
  },
  {
    id: 3,
    title: "Cipher Gamma: Deep Sea Trench Runway",
    points: [
      { x: -3, y: -4 },
      { x: 0, y: -4 },
      { x: 3, y: -4 },
      { x: 6, y: -4 }
    ],
    constantCoord: "y",
    constantVal: -4,
    type: "horizontal",
    equation: "y = -4",
    distanceQuestion: "What is the horizontal distance between (-3, -4) and (6, -4)?",
    distanceAns: 9,
    distanceOptions: [6, 9, 12],
    tip: "Since y = -4 is constant, subtract the x-values: |6 - (-3)| = 9 units!"
  }
];

export default function RelationshipDecoder({ onComplete, playAudio, playSfx }) {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const current = DECODER_CHALLENGES[challengeIdx];

  // Stage 1: Which variable is constant? ('x' or 'y')
  const [selectedConstant, setSelectedConstant] = useState(null);
  // Stage 2: Which line type? ('horizontal' or 'vertical')
  const [selectedType, setSelectedType] = useState(null);
  // Stage 3: Which distance?
  const [selectedDist, setSelectedDist] = useState(null);

  const [isCompleted, setIsCompleted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setSelectedConstant(null);
    setSelectedType(null);
    setSelectedDist(null);
    setIsCompleted(false);
    setErrorMsg("");
  }, [challengeIdx]);

  const handleConstantSelect = (val) => {
    if (val === current.constantCoord) {
      setSelectedConstant(val);
      setErrorMsg("");
      if (playAudio) playAudio("correct");
      if (playSfx) playSfx("correct");
    } else {
      setErrorMsg(`Not quite! Look at the table: ${val} changes across rows, while ${current.constantCoord} stays the same.`);
      if (playAudio) playAudio("wrong");
      if (playSfx) playSfx("wrong");
    }
  };

  const handleTypeSelect = (t) => {
    if (t === current.type) {
      setSelectedType(t);
      setErrorMsg("");
      if (playAudio) playAudio("correct");
      if (playSfx) playSfx("correct");
    } else {
      setErrorMsg(`Remember: when ${current.constantCoord} is constant, the line is ${current.type} (${current.equation}).`);
      if (playAudio) playAudio("wrong");
      if (playSfx) playSfx("wrong");
    }
  };

  const handleDistSelect = (d) => {
    if (d === current.distanceAns) {
      setSelectedDist(d);
      setIsCompleted(true);
      setErrorMsg("");
      if (playAudio) playAudio("correct");
      if (playSfx) playSfx("correct");
    } else {
      setErrorMsg("Not quite! Count the units between the first and last point on the changing axis.");
      if (playAudio) playAudio("wrong");
      if (playSfx) playSfx("wrong");
    }
  };

  const handleNextChallenge = () => {
    if (challengeIdx < DECODER_CHALLENGES.length - 1) {
      setChallengeIdx(challengeIdx + 1);
    } else {
      onComplete();
    }
  };

  // Mini Grid SVG coordinates (-6 to +6)
  const SVG_SIZE = 280;
  const PADDING = 24;
  const USABLE = SVG_SIZE - PADDING * 2;
  const toSvgX = (x) => PADDING + ((x + 6) / 12) * USABLE;
  const toSvgY = (y) => PADDING + ((6 - y) / 12) * USABLE;

  return (
    <div className="w-full flex flex-col items-center">
      {/* Header Banner */}
      <div className="w-full max-w-4xl bg-[#1d1f3b]/80 backdrop-blur-md rounded-2xl p-5 border border-white/10 shadow-xl mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#ffb703] font-bold text-sm tracking-wider uppercase">
              <KeyRound className="w-4 h-4" /> Station 3: {current.title}
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white mt-1">
              Decode the coordinate table and unlock the invariant equation!
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/60">Challenge {challengeIdx + 1} / {DECODER_CHALLENGES.length}</span>
            <div className="flex gap-1.5">
              {DECODER_CHALLENGES.map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-all ${
                    i === challengeIdx ? 'bg-[#ffb703] scale-125' : i < challengeIdx ? 'bg-[#06d6a0]' : 'bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Decoder Body */}
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Coordinate Table & Live Visual Mini-Grid (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Points Table */}
          <div className="bg-[#15172e] rounded-2xl p-4 border border-white/10 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-3 flex items-center justify-between">
              <span>Holographic Data Table</span>
              <span className="text-[#ffb703] font-mono">4 Points Detected</span>
            </h3>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-black/40">
              <table className="w-full text-xs text-center font-mono">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-white/60">
                    <th className="py-2 px-2">Index</th>
                    <th className="py-2 px-3 text-[#ffc107]">x-value</th>
                    <th className="py-2 px-3 text-[#00f5d4]">y-value</th>
                    <th className="py-2 px-3">Point</th>
                  </tr>
                </thead>
                <tbody>
                  {current.points.map((pt, i) => (
                    <tr key={i} className="border-b border-white/5">
                      <td className="py-2 px-2 text-white/40">#{i + 1}</td>
                      <td className={`py-2 px-3 font-bold ${selectedConstant === "x" ? "text-[#00f5d4] bg-cyan-500/10" : "text-white/80"}`}>
                        {pt.x}
                      </td>
                      <td className={`py-2 px-3 font-bold ${selectedConstant === "y" ? "text-[#ffc107] bg-amber-500/10" : "text-white/80"}`}>
                        {pt.y}
                      </td>
                      <td className="py-2 px-3 text-white font-semibold">
                        ({pt.x}, {pt.y})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex items-start gap-2 text-[11px] text-white/60 bg-white/5 p-2.5 rounded-lg border border-white/5">
              <HelpCircle className="w-4 h-4 text-[#ffb703] shrink-0 mt-0.5" />
              <span>{current.tip}</span>
            </div>
          </div>

          {/* Mini Real-time Plotting Grid */}
          <div className="bg-[#15172e] rounded-2xl p-4 border border-white/10 shadow-xl flex flex-col items-center">
            <div className="w-full flex justify-between items-center mb-2 px-1 text-xs text-white/50 font-mono">
              <span>Live Radar Plot</span>
              <span className="text-[#06d6a0] font-bold">
                {selectedType ? current.equation : "Analyzing..."}
              </span>
            </div>

            <div className="w-full max-w-[280px] aspect-square select-none">
              <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="w-full h-full bg-[#0d0e1d] rounded-xl border border-white/10">
                {/* Axes */}
                <line x1={PADDING} y1={toSvgY(0)} x2={SVG_SIZE - PADDING} y2={toSvgY(0)} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                <line x1={toSvgX(0)} y1={PADDING} x2={toSvgX(0)} y2={SVG_SIZE - PADDING} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />

                {/* Grid ticks */}
                {[-4, -2, 2, 4].map((v) => (
                  <g key={`tick-${v}`}>
                    <line x1={toSvgX(v)} y1={toSvgY(0) - 3} x2={toSvgX(v)} y2={toSvgY(0) + 3} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                    <line x1={toSvgX(0) - 3} y1={toSvgY(v)} x2={toSvgX(0) + 3} y2={toSvgY(v)} stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                  </g>
                ))}

                {/* Plot line if revealed */}
                {selectedType && (
                  current.type === "horizontal" ? (
                    <line
                      x1={PADDING - 5}
                      y1={toSvgY(current.constantVal)}
                      x2={SVG_SIZE - PADDING + 5}
                      y2={toSvgY(current.constantVal)}
                      stroke="#ffb703"
                      strokeWidth="3"
                      filter="drop-shadow(0 0 6px rgba(255, 183, 3, 0.9))"
                    />
                  ) : (
                    <line
                      x1={toSvgX(current.constantVal)}
                      y1={PADDING - 5}
                      x2={toSvgX(current.constantVal)}
                      y2={SVG_SIZE - PADDING + 5}
                      stroke="#00f5d4"
                      strokeWidth="3"
                      filter="drop-shadow(0 0 6px rgba(0, 245, 212, 0.9))"
                    />
                  )
                )}

                {/* Plot points */}
                {current.points.map((pt, i) => (
                  <circle
                    key={i}
                    cx={toSvgX(pt.x)}
                    cy={toSvgY(pt.y)}
                    r="5"
                    fill={selectedConstant ? "#06d6a0" : "#ffd166"}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Right Side: Step-by-Step Interactive Solving Steps (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          {/* Step 1: Detect Constant */}
          <div className="bg-[#15172e] rounded-2xl p-5 border border-white/10 shadow-xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-6 h-6 rounded-full bg-[#ffb703]/20 text-[#ffb703] font-bold text-xs flex items-center justify-center">1</span>
              <h3 className="text-sm md:text-base font-bold text-white">
                Which coordinate value stays constant for ALL points?
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3">
              <button
                onClick={() => handleConstantSelect("x")}
                disabled={selectedConstant !== null}
                className={`py-3 px-4 rounded-xl font-bold font-mono text-sm transition-all border ${
                  selectedConstant === "x"
                    ? "bg-[#06d6a0] text-slate-950 border-[#06d6a0] shadow-lg shadow-emerald-500/20"
                    : "bg-white/5 border-white/10 hover:border-cyan-400 text-cyan-300"
                }`}
              >
                x-coordinate
              </button>

              <button
                onClick={() => handleConstantSelect("y")}
                disabled={selectedConstant !== null}
                className={`py-3 px-4 rounded-xl font-bold font-mono text-sm transition-all border ${
                  selectedConstant === "y"
                    ? "bg-[#06d6a0] text-slate-950 border-[#06d6a0] shadow-lg shadow-emerald-500/20"
                    : "bg-white/5 border-white/10 hover:border-amber-400 text-amber-300"
                }`}
              >
                y-coordinate
              </button>
            </div>

            {selectedConstant && (
              <div className="mt-3 text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Correct! The {selectedConstant}-coordinate is constant at {current.constantVal}.
              </div>
            )}
          </div>

          {/* Step 2: Classify Line & Equation (Unlocks after step 1) */}
          <AnimatePresence>
            {selectedConstant && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#15172e] rounded-2xl p-5 border border-white/10 shadow-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-full bg-[#ffb703]/20 text-[#ffb703] font-bold text-xs flex items-center justify-center">2</span>
                  <h3 className="text-sm md:text-base font-bold text-white">
                    What type of line does this form, and what is its equation?
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-3">
                  <button
                    onClick={() => handleTypeSelect("horizontal")}
                    disabled={selectedType !== null}
                    className={`py-3 px-4 rounded-xl font-bold text-sm transition-all border ${
                      selectedType === "horizontal"
                        ? "bg-[#ffb703] text-slate-950 border-[#ffb703] shadow-lg shadow-amber-500/20"
                        : "bg-white/5 border-white/10 hover:border-amber-400 text-white"
                    }`}
                  >
                    ↔ Horizontal Line ({selectedConstant === "y" ? current.equation : "y = c"})
                  </button>

                  <button
                    onClick={() => handleTypeSelect("vertical")}
                    disabled={selectedType !== null}
                    className={`py-3 px-4 rounded-xl font-bold text-sm transition-all border ${
                      selectedType === "vertical"
                        ? "bg-[#00f5d4] text-slate-950 border-[#00f5d4] shadow-lg shadow-cyan-500/20"
                        : "bg-white/5 border-white/10 hover:border-cyan-400 text-white"
                    }`}
                  >
                    ↕ Vertical Line ({selectedConstant === "x" ? current.equation : "x = k"})
                  </button>
                </div>

                {selectedType && (
                  <div className="mt-3 text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Locked! This is a {current.type} line with equation: <strong>{current.equation}</strong>.
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step 3: Distance Challenge (Unlocks after step 2) */}
          <AnimatePresence>
            {selectedType && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#15172e] rounded-2xl p-5 border border-white/10 shadow-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-full bg-[#ffb703]/20 text-[#ffb703] font-bold text-xs flex items-center justify-center">3</span>
                  <h3 className="text-sm md:text-base font-bold text-white">
                    {current.distanceQuestion}
                  </h3>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-3">
                  {current.distanceOptions.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleDistSelect(opt)}
                      disabled={selectedDist !== null}
                      className={`py-3 px-4 rounded-xl font-bold font-mono text-base transition-all border ${
                        selectedDist === opt
                          ? "bg-[#06d6a0] text-slate-950 border-[#06d6a0] shadow-lg shadow-emerald-500/20"
                          : "bg-white/5 border-white/10 hover:border-white/30 text-white"
                      }`}
                    >
                      {opt} units
                    </button>
                  ))}
                </div>

                {selectedDist && (
                  <div className="mt-3 text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Correct distance! The span between the outer endpoints is {current.distanceAns} units.
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error Feedback Banner */}
          {errorMsg && !isCompleted && (
            <div className="bg-rose-950/70 border border-rose-500/40 rounded-xl p-3 text-xs text-rose-200 font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Final Challenge Complete Button */}
          {isCompleted && (
            <motion.button
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={handleNextChallenge}
              className="w-full py-4 rounded-xl font-bold font-display text-base bg-gradient-to-r from-[#06d6a0] to-[#05b384] text-slate-950 hover:brightness-110 shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 animate-bounce mt-2"
            >
              {challengeIdx < DECODER_CHALLENGES.length - 1 ? (
                <>Next Decoder Challenge <ArrowRight className="w-5 h-5" /></>
              ) : (
                <>Complete All Simulations <Sparkles className="w-5 h-5" /></>
              )}
            </motion.button>
          )}

        </div>
      </div>
    </div>
  );
}
