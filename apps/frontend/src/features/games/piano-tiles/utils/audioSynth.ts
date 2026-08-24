// 音符频率映射 (Hz)
export const NOTE_FREQS: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5
};

export interface SongSheet {
  id: string;
  name: string;
  composer: string;
  notes: string[];
}

export const SONGS: SongSheet[] = [
  {
    id: "fur-elise",
    name: "致爱丽丝 (Für Elise)",
    composer: "Beethoven",
    notes: [
      "E5", "D5", "E5", "D5", "E5", "B4", "D5", "C5", "A4",
      "C4", "E4", "A4", "B4", "E4", "G4", "B4", "C5",
      "E4", "E5", "D5", "E5", "D5", "E5", "B4", "D5", "C5", "A4",
      "C4", "E4", "A4", "B4", "E4", "C5", "B4", "A4",
      "B4", "C5", "D5", "E5", "G4", "F5", "E5", "D5",
      "F4", "E5", "D5", "C5", "E4", "D5", "C5", "B4",
      "E5", "D5", "E5", "D5", "E5", "B4", "D5", "C5", "A4"
    ]
  },
  {
    id: "canon",
    name: "卡农 (Canon in D)",
    composer: "Pachelbel",
    notes: [
      "D5", "A4", "B4", "F4", "G4", "D4", "G4", "A4",
      "D5", "F5", "A5", "F5", "D5", "B4", "D5", "B4",
      "G4", "B4", "D5", "B4", "A4", "C5", "E5", "C5",
      "D5", "C5", "B4", "A4", "G4", "F4", "E4", "D4",
      "G4", "B4", "D5", "G5", "A4", "C5", "E5", "A5",
      "F5", "D5", "F5", "A5", "B4", "D5", "G5", "B5"
    ]
  },
  {
    id: "ode-to-joy",
    name: "欢乐颂 (Ode to Joy)",
    composer: "Beethoven",
    notes: [
      "E4", "E4", "F4", "G4", "G4", "F4", "E4", "D4",
      "C4", "C4", "D4", "E4", "E4", "D4", "D4",
      "E4", "E4", "F4", "G4", "G4", "F4", "E4", "D4",
      "C4", "C4", "D4", "E4", "D4", "C4", "C4",
      "D4", "D4", "E4", "C4", "D4", "E4", "F4", "E4", "C4",
      "D4", "E4", "F4", "E4", "D4", "C4", "D4", "G4"
    ]
  }
];

export class PianoAudioEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playNote(noteName: string) {
    const ctx = this.getContext();
    if (!ctx) return;

    const freq = NOTE_FREQS[noteName] || 440;

    try {
      const now = ctx.currentTime;
      // 基波 Oscillator
      const osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);

      // 二次谐波 Oscillator (模拟真实钢琴泛音)
      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      // ADSR 包络 Gain
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, now);
      // Attack
      gainNode.gain.linearRampToValueAtTime(0.35, now + 0.015);
      // Decay & Release
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.65);
      osc2.stop(now + 0.65);
    } catch {}
  }

  playError() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.3);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch {}
  }
}

export const pianoEngine = new PianoAudioEngine();
