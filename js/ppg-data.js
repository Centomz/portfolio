// PPG project data, from github.com/Centomz/ppg-esp32 (README and data/ppg_raw_rest.csv).
const WAVE=[0.63,0.619,0.612,0.604,0.593,0.576,0.552,0.523,0.49,0.457,0.427,0.399,0.372,0.344,0.312,0.276,0.233,0.187,0.137,0.087,0.041,0.008,0.0,0.033,0.12,0.263,0.445,0.638,0.807,0.926,0.989,1.0,0.975,0.934,0.893,0.859,0.838,0.829,0.833,0.846,0.867,0.889,0.905,0.912,0.908,0.895,0.877,0.855,0.833,0.811,0.79,0.768,0.747,0.724,0.7,0.673,0.645,0.616,0.588,0.562,0.537,0.512,0.487,0.461,0.437,0.412,0.387,0.358,0.324,0.287,0.245,0.203,0.165,0.141,0.145,0.191,0.285,0.424,0.588,0.746,0.87,0.945,0.97,0.958,0.923,0.881,0.841,0.81,0.791,0.783,0.786,0.795,0.805,0.812,0.814,0.808,0.796,0.777,0.754,0.727,0.7,0.672,0.645,0.621,0.599,0.581,0.567,0.554,0.543,0.532,0.519,0.504,0.488,0.471,0.454,0.438,0.422,0.404,0.384,0.36,0.331,0.296,0.259,0.224,0.198,0.19,0.213,0.277,0.384,0.524,0.671,0.798,0.885,0.925,0.923,0.892,0.848,0.803,0.768,0.745,0.735,0.738,0.75,0.768,0.787,0.8,0.805,0.798,0.779,0.752,0.722,0.692,0.667,0.647,0.634,0.626,0.623,0.621,0.616,0.607,0.592,0.573,0.552,0.53,0.509,0.491,0.477,0.466,0.457,0.447,0.434,0.416,0.392,0.363,0.331,0.304,0.291,0.306,0.356,0.445,0.564,0.691,0.799,0.871,0.902,0.896,0.865,0.823,0.782,0.751,0.733,0.731,0.745,0.77,0.8,0.825,0.841,0.842,0.829,0.805,0.773,0.737,0.7,0.665,0.635,0.611,0.593,0.578,0.564,0.55,0.534,0.515,0.495,0.475,0.457,0.44,0.427,0.415,0.403,0.388,0.369,0.343,0.312,0.28,0.258,0.258,0.296,0.379,0.502,0.644,0.777,0.879,0.937,0.953,0.937,0.901,0.858,0.816,0.781,0.756,0.743,0.741,0.747,0.755,0.759,0.755,0.743,0.723,0.697,0.668,0.638,0.61,0.586,0.566,0.551,0.538,0.528,0.518,0.506,0.493,0.479,0.463,0.447,0.431,0.416,0.402,0.387,0.372,0.354,0.333,0.308,0.28,0.252,0.227,0.213,0.221,0.262,0.345,0.467,0.614,0.76,0.879,0.957,0.991,0.989,0.963,0.928,0.891,0.86,0.838,0.826,0.824,0.829,0.838,0.846,0.848,0.843,0.83,0.812,0.792,0.773,0.755,0.74,0.726,0.714,0.703,0.693,0.682,0.67,0.655,0.637,0.616,0.59,0.561,0.529,0.495,0.461,0.429,0.398,0.37,0.343,0.315,0.284,0.248,0.211,0.178,0.16,0.169,0.216,0.305,0.429,0.568,0.696,0.79,0.843,0.855,0.837,0.805,0.771,0.745,0.728,0.72,0.72,0.726,0.737,0.747,0.751,0.745,0.73,0.708,0.683,0.658,0.636,0.62,0.608,0.602,0.601,0.604,0.609,0.614,0.617,0.615,0.607,0.592,0.571,0.545,0.517,0.491,0.468,0.45,0.437,0.428,0.42,0.411,0.401,0.389,0.375,0.36,0.345,0.338,0.349,0.387,0.462,0.571,0.699,0.821,0.915,0.971,0.988,0.975,0.946,0.912,0.88,0.853,0.834,0.823,0.82,0.823,0.83,0.835,0.835,0.827,0.813,0.793,0.768,0.741,0.712,0.684,0.658,0.636,0.615,0.596,0.577,0.557,0.538,0.521,0.504,0.487,0.469,0.452,0.435,0.418,0.4,0.382,0.363,0.341,0.316,0.286,0.253,0.219,0.192,0.182,0.202,0.263,0.366,0.496,0.629,0.739,0.812,0.845,0.847,0.832,0.809,0.788,0.774,0.767,0.771,0.784,0.804,0.825,0.838,0.839,0.825,0.8,0.769,0.736,0.706,0.68,0.66,0.646,0.639,0.637,0.639,0.642,0.642,0.636,0.626,0.61,0.591,0.569,0.546,0.524,0.501,0.476,0.448,0.416,0.379,0.337,0.293,0.252,0.221,0.211,0.234,0.301,0.412,0.554,0.703,0.829,0.914,0.952,0.95,0.922,0.882,0.841,0.805,0.778,0.762,0.756,0.758,0.763,0.766,0.761,0.746,0.723,0.695,0.667,0.642,0.621,0.605,0.592,0.582,0.574,0.568,0.563,0.556,0.548,0.535,0.517,0.495,0.471,0.445,0.423,0.405,0.392,0.384,0.378,0.372,0.362,0.347,0.322,0.29,0.253,0.223,0.212,0.235,0.303,0.416,0.559,0.708,0.834,0.92,0.963,0.97,0.953,0.926,0.896,0.867,0.842,0.82,0.807,0.802,0.805,0.812,0.817,0.818,0.813,0.804,0.791,0.778,0.764,0.75,0.736,0.722,0.704,0.682,0.655,0.626,0.596,0.568,0.542,0.518,0.495,0.472,0.451,0.432,0.416,0.402,0.389,0.374,0.354,0.328,0.293,0.252,0.207,0.168,0.145,0.156,0.212,0.321,0.471,0.637,0.787,0.899,0.963,0.984,0.975,0.95,0.922,0.895,0.872,0.857,0.851,0.857,0.87,0.886,0.898,0.902,0.896,0.881,0.86,0.834,0.805,0.773,0.74,0.707,0.677];
const PPG = {
  repo: 'https://github.com/Centomz/ppg-esp32',
  bpm: 62.7,       // mean beat-to-beat rate of the resting recording shown in the monitor
  fs: 51.3,        // monitor data: resting IR, band-passed 0.5–5 Hz, every second sample
  stats: [
    ['0.4 bpm', 'gap to the smartwatch at rest (60.4 vs 60)'],
    ['99.1 Hz', 'measured sampling rate, 100 Hz target'],
    ['0.15 %', 'pulse (AC) share of the light level'],
    ['57–70', 'beat-to-beat bpm range at rest'],
  ],
  steps: [
    ['Acquire', 'ESP32 reads red and infrared light from a MAX30102 over I2C, 100 samples a second.'],
    ['Check the clock', 'Measure the real sampling rate before trusting any frequency.'],
    ['Filter', 'Butterworth band-pass 0.5–5 Hz with filtfilt, so beats are not shifted in time.'],
    ['Detect beats', 'Peaks with a prominence threshold: too low, and the dicrotic notch counts as a beat.'],
    ['Run it on the device', 'v3 firmware: spectral tracking on the ESP32, MPU-6050 to flag motion, OLED readout.'],
  ],
  limits: 'Two 60 s recordings against a consumer smartwatch, one person, at rest. Not a medical device.',
  issue: 'Open question: v3 reads 10–20 bpm above a fingertip oximeter. Working hypothesis: the sensor really samples near 80 Hz, not 100.',
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

// Sweeping monitor trace drawn from the real recording.
function waveMonitor(cv, color, opts = {}) {
  const ctx = cv.getContext('2d');
  let w = 0, h = 0, head = 0, last = performance.now(), raf = 0;
  const span = opts.seconds || 4, n = Math.round(span * PPG.fs), buf = new Float32Array(n).fill(NaN);
  let idx = 0;
  const size = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  if (reduce.matches) for (let i = 0; i < n; i++) buf[i] = WAVE[i];
  function frame(now) {
    if (!reduce.matches) {
      const adv = Math.min(10, Math.round((now - last) / 1000 * PPG.fs));
      if (adv > 0) { last = now; for (let i = 0; i < adv; i++) { buf[head] = WAVE[idx]; idx = (idx + 1) % WAVE.length; head = (head + 1) % n; for (let g = 1; g < 6; g++) buf[(head + g) % n] = NaN; } }
    }
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += w / 8) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += h / 4) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.shadowColor = color; ctx.shadowBlur = 8; ctx.beginPath();
    let pen = false;
    for (let i = 0; i < n; i++) {
      const v = buf[i]; if (isNaN(v)) { pen = false; continue; }
      const x = i / (n - 1) * w, y = h - 6 - v * (h - 12);
      pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true;
    }
    ctx.stroke(); ctx.shadowBlur = 0;
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

