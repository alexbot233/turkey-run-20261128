// Every sound is built from oscillators and a noise buffer at run time: no audio files, no
// network. createAudio() stays silent until unlock() is called from a real key or pointer gesture,
// which browsers require. Screenshot modes never unlock it. The noise buffer uses a fixed seed so
// even the sound layers contain no Math.random.
import { createRandom } from './random.js';

export function createAudio() {
  let context = null;
  let master = null;
  let noiseBuffer = null;
  let muted = false;

  function makeNoise() {
    const size = Math.floor(context.sampleRate * 0.5);
    noiseBuffer = context.createBuffer(1, size, context.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    const random = createRandom(0x5eed);
    for (let i = 0; i < size; i += 1) data[i] = random() * 2 - 1;
  }

  function unlock() {
    if (context !== null) {
      if (context.state === 'suspended') context.resume().catch(() => {});
      return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass === undefined) return;
    try {
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.3;
      master.connect(context.destination);
      makeNoise();
    } catch {
      context = null;
      master = null;
    }
  }

  /** One shaped oscillator note; slideTo bends its pitch for chirps, thuds and trombones. */
  function tone(freq, duration, type, volume, slideTo = freq, delay = 0) {
    if (context === null) return;
    const at = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), at + duration);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.018, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain).connect(master);
    osc.start(at);
    osc.stop(at + duration + 0.02);
  }

  /** A short filtered hiss: footsteps, straw rustles, oven puffs and a net swish. */
  function noise(duration, volume, delay = 0, cutoff = 1600) {
    if (context === null || noiseBuffer === null) return;
    const at = context.currentTime + delay;
    const src = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    src.buffer = noiseBuffer;
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    src.connect(filter).connect(gain).connect(master);
    src.start(at);
    src.stop(at + duration + 0.02);
  }

  function play(name) {
    if (context === null || muted) return;
    switch (name) {
      case 'start':
        tone(392, 0.12, 'triangle', 0.18); tone(523, 0.12, 'triangle', 0.18, 523, 0.1);
        tone(659, 0.2, 'triangle', 0.2, 659, 0.2); break;
      case 'jump':
        tone(300, 0.17, 'square', 0.12, 720); noise(0.09, 0.05, 0, 2400); break;
      case 'land':
        tone(150, 0.13, 'sine', 0.16, 70); noise(0.08, 0.05, 0, 600); break;
      case 'step':
        noise(0.045, 0.035, 0, 420); break;
      case 'corn':
        tone(880, 0.09, 'triangle', 0.17, 1100); tone(1320, 0.12, 'triangle', 0.14, 1320, 0.07); break;
      case 'hide':
        noise(0.24, 0.12, 0, 550); tone(210, 0.18, 'sine', 0.09, 160); break;
      case 'spot':
        tone(740, 0.1, 'sawtooth', 0.12, 740); tone(560, 0.16, 'sawtooth', 0.13, 560, 0.11); break;
      case 'swish':
        noise(0.22, 0.13, 0, 1100); break;
      case 'hit':
        tone(250, 0.3, 'square', 0.18, 85); noise(0.18, 0.12, 0, 800); break;
      case 'stumble':
        tone(180, 0.14, 'sawtooth', 0.1, 110); noise(0.12, 0.08, 0, 500); break;
      case 'stage':
        tone(523, 0.12, 'triangle', 0.16); tone(659, 0.12, 'triangle', 0.16, 659, 0.1);
        tone(784, 0.3, 'triangle', 0.19, 784, 0.2); break;
      case 'escape':
        tone(523, 0.12, 'triangle', 0.18); tone(659, 0.12, 'triangle', 0.18, 659, 0.1);
        tone(784, 0.12, 'triangle', 0.18, 784, 0.2); tone(1047, 0.42, 'triangle', 0.22, 1047, 0.3);
        tone(1319, 0.5, 'sine', 0.13, 1319, 0.42); break;
      case 'caught':
        tone(330, 0.22, 'sawtooth', 0.15, 260); tone(260, 0.28, 'sawtooth', 0.15, 190, 0.18);
        tone(190, 0.55, 'sawtooth', 0.16, 95, 0.42); break;
      case 'click':
        tone(640, 0.05, 'square', 0.08, 840); break;
      default:
        break;
    }
  }

  return {
    unlock,
    play,
    isMuted() { return muted; },
    setMuted(value) {
      muted = Boolean(value);
      if (master !== null) master.gain.value = muted ? 0 : 0.3;
    },
  };
}
