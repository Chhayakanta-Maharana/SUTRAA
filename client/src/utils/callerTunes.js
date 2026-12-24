// SUTRAA Caller Tune & Ringtone Audio Engine
// Uses Web Audio API for offline, instant, zero-latency musical synthesizers

export const CALLER_TUNES = [
  {
    id: 'romantic_flute',
    name: 'Bollywood Romance (Flute)',
    genre: 'Melodic / Indian Flute',
    description: 'Soothing Indian acoustic flute melody with sweet vibrato',
    icon: '🪈'
  },
  {
    id: 'lofi_chill',
    name: 'Lo-Fi Dream Beats',
    genre: 'Chill / Ambient',
    description: 'Warm electric piano chord progression with relaxed vibes',
    icon: '🎧'
  },
  {
    id: 'acoustic_chime',
    name: 'SUTRAA Classic Chime',
    genre: 'Acoustic / Crystal Bell',
    description: 'Signature pentatonic crystal chimes and harmonic bells',
    icon: '🔔'
  },
  {
    id: 'synthwave_pop',
    name: 'Retro Synthwave Groove',
    genre: 'Electronic / Pop',
    description: 'Upbeat 80s synth chords and catchy arpeggiated bass',
    icon: '🎹'
  },
  {
    id: 'gentle_piano',
    name: 'Gentle Morning Piano',
    genre: 'Classical / Peaceful',
    description: 'Soft harmonic acoustic piano chords and tranquillity',
    icon: '🎼'
  }
];

class CallerTuneEngine {
  constructor() {
    this.ctx = null;
    this.timerId = null;
    this.isPlaying = false;
    this.currentTuneId = null;
    this.activeNodes = [];
  }

  initContext() {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // Play a note with envelope and optional vibrato
  playTone(freq, time, duration, type = 'sine', volume = 0.15, hasVibrato = false) {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);

      // Flute vibrato simulation
      if (hasVibrato) {
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.setValueAtTime(5.5, time); // 5.5 Hz vibrato
        lfoGain.gain.setValueAtTime(freq * 0.015, time); // 1.5% pitch variation
        lfo.connect(osc.frequency);
        lfo.start(time + 0.1);
        lfo.stop(time + duration);
        this.activeNodes.push(lfo, lfoGain);
      }

      // Smooth envelope (ADSR)
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.04);
      gain.gain.exponentialRampToValueAtTime(volume * 0.7, time + duration * 0.7);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(time);
      osc.stop(time + duration);

      this.activeNodes.push(osc, gain);
    } catch (e) {}
  }

  playPattern(tuneId) {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime + 0.05;

    if (tuneId === 'romantic_flute') {
      // Bollywood Flute notes: E4, G4, A4, B4, D5, B4, A4, G4, E4
      const notes = [
        { f: 329.63, d: 0.35, t: 0.0 },  // E4
        { f: 392.00, d: 0.35, t: 0.38 }, // G4
        { f: 440.00, d: 0.50, t: 0.76 }, // A4
        { f: 493.88, d: 0.60, t: 1.30 }, // B4
        { f: 587.33, d: 0.70, t: 1.95 }, // D5
        { f: 493.88, d: 0.40, t: 2.70 }, // B4
        { f: 440.00, d: 0.45, t: 3.15 }, // A4
        { f: 392.00, d: 0.60, t: 3.65 }  // G4
      ];
      notes.forEach(n => this.playTone(n.f, now + n.t, n.d, 'sine', 0.22, true));
      this.timerId = setTimeout(() => {
        if (this.isPlaying) this.playPattern(tuneId);
      }, 4500);

    } else if (tuneId === 'lofi_chill') {
      // Warm chords: Cmaj7 -> Am7
      const chords = [
        // Cmaj7 (C4, E4, G4, B4)
        { f: 261.63, t: 0.0, d: 1.6 },
        { f: 329.63, t: 0.05, d: 1.5 },
        { f: 392.00, t: 0.10, d: 1.4 },
        { f: 493.88, t: 0.15, d: 1.3 },
        // Am7 (A3, C4, E4, G4)
        { f: 220.00, t: 1.8, d: 1.6 },
        { f: 261.63, t: 1.85, d: 1.5 },
        { f: 329.63, t: 1.90, d: 1.4 },
        { f: 392.00, t: 1.95, d: 1.3 }
      ];
      chords.forEach(c => this.playTone(c.f, now + c.t, c.d, 'triangle', 0.14, false));
      this.timerId = setTimeout(() => {
        if (this.isPlaying) this.playPattern(tuneId);
      }, 3800);

    } else if (tuneId === 'synthwave_pop') {
      // 80s synth bass arpeggio: A3, C4, E4, A4, G4, E4, C4, D4
      const notes = [
        { f: 220.00, d: 0.22, t: 0.0 },
        { f: 261.63, d: 0.22, t: 0.25 },
        { f: 329.63, d: 0.22, t: 0.50 },
        { f: 440.00, d: 0.35, t: 0.75 },
        { f: 392.00, d: 0.22, t: 1.15 },
        { f: 329.63, d: 0.22, t: 1.40 },
        { f: 261.63, d: 0.22, t: 1.65 },
        { f: 293.66, d: 0.40, t: 1.90 }
      ];
      notes.forEach(n => this.playTone(n.f, now + n.t, n.d, 'sawtooth', 0.10, false));
      this.timerId = setTimeout(() => {
        if (this.isPlaying) this.playPattern(tuneId);
      }, 2600);

    } else if (tuneId === 'gentle_piano') {
      // Soft piano chords
      const chords = [
        { f: 261.63, t: 0.0, d: 1.8 },
        { f: 329.63, t: 0.0, d: 1.8 },
        { f: 392.00, t: 0.0, d: 1.8 },
        { f: 220.00, t: 1.9, d: 1.8 },
        { f: 261.63, t: 1.9, d: 1.8 },
        { f: 329.63, t: 1.9, d: 1.8 }
      ];
      chords.forEach(c => this.playTone(c.f, now + c.t, c.d, 'triangle', 0.18, false));
      this.timerId = setTimeout(() => {
        if (this.isPlaying) this.playPattern(tuneId);
      }, 3900);

    } else {
      // SUTRAA Classic Chime
      const bells = [
        { f: 523.25, t: 0.0, d: 0.8 },  // C5
        { f: 659.25, t: 0.2, d: 0.8 },  // E5
        { f: 783.99, t: 0.4, d: 0.9 },  // G5
        { f: 987.77, t: 0.6, d: 1.1 },  // B5
        { f: 1046.50, t: 1.1, d: 1.4 }  // C6
      ];
      bells.forEach(b => this.playTone(b.f, now + b.t, b.d, 'sine', 0.20, false));
      this.timerId = setTimeout(() => {
        if (this.isPlaying) this.playPattern(tuneId);
      }, 3400);
    }
  }

  start(tuneId = 'romantic_flute') {
    this.stop();
    this.initContext();
    this.isPlaying = true;
    this.currentTuneId = tuneId;
    this.playPattern(tuneId);
  }

  stop() {
    this.isPlaying = false;
    this.currentTuneId = null;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    // Stop any running nodes
    if (this.activeNodes.length > 0) {
      this.activeNodes.forEach(n => {
        try {
          if (n.stop) n.stop();
          if (n.disconnect) n.disconnect();
        } catch (e) {}
      });
      this.activeNodes = [];
    }
  }
}

export const callerTunePlayer = new CallerTuneEngine();

