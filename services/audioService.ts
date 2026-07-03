// services/audioService.ts

const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
let audioCtx: AudioContext | null = null;

const getContext = (): AudioContext | null => {
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
};

const resumeContext = () => {
  const ctx = getContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(console.error);
  }
  return ctx;
}

export const playRollSound = () => {
  const ctx = resumeContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  // Create a series of noise bursts to simulate dice rattling/hitting
  for (let i = 0; i < 6; i++) {
    const time = t + Math.random() * 0.25;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    // Randomize frequency for "clatter" texture
    osc.frequency.setValueAtTime(Math.random() * 500 + 100, time);
    osc.type = Math.random() > 0.5 ? 'square' : 'sawtooth';
    
    // Short percussive envelope
    gain.gain.setValueAtTime(0.05, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(time);
    osc.stop(time + 0.05);
  }
};

export const playLockSound = (isLocked: boolean) => {
  const ctx = resumeContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  // Pitch: Higher for locking (confirmation), Lower for unlocking (release)
  const pitch = isLocked ? 880 : 600;

  osc.frequency.setValueAtTime(pitch, t);
  osc.type = 'sine';
  
  gain.gain.setValueAtTime(0.1, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  osc.start(t);
  osc.stop(t + 0.05);
};

export const playScoreSound = () => {
  const ctx = resumeContext();
  if (!ctx) return;

  const t = ctx.currentTime;
  // Major Triad Arpeggio (C5, E5, G5)
  const notes = [523.25, 659.25, 783.99]; 
  
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.frequency.setValueAtTime(freq, t + i * 0.06);
    osc.type = 'triangle';
    
    gain.gain.setValueAtTime(0.08, t + i * 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.5);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(t + i * 0.06);
    osc.stop(t + i * 0.06 + 0.5);
  });
};