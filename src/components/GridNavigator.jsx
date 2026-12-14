import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, CheckCircle2, RotateCcw, ArrowRight, Zap, Target } from 'lucide-react';

const MISSIONS = [
  {
    id: 1,
    title: "Mission 1: The Sky Highway",
    type: "horizontal",
    targetVal: 3,
    targetPoint: { x: 2, y: 3 },
    instructions: "Align the glowing Horizontal Line so it passes through waypoint (2, 3).",
    equationHint: "Every point on this horizontal line has y = 3!",
    lesson: "A Horizontal Line is parallel to the x-axis. All points on it have the exact same y-coordinate! Equation: y = 3. Slope m = 0."
  },
  {
    id: 2,
    title: "Mission 2: Space Elevator Beacon",
    type: "vertical",
    targetVal: -3,
    targetPoint: { x: -3, y: 2 },
    instructions: "Align the glowing Vertical Line so it passes through beacon (-3, 2).",
    equationHint: "Every point on this vertical line has x = -3!",
    lesson: "A Vertical Line is parallel to the y-axis. All points on it share the exact same x-coordinate! Equation: x = -3. Slope is Undefined (division by zero run)."
  },
  {
    id: 3,
    title: "Mission 3: Deep Sea Trench Scanner",
    type: "horizontal",
    targetVal: -2,
    targetPoint: { x: 4, y: -2 },
    instructions: "A research submarine is stationed at (4, -2). Lock the horizontal laser to scan it!",
    equationHint: "Adjust elevation until y = -2 across the entire grid.",
    lesson: "Awesome! Whether y is positive or negative, horizontal lines keep y constant (y = -2). No matter how far left or right you go, the height never changes!"
  }
];

