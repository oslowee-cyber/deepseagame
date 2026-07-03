/**
 * DEEP SEA CITY — Sound System (Programmatic Web Audio Synthesis)
 * Generates futuristic, deep-sea sci-fi sounds directly in the browser.
 * No external files required. Completely self-contained.
 */

const SoundSystem = (() => {
  let ctx = null;
  let masterGain = null;
  let ambientOsc = null;
  let ambientFilter = null;
  let noiseNode = null;
  let isMuted = false;
  let initialized = false;

  function init() {
    if (initialized) return;

    // Create audio context
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    ctx = new AudioContext();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.3, ctx.currentTime); // Low default volume
    masterGain.connect(ctx.destination);

    // Start deep-sea ambient hum
    try {
      setupAmbience();
    } catch (e) {
      console.warn("Failed to initialize ambient sound:", e);
    }

    initialized = true;
    console.log("🔊 Nereus Sound Synthesizer online.");
  }

  // Create low ambient rumble and waves programmatically
  function setupAmbience() {
    // 1. Low frequency hum (reactor/engine room)
    ambientOsc = ctx.createOscillator();
    ambientOsc.type = 'sine';
    ambientOsc.frequency.setValueAtTime(45, ctx.currentTime); // 45Hz sub-bass

    ambientFilter = ctx.createBiquadFilter();
    ambientFilter.type = 'lowpass';
    ambientFilter.frequency.setValueAtTime(100, ctx.currentTime);

    // 2. Filter sweep LFO to simulate moving water
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.08, ctx.currentTime); // very slow sweep

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(30, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(ambientFilter.frequency);

    // 3. Brown noise for ocean rushing sound
    noiseNode = createBrownNoiseNode();
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.015, ctx.currentTime);

    if (noiseNode) {
      noiseNode.connect(ambientFilter);
      noiseNode.start(0);
    }

    ambientOsc.connect(ambientFilter);
    ambientFilter.connect(masterGain);

    lfo.start(0);
    ambientOsc.start(0);
  }

  // Helper to generate brown noise
  function createBrownNoiseNode() {
    const bufferSize = 10 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; // Compensate loss
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    return noise;
  }

  // Play a holographic click/beep
  function playClick(freq = 800, duration = 0.05, type = 'sine') {
    if (!initialized || isMuted) return;
    ensureContextRunning();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq / 2, ctx.currentTime + duration);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  // Play submarine sonar ping
  function playPing() {
    if (!initialized || isMuted) return;
    ensureContextRunning();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const delay = ctx.createDelay();
    const feedback = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

    delay.delayTime.setValueAtTime(0.35, ctx.currentTime);
    feedback.gain.setValueAtTime(0.4, ctx.currentTime);

    // Connect echo delay line
    osc.connect(gain);
    gain.connect(masterGain);

    // Feedback loop
    gain.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(masterGain);

    osc.start();
    osc.stop(ctx.currentTime + 1.5);
  }

  // Play a synthetic glitch/radio sound
  function playGlitch() {
    if (!initialized || isMuted) return;
    ensureContextRunning();

    const duration = 0.25;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, ctx.currentTime);

    // Random frequency modulations for static effect
    for (let i = 0; i < 6; i++) {
      osc.frequency.setValueAtTime(Math.random() * 600 + 50, ctx.currentTime + (i * 0.04));
    }

    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.setValueAtTime(0.02, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  // Play alarm siren
  function playAlarm() {
    if (!initialized || isMuted) return;
    ensureContextRunning();

    const duration = 1.0;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(350, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(450, ctx.currentTime + 0.25);
    osc.frequency.linearRampToValueAtTime(350, ctx.currentTime + 0.5);
    osc.frequency.linearRampToValueAtTime(450, ctx.currentTime + 0.75);
    osc.frequency.linearRampToValueAtTime(350, ctx.currentTime + 1.0);

    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.85);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  // Shift ambient parameters based on horror levels (0 to 4)
  function setHorrorTheme(level) {
    if (!initialized || !ambientOsc) return;

    if (level === 0) {
      ambientOsc.frequency.setValueAtTime(45, ctx.currentTime); // Deep hum
      ambientFilter.frequency.setValueAtTime(100, ctx.currentTime);
    } else if (level === 1) {
      ambientOsc.frequency.setValueAtTime(42, ctx.currentTime);
      ambientFilter.frequency.setValueAtTime(80, ctx.currentTime);
    } else if (level === 2) {
      ambientOsc.frequency.setValueAtTime(38, ctx.currentTime); // Lower & heavier
      ambientFilter.frequency.setValueAtTime(70, ctx.currentTime);
    } else if (level === 3) {
      ambientOsc.frequency.setValueAtTime(35, ctx.currentTime);
      ambientFilter.frequency.setValueAtTime(60, ctx.currentTime);
    } else if (level === 4) {
      // Extremely tense horror state (30Hz drone + high resonant pitch)
      ambientOsc.frequency.setValueAtTime(30, ctx.currentTime);
      ambientFilter.frequency.setValueAtTime(50, ctx.currentTime);

      // Play an eerie high ambient sweep
      playClick(1100, 2.0, 'sawtooth');
    }
  }

  function ensureContextRunning() {
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (masterGain) {
      masterGain.gain.setValueAtTime(isMuted ? 0 : 0.3, ctx.currentTime);
    }
    return isMuted;
  }

  return {
    init,
    playClick,
    playPing,
    playGlitch,
    playAlarm,
    setHorrorTheme,
    toggleMute,
    isMuted: () => isMuted
  };
})();

window.SoundSystem = SoundSystem;
