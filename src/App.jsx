import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GridNavigator from './components/GridNavigator';
import PerpendicularCrosshair from './components/PerpendicularCrosshair';
import RelationshipDecoder from './components/RelationshipDecoder';
import { Volume2, VolumeX, Sparkles, Compass, CheckCircle2, ArrowRight, RotateCcw, Award } from 'lucide-react';

// ============================================================
// AUDIO SYSTEM: Web Audio API SFX + Audio Files + Speech Fallback
// ============================================================
let currentAudio = null;
let isAudioMuted = false;
let lastPlayedFileKey = null;
let lastPlayedFallbackText = null;

// Web Audio API Synthesizer for instant, zero-latency SFX
let audioCtx = null;
const getAudioContext = () => {
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
};

const playSfx = (type) => {
  if (isAudioMuted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const now = ctx.currentTime;

    if (type === 'correct') {
      // Pleasant two-tone chime (587Hz -> 880Hz)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now); // D5
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
      osc2.frequency.setValueAtTime(880, now + 0.15);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.5);
      osc2.start(now + 0.15);
      osc2.stop(now + 0.5);
    } else if (type === 'wrong') {
      // Soft gentle low double beep
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.setValueAtTime(220, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  } catch (e) {
    // Audio context not allowed yet
  }
};

const playAudio = (fileKey, fallbackText = '') => {
  lastPlayedFileKey = fileKey;
  lastPlayedFallbackText = fallbackText;
  if (isAudioMuted) return;

  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }

  const audioPath = `/audio/${fileKey}.mp3`;
  const audio = new Audio(audioPath);
  currentAudio = audio;

  audio.play().catch(() => {
    // Browser TTS fallback disabled; only generated .mp3 narration is used
  });
};

const stopAudio = () => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
};

const PHASES = ["welcome", "wonder", "story", "simulate", "play", "reflect"];

