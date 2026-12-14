// ============================================================
// generate_relationships_audio.cjs
// Audio script definitions for Horizontal and Vertical Relationships
// ============================================================

require('dotenv').config();
const https = require('https');
const fs = require('fs');
const path = require('path');

const API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // ElevenLabs Alice voice

const OUTPUT_DIR = path.join(__dirname, 'public', 'audio');

const AUDIO_SCRIPTS = {
  // ── WELCOME ─────────────────────────────────────────────
  welcome: `Welcome to Horizontal and Vertical Relationships! Today in Grade 7 Maths, you will master lines with constant coordinates, equations like y equals c and x equals k, zero and undefined slopes, and perpendicular intersections on the Cartesian plane!`,

  // ── WONDER ──────────────────────────────────────────────
  wonder: `Look at the horizon where the ocean meets the sky, and look at a skyscraper reaching straight upward! On a coordinate grid, what makes a line horizontal or vertical? When you move purely sideways versus straight up, what changes, and what stays exactly the same?`,

  // ── STORY ───────────────────────────────────────────────
  story1: `The City Grid Architect. Sofia is mapping the futuristic metropolis of Skybeam City. The Grand East-West Boulevard runs flat across the horizon. Every vehicle traveling on it has the exact same y-coordinate, y equals 4. That is a horizontal line with a slope of zero!`,
  story2: `Flight Control and Rocket Launch. At Aerospace Command, airplanes cruise at a constant altitude along horizontal paths like y equals 8. Meanwhile, rockets launch straight into orbit along vertical paths like x equals negative 3. For vertical lines, x is constant, and the slope is undefined!`,
  story3: `The Celestial Laser Alignment. Astronomers align the giant observatory telescope using two perpendicular laser beams: a horizontal beam at y equals 2 and a vertical beam at x equals 5. They intersect at a 90-degree right angle at the coordinates 5 comma 2!`,

  // ── SIMULATE ────────────────────────────────────────────
  simulate: `Welcome to the Coordinate Simulation Labs! Explore the Horizon and Zenith Scanner, the Perpendicular Crosshair, and the Equation Decoder!`,

  // ── PRACTICE INTRO ──────────────────────────────────────
  practice_intro: `Quiz Time! Test your mastery with twenty Grade 7 challenges on horizontal and vertical relationships.`,

  // ── REFLECT ─────────────────────────────────────────────
  reflect: `Spectacular work! You have mastered Horizontal and Vertical Relationships! Remember: horizontal lines have constant y and zero slope, while vertical lines have constant x and undefined slope!`,

  // ── FEEDBACK ────────────────────────────────────────────
  correct: `Outstanding! That is correct!`,
  wrong: `Not quite! Check the constant coordinate and try again.`,

  // ── QUIZ QUESTIONS ──────────────────────────────────────
  q1: `Which equation represents a horizontal line passing through the point 3 comma 5?`,
  q2: `A vertical line passes through negative 4 comma 2. What is the equation of this line?`,
  q3: `Which coordinate axis is always parallel to a horizontal line?`,
  q4: `Which coordinate axis is always parallel to a vertical line?`,
  q5: `What is true about the y-coordinates of all points lying on a horizontal line?`,
  q6: `What is the slope or gradient of any horizontal line?`,
  q7: `What is the slope or gradient of any vertical line?`,
  q8: `Which point lies on the horizontal line y equals negative 3?`,
  q9: `Which point lies on the vertical line x equals 6?`,
  q10: `If two points are 2 comma 9 and 8 comma 9, what type of line connects them?`,
  q11: `What is the horizontal distance between negative 2 comma 4 and 5 comma 4?`,
  q12: `What is the vertical distance between 3 comma negative 5 and 3 comma 7?`,
  q13: `At what coordinates do the horizontal line y equals 4 and the vertical line x equals negative 1 intersect?`,
  q14: `What angle is formed where a horizontal line meets a vertical line?`,
  q15: `Which equation represents the x-axis itself?`,
  q16: `Which equation represents the y-axis itself?`,
  q17: `A line passes through negative 5 comma negative 2 and negative 5 comma 8. Which statement is correct?`,
  q18: `If a drone moves along the horizontal line y equals 7 from x equals negative 3 to x equals 11, how far did it travel?`,
  q19: `Why is the slope of a vertical line undefined in coordinate geometry?`,
  q20: `A rectangle has vertices at 1 comma 2, 5 comma 2, 5 comma 6, and 1 comma 6. Which side is a horizontal segment of length 4?`,
};

function generateAudio(key, text) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
      },
    });

    const req = https.request(
      {
        hostname: 'api.elevenlabs.io',
        path: `/v1/text-to-speech/${VOICE_ID}`,
        method: 'POST',
        headers: {
          'xi-api-key': API_KEY,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const buffer = Buffer.concat(chunks);
          if (res.statusCode !== 200) {
            return reject(new Error(`HTTP ${res.statusCode} for ${key}: ${buffer.toString('utf8')}`));
          }
          const outPath = path.join(OUTPUT_DIR, `${key}.mp3`);
          fs.writeFileSync(outPath, buffer);
          console.log(`Generated ${key}.mp3 (${buffer.length} bytes)`);
          resolve();
        });
      }
    );

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function generateAll() {
  if (!API_KEY) {
    console.error('Missing ELEVENLABS_API_KEY in environment (.env)');
    process.exit(1);
  }
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const entries = Object.entries(AUDIO_SCRIPTS);
  for (const [key, text] of entries) {
    await generateAudio(key, text);
  }
  console.log(`Done! Generated ${entries.length} audio files in ${OUTPUT_DIR}`);
}

if (require.main === module) {
  generateAll().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { AUDIO_SCRIPTS };
