/**
 * Web Speech API TTS wrapper (0.75x Slow / 1.0x Normal) +
 * Lightweight Web Audio API sound effects (zero external MP3 dependencies).
 */

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakEnglish(
  text: string,
  rate: 0.75 | 1.0 = 1.0,
  onStart?: () => void,
  onEnd?: () => void,
): boolean {
  if (!isSpeechSupported() || !text.trim()) {
    onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang === 'en-US' && /Google|Samantha|Natural|Aria|Jenny/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith('en-US')) ||
      voices.find((v) => v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0,
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  } catch {
    // Gracefully ignore if browser audio is blocked
  }
}

export function playSuccessChime(muted = false): void {
  if (muted) return;
  playTone(523.25, 130, 'triangle', 0.09, 0);
  playTone(659.25, 140, 'triangle', 0.09, 0.09);
  playTone(783.99, 220, 'triangle', 0.1, 0.18);
}

export function playCelebrationFanfare(muted = false): void {
  if (muted) return;
  playTone(523.25, 110, 'triangle', 0.09, 0);
  playTone(659.25, 110, 'triangle', 0.09, 0.09);
  playTone(783.99, 120, 'triangle', 0.09, 0.18);
  playTone(1046.5, 320, 'triangle', 0.11, 0.28);
}

export function playSoftFlip(muted = false): void {
  if (muted) return;
  playTone(420, 65, 'sine', 0.05, 0);
}

export function playGentleNudge(muted = false): void {
  if (muted) return;
  playTone(280, 140, 'sine', 0.06, 0);
  playTone(240, 160, 'sine', 0.05, 0.1);
}

export function playCountdownTick(urgent = false, muted = false): void {
  if (muted) return;
  playTone(urgent ? 880 : 600, 70, 'sine', urgent ? 0.08 : 0.04, 0);
}