// ============================================================
// 20 STATIC TEXT-ONLY QUESTIONS (GRADE 7 DIFFICULTY PROGRESSION)
// No images within questions
// ============================================================
const STATIC_QUESTIONS = [
  {
    id: "q1",
    prompt: "Which equation represents a horizontal line passing through the point (3, 5)?",
    options: ["y = 5", "x = 3", "y = 3"],
    correctAnswer: "y = 5",
    speech: "Which equation represents a horizontal line passing through the point 3 comma 5?"
  },
  {
    id: "q2",
    prompt: "A vertical line passes through (-4, 2). What is the equation of this line?",
    options: ["x = -4", "y = 2", "x = 2"],
    correctAnswer: "x = -4",
    speech: "A vertical line passes through negative 4 comma 2. What is the equation of this line?"
  },
  {
    id: "q3",
    prompt: "Which coordinate axis is always parallel to a horizontal line?",
    options: ["x-axis", "y-axis", "Both axes"],
    correctAnswer: "x-axis",
    speech: "Which coordinate axis is always parallel to a horizontal line?"
  },
  {
    id: "q4",
    prompt: "Which coordinate axis is always parallel to a vertical line?",
    options: ["y-axis", "x-axis", "Origin"],
    correctAnswer: "y-axis",
    speech: "Which coordinate axis is always parallel to a vertical line?"
  },
  {
    id: "q5",
    prompt: "What is true about the y-coordinates of all points lying on a horizontal line?",
    options: ["They are all equal", "They are all zero", "They constantly increase"],
    correctAnswer: "They are all equal",
    speech: "What is true about the y-coordinates of all points lying on a horizontal line?"
  },
  {
    id: "q6",
    prompt: "What is the slope (gradient) of any horizontal line in coordinate geometry?",
    options: ["0 (Zero)", "Undefined", "1"],
    correctAnswer: "0 (Zero)",
    speech: "What is the slope of any horizontal line in coordinate geometry?"
  },
  {
    id: "q7",
    prompt: "What is the slope (gradient) of any vertical line in coordinate geometry?",
    options: ["Undefined", "0 (Zero)", "1"],
    correctAnswer: "Undefined",
    speech: "What is the slope of any vertical line in coordinate geometry?"
  },
  {
    id: "q8",
    prompt: "Which of the following points lies on the horizontal line y = -3?",
    options: ["(7, -3)", "(-3, 7)", "(0, 3)"],
    correctAnswer: "(7, -3)",
    speech: "Which of the following points lies on the horizontal line y equals negative 3?"
  },
  {
    id: "q9",
    prompt: "Which of the following points lies on the vertical line x = 6?",
    options: ["(6, -8)", "(-8, 6)", "(0, 6)"],
    correctAnswer: "(6, -8)",
    speech: "Which of the following points lies on the vertical line x equals 6?"
  },
  {
    id: "q10",
    prompt: "If two points are (2, 9) and (8, 9), what type of relationship connects them?",
    options: ["Horizontal line (y = 9)", "Vertical line (x = 2)", "Diagonal line"],
    correctAnswer: "Horizontal line (y = 9)",
    speech: "If two points are 2 comma 9 and 8 comma 9, what type of line connects them?"
  },
  {
    id: "q11",
    prompt: "What is the horizontal distance between the points (-2, 4) and (5, 4)?",
    options: ["7 units", "3 units", "9 units"],
    correctAnswer: "7 units",
    speech: "What is the horizontal distance between negative 2 comma 4 and 5 comma 4?"
  },
  {
    id: "q12",
    prompt: "What is the vertical distance between the points (3, -5) and (3, 7)?",
    options: ["12 units", "2 units", "10 units"],
    correctAnswer: "12 units",
    speech: "What is the vertical distance between 3 comma negative 5 and 3 comma 7?"
  },
  {
    id: "q13",
    prompt: "At what coordinates do the horizontal line y = 4 and the vertical line x = -1 intersect?",
    options: ["(-1, 4)", "(4, -1)", "(0, 0)"],
    correctAnswer: "(-1, 4)",
    speech: "At what coordinates do the horizontal line y equals 4 and the vertical line x equals negative 1 intersect?"
  },
  {
    id: "q14",
    prompt: "What angle is formed where a horizontal line meets a vertical line?",
    options: ["90° (Right angle)", "180° (Straight angle)", "45° (Acute angle)"],
    correctAnswer: "90° (Right angle)",
    speech: "What angle is formed where a horizontal line meets a vertical line?"
  },
  {
    id: "q15",
    prompt: "Which equation represents the x-axis itself?",
    options: ["y = 0", "x = 0", "y = x"],
    correctAnswer: "y = 0",
    speech: "Which equation represents the x-axis itself?"
  },
  {
    id: "q16",
    prompt: "Which equation represents the y-axis itself?",
    options: ["x = 0", "y = 0", "x = 1"],
    correctAnswer: "x = 0",
    speech: "Which equation represents the y-axis itself?"
  },
  {
    id: "q17",
    prompt: "A line passes through (-5, -2) and (-5, 8). Which statement is correct?",
    options: ["It is vertical with equation x = -5", "It is horizontal with equation y = -2", "It is horizontal with equation y = 8"],
    correctAnswer: "It is vertical with equation x = -5",
    speech: "A line passes through negative 5 comma negative 2 and negative 5 comma 8. Which statement is correct?"
  },
  {
    id: "q18",
    prompt: "If a drone moves along the horizontal line y = 7 from x = -3 to x = 11, how far did it travel?",
    options: ["14 units", "8 units", "7 units"],
    correctAnswer: "14 units",
    speech: "If a drone moves along the horizontal line y equals 7 from x equals negative 3 to x equals 11, how far did it travel?"
  },
  {
    id: "q19",
    prompt: "Why is the slope of a vertical line undefined in coordinate geometry?",
    options: ["Change in x is zero, causing division by zero", "Change in y is zero", "It has no coordinates"],
    correctAnswer: "Change in x is zero, causing division by zero",
    speech: "Why is the slope of a vertical line undefined in coordinate geometry?"
  },
  {
    id: "q20",
    prompt: "A rectangle has vertices at (1, 2), (5, 2), (5, 6), and (1, 6). Which side is a horizontal segment of length 4?",
    options: ["Segment from (1, 2) to (5, 2)", "Segment from (1, 2) to (1, 6)", "Segment from (5, 2) to (5, 6)"],
    correctAnswer: "Segment from (1, 2) to (5, 2)",
    speech: "A rectangle has vertices at 1 comma 2, 5 comma 2, 5 comma 6, and 1 comma 6. Which side is a horizontal segment of length 4?"
  }
];