export default function GridNavigator({ onComplete, playAudio, playSfx }) {
  const [missionIndex, setMissionIndex] = useState(0);
  const currentMission = MISSIONS[missionIndex];

  const [mode, setMode] = useState(currentMission.type); // "horizontal" or "vertical"
  const [currentVal, setCurrentVal] = useState(0); // line value: y = val or x = val
  const [isLocked, setIsLocked] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setMode(currentMission.type);
    setCurrentVal(0);
    setIsLocked(false);
    setShowExplanation(false);
    setErrorMsg("");
  }, [missionIndex]);

  const isTargetHit = mode === currentMission.type && currentVal === currentMission.targetVal;

  const handleVerify = () => {
    if (isTargetHit) {
      setIsLocked(true);
      setShowExplanation(true);
      setErrorMsg("");
      if (playAudio) playAudio("correct");
      if (playSfx) playSfx("correct");
    } else {
      if (mode !== currentMission.type) {
        setErrorMsg(`Switch Line Type to ${currentMission.type === "horizontal" ? "Horizontal (y = c)" : "Vertical (x = k)"} first!`);
      } else {
        setErrorMsg(`Not quite! Adjust ${mode === "horizontal" ? "y" : "x"} so the line passes through (${currentMission.targetPoint.x}, ${currentMission.targetPoint.y}).`);
      }
      if (playAudio) playAudio("wrong");
      if (playSfx) playSfx("wrong");
    }
  };

  const handleNextMission = () => {
    if (missionIndex < MISSIONS.length - 1) {
      setMissionIndex(missionIndex + 1);
    } else {
      onComplete();
    }
  };

  // SVG grid coordinate conversions
  // Grid domain: -5 to +5 on both X and Y
  const SVG_SIZE = 360;
  const PADDING = 30;
  const USABLE_SIZE = SVG_SIZE - PADDING * 2;
  const toSvgX = (x) => PADDING + ((x + 5) / 10) * USABLE_SIZE;
  const toSvgY = (y) => PADDING + ((5 - y) / 10) * USABLE_SIZE;

  // Sample points on current line
  const samplePoints = [-4, -1, 2, 5].map(v => {
    return mode === "horizontal" 
      ? { x: v, y: currentVal }
      : { x: currentVal, y: v };
  });

  return (
    <div className="w-full flex flex-col items-center">
      {/* Simulation HUD / Header */}
      <div className="w-full max-w-4xl bg-[#1d1f3b]/80 backdrop-blur-md rounded-2xl p-5 border border-white/10 shadow-xl mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#ffb703] font-bold text-sm tracking-wider uppercase">
              <Compass className="w-4 h-4" /> {currentMission.title}
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white mt-1">
              {currentMission.instructions}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/60">Step {missionIndex + 1} of {MISSIONS.length}</span>
            <div className="flex gap-1.5">
              {MISSIONS.map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-all ${
                    i === missionIndex ? 'bg-[#ffb703] scale-125' : i < missionIndex ? 'bg-[#06d6a0]' : 'bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Orientation Selector Tabs */}
        <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-white/10">
          <span className="text-sm font-semibold text-white/70">Line Type:</span>
          <button
            onClick={() => { if (!isLocked) { setMode("horizontal"); setErrorMsg(""); } }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
              mode === "horizontal"
                ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-lg shadow-amber-500/20"
                : "bg-white/10 text-white/80 hover:bg-white/15"
            }`}
          >
            <span>↔</span> Horizontal Line (y = c)
          </button>
          <button
            onClick={() => { if (!isLocked) { setMode("vertical"); setErrorMsg(""); } }}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
              mode === "vertical"
                ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg shadow-cyan-500/20"
                : "bg-white/10 text-white/80 hover:bg-white/15"
            }`}
          >
            <span>↕</span> Vertical Line (x = k)
          </button>

          <div className="ml-auto flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-lg border border-white/10">
            <span className="text-xs text-white/50">Current Equation:</span>
            <span className="text-base font-black font-mono text-[#ffb703]">
              {mode === "horizontal" ? `y = ${currentVal}` : `x = ${currentVal}`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Interactive Grid & Readout Container */}
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Interactive Cartesian Grid (7 cols) */}
        <div className="lg:col-span-7 bg-[#15172e] rounded-2xl p-4 border border-white/10 shadow-2xl flex flex-col items-center">
          <div className="w-full flex justify-between items-center mb-2 px-2 text-xs font-mono text-white/60">
            <span>Origin (0,0)</span>
            <span className="text-amber-400 font-bold">Target: ({currentMission.targetPoint.x}, {currentMission.targetPoint.y})</span>
          </div>

          <div className="relative w-full max-w-[360px] aspect-square select-none">
            <svg
              viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
              className="w-full h-full bg-[#0d0e1d] rounded-xl border border-white/10 shadow-inner"
            >
              {/* Grid Lines */}
              {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((val) => (
                <g key={`grid-${val}`}>
                  {/* Vertical grid line */}
                  <line
                    x1={toSvgX(val)}
                    y1={PADDING}
                    x2={toSvgX(val)}
                    y2={SVG_SIZE - PADDING}
                    stroke={val === 0 ? "rgba(255, 255, 255, 0.45)" : "rgba(255, 255, 255, 0.08)"}
                    strokeWidth={val === 0 ? "2" : "1"}
                  />
                  {/* Horizontal grid line */}
                  <line
                    x1={PADDING}
                    y1={toSvgY(val)}
                    x2={SVG_SIZE - PADDING}
                    y2={toSvgY(val)}
                    stroke={val === 0 ? "rgba(255, 255, 255, 0.45)" : "rgba(255, 255, 255, 0.08)"}
                    strokeWidth={val === 0 ? "2" : "1"}
                  />
                  {/* X axis tick labels */}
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
                  {/* Y axis tick labels */}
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

              {/* Target Point Waypoint */}
              <g>
                <circle
                  cx={toSvgX(currentMission.targetPoint.x)}
                  cy={toSvgY(currentMission.targetPoint.y)}
                  r="14"
                  fill="rgba(255, 183, 3, 0.2)"
                  className="animate-ping"
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                <circle
                  cx={toSvgX(currentMission.targetPoint.x)}
                  cy={toSvgY(currentMission.targetPoint.y)}
                  r="7"
                  fill="#ffb703"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <text
                  x={toSvgX(currentMission.targetPoint.x) + 10}
                  y={toSvgY(currentMission.targetPoint.y) - 8}
                  fill="#ffd166"
                  fontSize="10"
                  fontWeight="bold"
                >
                  ({currentMission.targetPoint.x}, {currentMission.targetPoint.y})
                </text>
              </g>

              {/* Current Active Line */}
              {mode === "horizontal" ? (
                <g>
                  {/* Horizontal line: y = currentVal */}
                  <line
                    x1={PADDING - 10}
                    y1={toSvgY(currentVal)}
                    x2={SVG_SIZE - PADDING + 10}
                    y2={toSvgY(currentVal)}
                    stroke={isTargetHit ? "#06d6a0" : "#ffb703"}
                    strokeWidth="4"
                    filter="drop-shadow(0px 0px 8px rgba(255, 183, 3, 0.8))"
                  />
                  {/* Points on the line */}
                  {samplePoints.map((pt, i) => (
                    <circle
                      key={i}
                      cx={toSvgX(pt.x)}
                      cy={toSvgY(pt.y)}
                      r="4.5"
                      fill={isTargetHit ? "#06d6a0" : "#ffd166"}
                      stroke="#0d0e1d"
                      strokeWidth="1.5"
                    />
                  ))}
                </g>
              ) : (
                <g>
                  {/* Vertical line: x = currentVal */}
                  <line
                    x1={toSvgX(currentVal)}
                    y1={PADDING - 10}
                    x2={toSvgX(currentVal)}
                    y2={SVG_SIZE - PADDING + 10}
                    stroke={isTargetHit ? "#06d6a0" : "#00f5d4"}
                    strokeWidth="4"
                    filter="drop-shadow(0px 0px 8px rgba(0, 245, 212, 0.8))"
                  />
                  {/* Points on the line */}
                  {samplePoints.map((pt, i) => (
                    <circle
                      key={i}
                      cx={toSvgX(pt.x)}
                      cy={toSvgY(pt.y)}
                      r="4.5"
                      fill={isTargetHit ? "#06d6a0" : "#00f5d4"}
                      stroke="#0d0e1d"
                      strokeWidth="1.5"
                    />
                  ))}
                </g>
              )}
            </svg>
          </div>

          {/* Interactive Slider Control */}
          <div className="w-full mt-4 px-2">
            <div className="flex justify-between items-center text-xs font-semibold text-white/80 mb-2">
              <span>Adjust {mode === "horizontal" ? "Height (y)" : "Position (x)"}:</span>
              <span className="font-mono text-base font-bold text-[#ffb703]">
                {mode === "horizontal" ? `y = ${currentVal}` : `x = ${currentVal}`}
              </span>
            </div>
            <input
              type="range"
              min="-5"
              max="5"
              step="1"
              value={currentVal}
              disabled={isLocked}
              onChange={(e) => { setCurrentVal(parseInt(e.target.value, 10)); setErrorMsg(""); }}
              className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#ffb703]"
            />
            <div className="flex justify-between text-[10px] text-white/40 mt-1 font-mono">
              <span>-5</span>
              <span>-4</span>
              <span>-3</span>
              <span>-2</span>
              <span>-1</span>
              <span>0</span>
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
            </div>
          </div>
        </div>

        {/* Readout, Table of Values & Controls (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Coordinates Table Card */}
          <div className="bg-[#15172e] rounded-2xl p-4 border border-white/10 shadow-xl">
            <h3 className="text-sm font-bold text-white/80 mb-2 flex items-center justify-between">
              <span>Table of Points on Line</span>
              <span className="text-xs font-mono text-[#06d6a0] bg-[#06d6a0]/10 px-2 py-0.5 rounded">
                {mode === "horizontal" ? "y is Constant" : "x is Constant"}
              </span>
            </h3>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-black/30">
              <table className="w-full text-xs text-center font-mono">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-white/60">
                    <th className="py-2 px-3">Point</th>
                    <th className="py-2 px-3 text-[#ffc107]">x</th>
                    <th className="py-2 px-3 text-[#00f5d4]">y</th>
                    <th className="py-2 px-3">Coordinate</th>
                  </tr>
                </thead>
                <tbody>
                  {samplePoints.map((pt, idx) => (
                    <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-1.5 px-3 text-white/40">P{idx + 1}</td>
                      <td className={`py-1.5 px-3 ${mode === "vertical" ? "font-bold text-[#00f5d4]" : "text-white/80"}`}>
                        {pt.x}
                      </td>
                      <td className={`py-1.5 px-3 ${mode === "horizontal" ? "font-bold text-[#ffc107]" : "text-white/80"}`}>
                        {pt.y}
                      </td>
                      <td className="py-1.5 px-3 text-white/90">
                        ({pt.x}, {pt.y})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] text-white/60 mt-2.5 leading-relaxed">
              {mode === "horizontal" ? (
                <>💡 Notice: <strong>y is always {currentVal}</strong> for every point, while x changes freely along the line.</>
              ) : (
                <>💡 Notice: <strong>x is always {currentVal}</strong> for every point, while y changes freely along the line.</>
              )}
            </p>
          </div>

          {/* Slope & Properties Card */}
          <div className="bg-[#15172e] rounded-2xl p-4 border border-white/10 shadow-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-3">Line Properties</h4>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <div className="text-[11px] text-white/50">Slope (m)</div>
                <div className="text-base font-black font-mono text-[#ffb703] mt-0.5">
                  {mode === "horizontal" ? "0 (Zero)" : "Undefined"}
                </div>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <div className="text-[11px] text-white/50">Parallel To</div>
                <div className="text-base font-black font-mono text-[#00f5d4] mt-0.5">
                  {mode === "horizontal" ? "X-Axis" : "Y-Axis"}
                </div>
              </div>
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
              onClick={handleVerify}
              className={`w-full py-4 rounded-xl font-bold font-display text-base transition-all flex items-center justify-center gap-2 shadow-lg ${
                isTargetHit
                  ? "bg-gradient-to-r from-emerald-400 to-green-500 text-slate-950 hover:brightness-110 shadow-green-500/25"
                  : "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 hover:brightness-110 shadow-amber-500/20"
              }`}
            >
              <Target className="w-5 h-5" /> Lock In Alignment
            </button>
          ) : (
            <button
              onClick={handleNextMission}
              className="w-full py-4 rounded-xl font-bold font-display text-base bg-gradient-to-r from-[#06d6a0] to-[#05b384] text-slate-950 hover:brightness-110 shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 animate-pulse"
            >
              {missionIndex < MISSIONS.length - 1 ? (
                <>Next Mission <ArrowRight className="w-5 h-5" /></>
              ) : (
                <>Complete Station 1 <CheckCircle2 className="w-5 h-5" /></>
              )}
            </button>
          )}

          {/* Success / Explanation Popup */}
          <AnimatePresence>
            {showExplanation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-emerald-950/70 border border-emerald-500/40 rounded-2xl p-4 text-emerald-100 shadow-xl"
              >
                <div className="flex items-center gap-2 font-bold text-emerald-400 text-sm mb-1">
                  <CheckCircle2 className="w-4 h-4" /> Waypoint Captured!
                </div>
                <p className="text-xs leading-relaxed text-emerald-100/90">
                  {currentMission.lesson}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}