export default function App() {
  useEffect(() => {
    // Preload heavy story illustrations
    const imagesToPreload = ["/story1.png", "/story2.png", "/story3.png"];
    imagesToPreload.forEach(src => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const [phase, setPhase] = useState("welcome");
  const [muted, setMuted] = useState(false);
  const [playScore, setPlayScore] = useState({ correct: 0, total: 20, xp: 0 });

  const phaseIndex = PHASES.indexOf(phase);

  const handleNext = () => {
    if (phaseIndex < PHASES.length - 1) {
      setPhase(PHASES[phaseIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (phaseIndex > 0) {
      setPhase(PHASES[phaseIndex - 1]);
    }
  };

  const toggleMute = () => {
    isAudioMuted = !isAudioMuted;
    setMuted(isAudioMuted);
    if (isAudioMuted) {
      stopAudio();
    } else {
      if (lastPlayedFileKey) {
        playAudio(lastPlayedFileKey, lastPlayedFallbackText);
      }
    }
  };

  useEffect(() => {
    return () => stopAudio();
  }, [phase]);

  return (
    <>
      {/* Floating Coordinate Math Symbols */}
      <div className="floating-numbers" aria-hidden="true">
        <div className="floating-number" style={{ top: '10%', left: '8%', animationDelay: '0s' }}>y = c</div>
        <div className="floating-number" style={{ top: '25%', right: '15%', animationDelay: '2.5s' }}>x = k</div>
        <div className="floating-number" style={{ bottom: '22%', left: '20%', animationDelay: '4.5s' }}>⟂ 90°</div>
        <div className="floating-number" style={{ bottom: '35%', right: '8%', animationDelay: '7s' }}>m = 0</div>
      </div>

      <div className="app-container">
        {/* Audio Mute Button */}
        <button
          onClick={toggleMute}
          className="audio-toggle-btn"
          aria-label={muted ? "Unmute audio" : "Mute audio"}
        >
          {muted ? <VolumeX className="w-6 h-6 text-red-400" /> : <Volume2 className="w-6 h-6 text-white" />}
        </button>

        {/* Home Button */}
        {phase !== "welcome" && (
          <button className="home-btn" onClick={() => { stopAudio(); setPhase("welcome"); }}>
            🏠 Home
          </button>
        )}

        {/* Journey Progress Bar */}
        {phase !== "welcome" && (
          <div className="journey-bar">
            {[
              { id: "wonder", label: "Wonder", icon: "🔍" },
              { id: "story", label: "Story", icon: "📖" },
              { id: "simulate", label: "Simulate", icon: "🧪" },
              { id: "play", label: "Practice", icon: "🎮" },
              { id: "reflect", label: "Reflect", icon: "📓" }
            ].map((step, idx) => {
              const isActive = phase === step.id;
              const isPast = PHASES.indexOf(phase) > PHASES.indexOf(step.id);
              return (
                <div key={step.id} className="journey-step-wrapper" style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isPast ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isPast ? '✓' : step.icon}</div>
                    <div className="journey-step-label">{step.label}</div>
                  </div>
                  {idx < 4 && (
                    <div className={`journey-connector ${PHASES.indexOf(phase) > PHASES.indexOf(step.id) ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Main Content Transitions */}
        <AnimatePresence mode="wait">
          {phase === "welcome" && <WelcomeScreen onStart={handleNext} />}
          {phase === "wonder" && <WonderPhase onNext={handleNext} onBack={() => setPhase("welcome")} />}
          {phase === "story" && <StoryPhase onNext={handleNext} onBack={() => setPhase("wonder")} />}
          {phase === "simulate" && <SimulatePhase onNext={handleNext} onBack={() => setPhase("story")} />}
          {phase === "play" && (
            <PracticePhase
              onComplete={(results) => { setPlayScore(results); handleNext(); }}
              onBack={() => setPhase("simulate")}
            />
          )}
          {phase === "reflect" && (
            <ReflectPhase
              score={playScore}
              onRestart={() => setPhase("welcome")}
              onBack={() => setPhase("play")}
            />
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                WELCOME SCREEN                              */
/* -------------------------------------------------------------------------- */
function WelcomeScreen({ onStart }) {
  const [learningStarted, setLearningStarted] = useState(false);

  const welcomeSpeech = "Welcome to Horizontal and Vertical Relationships! Today in Grade 7 Maths, you will master lines with constant coordinates, equations like y equals c and x equals k, zero and undefined slopes, and perpendicular intersections on the Cartesian plane!";

  return (
    <div className="intro-screen">
      <div className="intro-badge">✨ · Grade 7 Maths</div>
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Horizontal & Vertical</span>{' '}
        <span style={{ color: 'var(--text-primary)' }}>Relationships</span>
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginTop: 4, fontFamily: 'var(--font-display)' }}>
        Lesson: Constant Coordinates, Equations y = c & x = k, and Perpendicular Lines
      </p>

      <div className="mascot-container">
        <div className="mascot">🧭</div>
        <div className="speech-bubble">
          Let's explore how lines navigate the coordinate plane! 📐
        </div>
      </div>

      <p className="intro-desc">
        Take command of the <strong style={{ color: 'var(--gold)' }}>Coordinate Scanner</strong> and unlock the secrets of constant lines and perpendicular angles!
      </p>

      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {[
            { icon: "🔍", label: "Wonder", desc: "The Horizon & Zenith" },
            { icon: "📖", label: "Story", desc: "Skyline & Radar" },
            { icon: "🧪", label: "Simulate", desc: "Interactive Laser Labs" },
            { icon: "🎮", label: "Practice", desc: "20 Grade 7 Challenges" },
            { icon: "📓", label: "Reflect", desc: "Mastery Journal" }
          ].map((p, i, arr) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < arr.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {!learningStarted ? (
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          onClick={() => {
            stopAudio();
            playAudio("welcome", welcomeSpeech);
            setLearningStarted(true);
          }}
        >
          Start Learning
        </button>
      ) : (
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          style={{ marginTop: '20px' }}
          onClick={() => {
            stopAudio();
            onStart();
          }}
        >
          🚀 Begin Your Journey!
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                1. WONDER PHASE                             */
/* -------------------------------------------------------------------------- */
function WonderPhase({ onNext, onBack }) {
  const [stage, setStage] = useState(0);
  const [wonderDemo, setWonderDemo] = useState("horizontal"); // "horizontal" or "vertical"

  const wonderSpeech = "Look at the ocean horizon stretching flat side to side, and look at a skyscraper reaching straight up to the clouds! On a coordinate grid, what makes a line horizontal or vertical? When you move sideways versus straight up, what changes and what stays exactly the same?";

  useEffect(() => {
    playAudio("wonder", wonderSpeech);
    const t1 = setTimeout(() => setStage(1), 800);
    const t2 = setTimeout(() => setStage(2), 2500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleDiscover = () => {
    stopAudio();
    setTimeout(() => onNext(), 400);
  };

  return (
    <div className="wonder-phase">
      <div className="wonder-particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className="wonder-particle" style={{
            left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`, animationDuration: `${8 + Math.random() * 12}s`,
            fontSize: `${1.2 + Math.random() * 1.5}rem`,
          }}>✨</span>
        ))}
      </div>

      <div className="wonder-content" style={{ maxWidth: '850px' }}>
        <div className={`wonder-qmark ${stage >= 1 ? 'revealed' : ''}`}>
          <span className="wonder-qmark-icon">?</span>
          <div className="wonder-qmark-glow" />
        </div>

        <div className={`wonder-mascot ${stage >= 1 ? 'visible' : ''}`} style={{ marginBottom: '16px' }}>
          <div className="mascot thinking">🧭</div>
        </div>

        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`} style={{ maxWidth: '800px', margin: '0 auto', padding: '36px' }}>
          <div className="wonder-emoji" style={{ fontSize: '3rem', marginBottom: '12px' }}>🌅 🏢 📐</div>
          <h2 className="wonder-question-text" style={{ fontSize: '1.6rem', lineHeight: '1.5', color: '#fff', textAlign: 'center' }}>
            Look at the horizon stretching flat side-to-side, and a skyscraper standing straight up! On a coordinate grid, what makes a line horizontal or vertical?
          </h2>

          {/* Interactive Observation Tool */}
          <div className="mt-6 p-4 rounded-2xl bg-black/40 border border-white/10 text-left">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <span className="text-xs font-bold text-white/70 uppercase tracking-wider">Interactive Test:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => { playSfx('click'); setWonderDemo("horizontal"); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    wonderDemo === "horizontal"
                      ? "bg-[#ffb703] text-slate-950 font-black shadow-md"
                      : "bg-white/10 text-white hover:bg-white/15"
                  }`}
                >
                  ↔ Glide Horizontally
                </button>
                <button
                  onClick={() => { playSfx('click'); setWonderDemo("vertical"); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    wonderDemo === "vertical"
                      ? "bg-[#00f5d4] text-slate-950 font-black shadow-md"
                      : "bg-white/10 text-white hover:bg-white/15"
                  }`}
                >
                  ↕ Ascend Vertically
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-sm">
              {wonderDemo === "horizontal" ? (
                <div className="space-y-1">
                  <div className="text-[#ffb703] font-bold text-base flex items-center gap-2">
                    <span>🛸</span> Drone flying flat across elevation: y = 3
                  </div>
                  <p className="text-white/80 text-xs leading-relaxed font-mono mt-1">
                    Points: (-4, 3) ➔ (-1, 3) ➔ (2, 3) ➔ (5, 3)
                  </p>
                  <p className="text-emerald-400 text-xs font-semibold mt-1">
                    Observation: The x-value changes freely, but the y-value is ALWAYS 3! Slope m = 0.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="text-[#00f5d4] font-bold text-base flex items-center gap-2">
                    <span>🚀</span> Rocket launching straight up along: x = 2
                  </div>
                  <p className="text-white/80 text-xs leading-relaxed font-mono mt-1">
                    Points: (2, -3) ➔ (2, 0) ➔ (2, 3) ➔ (2, 6)
                  </p>
                  <p className="text-cyan-300 text-xs font-semibold mt-1">
                    Observation: The y-value changes freely, but the x-value is ALWAYS 2! Slope is Undefined.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <button
          className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`}
          onClick={handleDiscover}
          id="discover-btn"
          style={{ marginTop: '24px' }}
        >
          <span className="wonder-btn-sparkle">📖</span>
          Explore Grid Stories →
        </button>

        <div style={{ marginTop: '20px' }}>
          <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                2. STORY PHASE                              */
/* -------------------------------------------------------------------------- */
function StoryPhase({ onNext, onBack }) {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "The Metropolis Blueprint",
      text: "Sofia the urban architect is mapping the futuristic metropolis of Skybeam City. The Grand East-West Boulevard runs flat across the horizon. Every vehicle traveling on it has the exact same y-coordinate (y = 4). It is a Horizontal Line with slope zero!",
      audio: "story1",
      image: "/story1.png",
      tag: "Horizontal Relationship: y = 4 (m = 0)"
    },
    {
      title: "Flight Control & Rocket Launch",
      text: "At Aerospace Command, radar tracks commercial airliners cruising at a fixed cruising altitude along horizontal paths (y = 8). Meanwhile, deep-space shuttles launch straight upward along vertical paths (x = -3). For vertical lines, x never changes, and the slope is undefined!",
      audio: "story2",
      image: "/story2.png",
      tag: "Vertical Relationship: x = -3 (m = undefined)"
    },
    {
      title: "The Star Observatory Lasers",
      text: "To align the giant celestial telescope, astronomers fire two precision lasers: a flat horizontal laser (y = 2) and an upright vertical laser (x = 5). Where they cross, they form an exact 90-degree right angle! Horizontal and vertical lines are perpendicular, meeting at the unique point (5, 2).",
      audio: "story3",
      image: "/story3.png",
      tag: "Perpendicular Intersection: 90° Right Angle at (5, 2)"
    }
  ];

  useEffect(() => {
    stopAudio();
    playAudio(steps[step].audio, steps[step].text);
  }, [step]);

  return (
    <div className="story-phase w-full flex flex-col items-center">
      <div
        className="story-card shadow-2xl"
        style={{
          width: "100%",
          maxWidth: "1000px",
          minHeight: "520px",
          background: "#1d1f3b",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "24px",
          display: "flex",
          overflow: "hidden",
          flexDirection: "row"
        }}
      >
        {/* Left Side: Illustration */}
        <div
          style={{
            flex: 1.1,
            position: "relative",
            background: "#090a15",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "360px"
          }}
        >
          <img
            src={steps[step].image}
            alt={steps[step].title}
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.95 }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              right: 0,
              width: "80px",
              background: "linear-gradient(to left, #1d1f3b, transparent)"
            }}
          />
        </div>

        {/* Right Side: Narrative */}
        <div
          style={{
            flex: 1,
            padding: "36px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            textAlign: "left",
            zIndex: 10
          }}
        >
          <div className="inline-block self-start mb-2 px-3 py-1 rounded-full bg-[#ffb703]/10 border border-[#ffb703]/30 text-[#ffb703] text-xs font-mono font-bold">
            {steps[step].tag}
          </div>

          <motion.h2
            key={`title-${step}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-display font-black text-[#ffb703] mb-4 drop-shadow-md"
            style={{ fontSize: "2.4rem", lineHeight: 1.2 }}
          >
            {steps[step].title}
          </motion.h2>

          <motion.p
            key={`text-${step}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-white/90 font-medium"
            style={{ fontSize: "1.2rem", lineHeight: "1.6" }}
          >
            {steps[step].text}
          </motion.p>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="flex justify-between w-full max-w-5xl mt-8 px-4 items-center">
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline text-base">
          ← Back
        </button>
        <div className="flex gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-all ${
                i === step ? 'bg-[#ffb703] scale-125' : 'bg-white/20'
              }`}
            />
          ))}
        </div>
        <button
          onClick={() => {
            stopAudio();
            if (step < steps.length - 1) setStep(step + 1);
            else onNext();
          }}
          className="btn btn-primary text-base"
        >
          {step < steps.length - 1 ? 'Next Chapter →' : 'To Simulations →'}
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               3. SIMULATE PHASE                            */
/* -------------------------------------------------------------------------- */
const STATIONS = [
  { id: 0, title: 'Horizon & Zenith Scanner', icon: '🧭' },
  { id: 1, title: 'Laser Crosshair', icon: '🎯' },
  { id: 2, title: 'Equation Decoder', icon: '🔐' },
];

function SimulatePhase({ onNext, onBack }) {
  const [station, setStation] = useState(0);

  const simulateSpeech = "Welcome to the Coordinate Simulation Labs! Explore the Horizon and Zenith Scanner, the Perpendicular Crosshair, and the Equation Decoder!";

  useEffect(() => {
    playAudio("simulate", simulateSpeech);
  }, []);

  const nextStation = () => {
    stopAudio();
    if (station < STATIONS.length - 1) {
      setStation(s => s + 1);
    } else {
      onNext();
    }
  };

  return (
    <div className="simulate-phase w-full flex flex-col items-center">
      {/* Simulation Header */}
      <div className="simulate-header w-full max-w-4xl text-center" style={{ marginBottom: '24px' }}>
        <h3 className="simulate-label flex items-center justify-center gap-3" style={{ fontSize: '1.8rem', marginBottom: '8px' }}>
          🧪 Coordinate Simulation Labs
          <button
            onClick={() => playAudio("simulate", simulateSpeech)}
            className="btn btn-sm btn-outline"
            style={{ padding: '8px', border: 'none' }}
            title="Read instructions"
          >
            🔊
          </button>
        </h3>
        <p className="text-white/60 text-sm">
          Station {station + 1}: {STATIONS[station].title}
        </p>
      </div>

      {/* Progress Dots */}
      <div className="progress-dots" style={{ marginBottom: '28px' }}>
        {STATIONS.map((s, i) => (
          <div key={i} className="simulate-dot-wrapper">
            <div
              className={`progress-dot ${i === station ? 'active' : i < station ? 'completed' : ''}`}
              style={{ width: '16px', height: '16px', marginBottom: '6px' }}
            />
            <span className="simulate-dot-label" style={{ fontSize: '1.4rem' }}>{s.icon}</span>
          </div>
        ))}
      </div>

      {/* Current Simulation Station */}
      <div className="w-full max-w-4xl" style={{ minHeight: '520px' }}>
        {station === 0 && (
          <GridNavigator
            onComplete={nextStation}
            playAudio={playAudio}
            playSfx={playSfx}
          />
        )}
        {station === 1 && (
          <PerpendicularCrosshair
            onComplete={nextStation}
            playAudio={playAudio}
            playSfx={playSfx}
          />
        )}
        {station === 2 && (
          <RelationshipDecoder
            onComplete={nextStation}
            playAudio={playAudio}
            playSfx={playSfx}
          />
        )}
      </div>

      {/* Navigation Footbar */}
      <div className="sim-nav w-full max-w-4xl" style={{ marginTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>
          ← Back
        </button>
        <button onClick={() => { stopAudio(); onNext(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>
          Skip Phase →
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                4. PRACTICE PHASE                           */
/* -------------------------------------------------------------------------- */
function PracticePhase({ onComplete, onBack }) {
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedbackState, setFeedbackState] = useState(null); // 'correct' or 'wrong'

  const currentQ = STATIC_QUESTIONS[qIndex];

  useEffect(() => {
    stopAudio();
    setSelectedOption(null);
    setFeedbackState(null);

    if (qIndex === 0) {
      playAudio("practice_intro", "Quiz Time! Test your mastery with twenty Grade 7 challenges on horizontal and vertical relationships.");
      setTimeout(() => {
        playAudio(currentQ.id, currentQ.speech);
      }, 3500);
    } else {
      playAudio(currentQ.id, currentQ.speech);
    }
  }, [qIndex]);

  const handleAns = (val) => {
    if (selectedOption !== null) return; // Prevent double click
    setSelectedOption(val);

    const isCorrect = val === currentQ.correctAnswer;
    if (isCorrect) {
      setFeedbackState('correct');
      playSfx('correct');
      playAudio("correct", "Outstanding! That is correct!");
      setScore(s => s + 1);
    } else {
      setFeedbackState('wrong');
      playSfx('wrong');
      playAudio("wrong", "Not quite! Look at the constant coordinate and try again.");
    }

    setTimeout(() => {
      if (qIndex < STATIC_QUESTIONS.length - 1) {
        setQIndex(qIndex + 1);
      } else {
        stopAudio();
        const finalCorrect = score + (isCorrect ? 1 : 0);
        onComplete({
          correct: finalCorrect,
          total: STATIC_QUESTIONS.length,
          xp: finalCorrect * 15
        });
      }
    }, 1600);
  };

  return (
    <div className="practice-phase w-full flex flex-col items-center justify-center" style={{ minHeight: "100vh", paddingTop: "80px", paddingBottom: "40px" }}>
      <div
        className="glass-card w-full max-w-4xl mt-6 p-8 flex flex-col items-center text-center shadow-2xl relative overflow-hidden"
        style={{ minHeight: "500px", justifyContent: "center" }}
      >
        {/* Glow Decor */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffb703] opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#00f5d4] opacity-10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        {/* Progress Badge */}
        <div className="flex items-center gap-2 mb-3 z-10">
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-white/10 text-white/80 border border-white/10">
            Grade 7 Practice · {qIndex + 1} of {STATIC_QUESTIONS.length}
          </span>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
            Score: {score}
          </span>
        </div>

        <h2 style={{ fontSize: '2.2rem', color: 'var(--gold)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px', zIndex: 10 }}>
          <span>🎮</span> Challenge Question
        </h2>

        {/* Question Text */}
        <h3 style={{ fontSize: '1.7rem', marginBottom: '28px', color: '#fff', maxWidth: '800px', lineHeight: '1.4', zIndex: 10 }}>
          {currentQ.prompt}
        </h3>

        {/* Options */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center', zIndex: 10, marginTop: '20px', width: '100%' }}>
          {currentQ.options.map(opt => {
            const isSelected = selectedOption === opt;
            const isCorrect = opt === currentQ.correctAnswer;
            let btnClass = "btn btn-primary";

            if (selectedOption !== null) {
              if (isSelected && isCorrect) {
                btnClass = "btn btn-green";
              } else if (isSelected && !isCorrect) {
                btnClass = "btn bg-red-600 text-white";
              } else if (isCorrect) {
                btnClass = "btn btn-green";
              } else {
                btnClass = "btn btn-outline opacity-50";
              }
            }

            return (
              <button
                key={opt}
                disabled={selectedOption !== null}
                className={btnClass}
                style={{ fontSize: '1.3rem', padding: '16px 36px', minWidth: '180px' }}
                onClick={() => handleAns(opt)}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback Note */}
        {feedbackState && (
          <div className="mt-6 z-10 text-sm font-bold flex items-center gap-2 animate-bounce">
            {feedbackState === 'correct' ? (
              <span className="text-emerald-400">✓ Correct! Excellent mathematical reasoning!</span>
            ) : (
              <span className="text-rose-400">✗ Incorrect! The right answer is: {currentQ.correctAnswer}</span>
            )}
          </div>
        )}
      </div>

      <div className="w-full max-w-4xl mt-8">
        <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.1)' }}>
          ← Back
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                5. REFLECT PHASE                            */
/* -------------------------------------------------------------------------- */
function ReflectPhase({ score, onRestart, onBack }) {
  const reflectSpeech = "Spectacular work! You have mastered Horizontal and Vertical Relationships! Remember: horizontal lines have constant y and zero slope, while vertical lines have constant x and undefined slope!";

  useEffect(() => {
    stopAudio();
    playAudio("reflect", reflectSpeech);
  }, []);

  const percentage = Math.round((score.correct / score.total) * 100);

  return (
    <div className="reflect-phase w-full flex flex-col items-center">
      <div className="glass-card w-full max-w-3xl p-10 flex flex-col items-center text-center">
        <h2 className="text-[#06D6A0] font-black mb-2" style={{ fontSize: "3.5rem" }}>
          Spectacular Job! 🏆
        </h2>
        <p className="text-xl text-white/80 mb-6">
          You answered <strong>{score.correct}</strong> out of <strong>{score.total}</strong> questions correctly ({percentage}%)!
        </p>

        {/* Score and XP Medallion */}
        <div className="flex gap-6 mb-8">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 min-w-[130px]">
            <div className="text-xs text-white/50 uppercase font-bold">Accuracy</div>
            <div className="text-3xl font-black font-mono text-[#ffb703] mt-1">{percentage}%</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 min-w-[130px]">
            <div className="text-xs text-white/50 uppercase font-bold">XP Earned</div>
            <div className="text-3xl font-black font-mono text-[#06D6A0] mt-1">+{score.xp} XP</div>
          </div>
        </div>

        {/* Key Takeaways Card */}
        <div className="w-full text-left bg-black/30 border border-white/10 rounded-2xl p-5 mb-8 text-sm">
          <h4 className="text-[#ffb703] font-bold text-base mb-3 flex items-center gap-2">
            <Award className="w-5 h-5" /> Key Concepts Mastered:
          </h4>
          <ul className="space-y-2 text-white/80 text-xs md:text-sm">
            <li className="flex items-start gap-2">
              <span className="text-[#ffb703] font-bold">↔ Horizontal Lines:</span>
              <span>All points share the same y-value (equation: <strong>y = c</strong>). They are parallel to the x-axis and have <strong>slope 0</strong>.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#00f5d4] font-bold">↕ Vertical Lines:</span>
              <span>All points share the same x-value (equation: <strong>x = k</strong>). They are parallel to the y-axis and have <strong>undefined slope</strong>.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-bold">⟂ Perpendicularity:</span>
              <span>Horizontal and vertical lines meet at an exact <strong>90° right angle</strong> and intersect at the unique point <strong>(k, c)</strong>.</span>
            </li>
          </ul>
        </div>

        <div className="flex gap-4">
          <button onClick={() => { stopAudio(); onBack(); }} className="btn btn-outline">
            ← Back
          </button>
          <button onClick={() => { stopAudio(); onRestart(); }} className="btn btn-primary">
            Play Again 🔄
          </button>
        </div>
      </div>
    </div>
  );
}
