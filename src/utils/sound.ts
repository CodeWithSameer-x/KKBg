// Synthesized Web Audio API royal soundscape: Raag-inspired midnight harp, wax seal break, key forge fanfare, and Happy Birthday music box

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  private birthdayTimer: number | null = null;
  private isPlayingBirthday = false;

  private ambientTimer: number | null = null;
  private isPlayingAmbient = false;
  private ambientStep = 0;

  private thrillerTimer: number | null = null;
  private isPlayingThriller = false;
  private thrillerStep = 0;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.stopBirthdayMelody();
      this.stopAmbientMusic();
      this.stopThrillerScore();
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  // Warm plucked harp/santoor-like timbre using harmonic pair
  private playPluck(freq: number, duration: number, volume = 0.05, delay = 0) {
    this.playTone(freq, duration, 'triangle', volume, delay);
    this.playTone(freq * 2, duration * 0.55, 'sine', volume * 0.36, delay);
  }

  private playFilteredNoise(
    duration: number,
    startFreq: number,
    endFreq: number,
    volume = 0.06,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.04);
  }

  playClick() {
    this.playTone(540, 0.065, 'triangle', 0.045);
  }

  playWaypointChime() {
    this.playPluck(659.25, 0.32, 0.045);
    this.playPluck(987.77, 0.4, 0.032, 0.055);
  }

  playLockTumbler() {
    this.playTone(290, 0.055, 'square', 0.03);
    this.playTone(620, 0.05, 'triangle', 0.04, 0.03);
  }

  // Crisp wax seal crack + warm royal harp bloom
  playSealBreak() {
    this.playFilteredNoise(0.16, 1600, 480, 0.075, 0);
    const notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    notes.forEach((n, i) => this.playPluck(n, 0.72, 0.055, 0.06 + i * 0.075));
  }

  // Triumphant golden key shard forged fanfare
  playClueSolved() {
    const chord = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
    chord.forEach((n, i) => this.playPluck(n, 0.75, 0.058, i * 0.07));
    this.playTone(196.0, 1.35, 'sine', 0.045, 0.02);
  }

  playSparkle() {
    this.playPluck(880, 0.22, 0.048);
    this.playPluck(1318.5, 0.28, 0.04, 0.055);
  }

  playScrollLineChime() {
    this.playPluck(783.99, 0.3, 0.032);
    this.playTone(1174.66, 0.32, 'sine', 0.018, 0.05);
  }

  playCandleBlow() {
    this.playFilteredNoise(0.26, 950, 290, 0.065);
    this.playTone(660, 0.14, 'sine', 0.035);
    this.playTone(440, 0.2, 'triangle', 0.03, 0.06);
  }

  playWheelTick(pitchOffset = 0) {
    this.playTone(680 + pitchOffset, 0.038, 'triangle', 0.045);
  }

  playFireworkLaunch() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(1280, now + 0.36);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playFireworkBurst() {
    this.playFilteredNoise(0.35, 1450, 260, 0.08);
    this.playTone(140, 0.3, 'sine', 0.065);
    this.playPluck(987.77, 0.3, 0.03, 0.08);
    this.playPluck(1318.5, 0.36, 0.025, 0.15);
  }

  // Ceremony Stage 1: Vibrating heavy wooden & brass treasure chest rumble + latch rattle
  playChestVibrate() {
    const ctx = this.getContext();
    if (!ctx) return;

    const pulses = 12;
    for (let i = 0; i < pulses; i++) {
      const delay = i * 0.145;
      const intensity = 0.042 + (i / pulses) * 0.06;
      this.playTone(68 + (i % 3) * 8, 0.17, 'sawtooth', intensity * 0.52, delay);
      this.playTone(112 + (i % 2) * 14, 0.13, 'triangle', intensity * 0.44, delay + 0.03);
      if (i % 2 === 1) {
        this.playTone(1520 + i * 38, 0.045, 'square', 0.017, delay + 0.05);
      }
    }
  }

  // Ceremony Stage 2: Ornate golden key flies in, seats into keyhole, and turns bolt
  playKeyInsertAndTurn() {
    this.playPluck(1046.5, 0.35, 0.048, 0.04);
    this.playPluck(1318.5, 0.38, 0.042, 0.18);
    this.playPluck(1567.98, 0.42, 0.038, 0.32);

    this.playTone(420, 0.08, 'triangle', 0.06, 0.65);
    this.playTone(840, 0.07, 'square', 0.032, 0.68);

    this.playTone(255, 0.12, 'square', 0.048, 1.05);
    this.playTone(510, 0.11, 'triangle', 0.058, 1.16);
    this.playPluck(784, 0.45, 0.068, 1.24);
  }

  // Ceremony Stage 3: Grand chest lid swings open with golden harp cascade
  playVaultOpen() {
    this.playFilteredNoise(0.42, 420, 1700, 0.055, 0);
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    chord.forEach((n, i) => {
      this.playPluck(n, 1.25, 0.062, i * 0.06);
      this.playTone(n * 0.5, 1.2, 'sine', 0.028, i * 0.06);
    });
  }

  // Ceremony Stage 4: Rolled paper scroll rises and unfurls with parchment rustle
  playPaperUnfurl() {
    this.playFilteredNoise(0.68, 1250, 500, 0.068, 0);
    this.playFilteredNoise(0.45, 850, 1550, 0.04, 0.45);
    const gliss = [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5];
    gliss.forEach((n, i) => this.playPluck(n, 0.55, 0.042, 0.12 + i * 0.075));
  }

  // Ambient looping BG music intentionally disabled per user request (replaced by per-level mystery cues + Finale Birthday symphony)
  startAmbientMusic() {
    this.stopAmbientMusic();
  }

  stopAmbientMusic() {
    this.isPlayingAmbient = false;
    if (this.ambientTimer !== null) {
      window.clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  // Unique atmospheric mysterious one-shot sound design tailored to all 12 levels
  playLevelMysteryCue(levelId: number) {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    switch (levelId) {
      case 1: {
        // Level 01 (Wax Seal): Hollow castle gate wind + deep echoing bell
        this.playFilteredNoise(1.25, 320, 740, 0.055, 0);
        this.playTone(110, 1.4, 'sine', 0.06, 0.06);
        this.playPluck(329.63, 1.1, 0.042, 0.35);
        this.playPluck(311.13, 1.25, 0.036, 0.68);
        break;
      }
      case 2: {
        // Level 02 (Gold Foil): Metallic gold sand sweep + eerie high crystal harmonic
        this.playFilteredNoise(0.95, 2200, 620, 0.05, 0);
        this.playTone(1174.66, 0.9, 'sine', 0.028, 0.14);
        this.playTone(1244.51, 1.05, 'sine', 0.024, 0.42);
        this.playTone(146.83, 1.2, 'triangle', 0.04, 0.08);
        break;
      }
      case 3: {
        // Level 03 (Brass Cryptex): Mysterious clockwork tumbler ticks + hollow bronze toll
        [0, 0.17, 0.34, 0.52].forEach((d, idx) => {
          this.playTone(760 - idx * 65, 0.045, 'square', 0.025, d);
        });
        this.playTone(196.0, 1.35, 'triangle', 0.052, 0.58);
        this.playPluck(293.66, 1.1, 0.036, 0.64);
        break;
      }
      case 4: {
        // Level 04 (Crumbling Bridge of Traps): Stone chasm echo + suspense rumble
        this.playFilteredNoise(1.1, 240, 920, 0.055, 0);
        this.playTone(78, 1.3, 'sawtooth', 0.026, 0.04);
        this.playPluck(246.94, 0.9, 0.04, 0.25);
        this.playPluck(233.08, 1.1, 0.036, 0.55);
        break;
      }
      case 5: {
        // Level 05 (Starlight Constellation): Deep cosmic space pulse + glassy minor shimmer
        this.playTone(98.0, 1.6, 'sine', 0.06, 0);
        [587.33, 698.46, 880.0, 1046.5].forEach((f, i) => {
          this.playTone(f, 1.0, 'sine', 0.022, 0.14 + i * 0.18);
        });
        break;
      }
      case 6: {
        // Level 06 (Midnight Study): Creaking wood + lantern flame whoosh + distant bansuri note
        this.playFilteredNoise(0.75, 480, 1320, 0.05, 0);
        this.playTone(82.41, 1.2, 'sawtooth', 0.022, 0.05);
        this.playTone(523.25, 0.9, 'sine', 0.032, 0.35);
        this.playTone(493.88, 1.25, 'sine', 0.028, 0.72);
        break;
      }
      case 7: {
        // Level 07 (Celestial Astrolabe): Orbiting deep resonance + triple bronze ring chimes
        this.playTone(130.81, 1.5, 'triangle', 0.05, 0);
        this.playPluck(392.0, 1.0, 0.04, 0.15);
        this.playPluck(466.16, 1.1, 0.038, 0.42);
        this.playPluck(587.33, 1.25, 0.036, 0.7);
        break;
      }
      case 8: {
        // Level 08 (Sunbeam Mirror Chamber): Crystalline laser shimmer + prism resonance
        this.playFilteredNoise(0.8, 2800, 1100, 0.04, 0);
        [659.25, 830.61, 987.77, 1318.5].forEach((f, i) => {
          this.playTone(f, 0.85, 'sine', 0.026, 0.08 + i * 0.14);
        });
        break;
      }
      case 9: {
        // Level 09 (Echoing Lanterns): Haunting midnight sanctuary bells
        this.playFilteredNoise(0.85, 900, 340, 0.038, 0);
        [369.99, 440.0, 554.37, 440.0].forEach((n, i) => {
          this.playPluck(n, 1.15, 0.044, 0.1 + i * 0.24);
        });
        break;
      }
      case 10: {
        // Level 10 (Shadow Vault): Thriller sub-bass rumble + twin heartbeat + heavy iron bolt
        this.playHeartbeatPulse(0.88);
        this.playTone(65.41, 1.35, 'sawtooth', 0.028, 0.12);
        this.playFilteredNoise(0.45, 1400, 240, 0.06, 0.5);
        this.playTone(220, 0.2, 'square', 0.03, 0.56);
        break;
      }
      case 11: {
        // Level 11 (Five Sanctum Flames): Sacred suspense wind chime swell
        this.playFilteredNoise(1.1, 600, 2100, 0.045, 0);
        [293.66, 369.99, 440.0, 587.33, 739.99].forEach((n, i) => {
          this.playPluck(n, 1.2, 0.042, 0.12 + i * 0.15);
        });
        break;
      }
      case 12:
      default: {
        // Level 12 (Cursed Compass Labyrinth): Deep catacomb pulse + mysterious compass resonance
        this.playHeartbeatPulse(0.75);
        this.playFilteredNoise(1.0, 420, 1280, 0.048, 0.08);
        [220.0, 261.63, 329.63, 440.0].forEach((n, i) => {
          this.playPluck(n, 1.1, 0.04, 0.2 + i * 0.16);
        });
        break;
      }
    }
  }

  // Rising metallic key-insert + lock-turn SFX for each of the 9 unique keys brought to the 3D chest
  playKeySlotLock(keyIndex: number) {
    if (!this.enabled) return;
    const scale = [329.63, 369.99, 415.3, 440.0, 493.88, 554.37, 622.25, 659.25, 783.99];
    const base = scale[(Math.max(1, keyIndex) - 1) % scale.length];
    this.playTone(base * 0.5, 0.12, 'square', 0.038, 0);
    this.playPluck(base, 0.45, 0.065, 0.04);
    this.playPluck(base * 1.5, 0.55, 0.052, 0.11);
    this.playTone(base * 2, 0.4, 'sine', 0.028, 0.18);
  }

  // Celebratory sky firecracker launch whistle + crackling multi-pop explosion
  playFirecrackerSalvo() {
    if (!this.enabled) return;
    this.playFireworkLaunch();
    window.setTimeout(() => {
      if (!this.enabled) return;
      this.playFireworkBurst();
      // Crisp sky crackle sparkles
      [0.12, 0.21, 0.32, 0.44].forEach((d, i) => {
        this.playFilteredNoise(0.09, 2400 + i * 400, 700, 0.045, d);
        this.playPluck(1174 + i * 160, 0.22, 0.026, d);
      });
    }, 340);
  }

  // Lush Happy Birthday music box with shimmering glockenspiel bell + warm bass
  playBirthdayMelody(onEnd?: () => void, loop = false) {
    if (!this.enabled) return;
    this.stopAmbientMusic();
    this.stopBirthdayMelody();
    const ctx = this.getContext();
    if (!ctx) return;

    this.isPlayingBirthday = true;
    const melody: Array<[number, number, number | null]> = [
      [392.0, 280, 196.0], [392.0, 190, null], [440.0, 440, 261.63], [392.0, 440, null], [523.25, 440, 261.63], [493.88, 780, 196.0],
      [392.0, 280, 196.0], [392.0, 190, null], [440.0, 440, 196.0], [392.0, 440, null], [587.33, 440, 246.94], [523.25, 780, 261.63],
      [392.0, 280, 261.63], [392.0, 190, null], [783.99, 440, 261.63], [659.25, 440, 329.63], [523.25, 440, 174.61], [493.88, 440, 220.0], [440.0, 720, 174.61],
      [698.46, 280, 174.61], [698.46, 190, null], [659.25, 440, 261.63], [523.25, 440, 196.0], [587.33, 440, 196.0], [523.25, 1080, 261.63],
    ];

    let step = 0;
    const playNext = () => {
      if (!this.isPlayingBirthday || !this.enabled) {
        this.isPlayingBirthday = false;
        return;
      }
      if (step >= melody.length) {
        if (loop) {
          step = 0;
          this.birthdayTimer = window.setTimeout(playNext, 1150);
          return;
        }
        this.isPlayingBirthday = false;
        if (onEnd) onEnd();
        return;
      }

      const [freq, ms, bass] = melody[step];
      this.playPluck(freq, ms / 1000 + 0.34, 0.068);
      this.playTone(freq * 2, ms / 1000 + 0.14, 'sine', 0.02);
      if (bass !== null) {
        this.playTone(bass, ms / 1000 + 0.65, 'triangle', 0.034);
      }
      step += 1;
      this.birthdayTimer = window.setTimeout(playNext, ms);
    };

    playNext();
  }

  stopBirthdayMelody() {
    this.isPlayingBirthday = false;
    if (this.birthdayTimer !== null) {
      window.clearTimeout(this.birthdayTimer);
      this.birthdayTimer = null;
    }
  }

  isBirthdayPlaying(): boolean {
    return this.isPlayingBirthday;
  }

  // Deep visceral twin-thump cinematic heartbeat ("lub-dub")
  playHeartbeatPulse(intensity = 0.8) {
    const vol = Math.min(0.14, 0.085 * intensity);
    this.playTone(54, 0.16, 'sine', vol, 0);
    this.playTone(42, 0.14, 'triangle', vol * 0.65, 0.01);
    this.playTone(48, 0.22, 'sine', vol * 0.85, 0.22);
    this.playTone(38, 0.18, 'triangle', vol * 0.55, 0.23);
  }

  // Hollywood suspense-thriller trailer BWAAAM / sub-bass drop + metallic resonance
  playThrillerBoom() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Sub-bass downward drop
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.95);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.exponentialRampToValueAtTime(0.13, now + 0.035);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 1.2);

    // Dark brassy low fifth growl
    this.playTone(73.42, 0.9, 'sawtooth', 0.032, 0.02);
    this.playTone(110.0, 0.85, 'triangle', 0.028, 0.03);
    this.playFilteredNoise(0.32, 900, 180, 0.06, 0);
  }

  // Rising cinematic suspense tension swell before a dramatic cut or reveal
  playSuspenseRiser(durationSec = 1.6) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + durationSec);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + durationSec);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + durationSec * 0.88);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.05);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.08);

    this.playFilteredNoise(durationSec, 350, 2600, 0.045, 0);
  }

  // Crisp 35mm cinema countdown leader beep + projector shutter click
  playFilmProjectorTick() {
    this.playTone(1000, 0.085, 'sine', 0.052, 0);
    this.playFilteredNoise(0.045, 1900, 700, 0.045, 0);
  }

  // Brooding, atmospheric suspense-thriller underscore (ticking clock + dark cello pulse + eerie glass ping)
  startThrillerScore() {
    if (!this.enabled || this.isPlayingThriller) return;
    const ctx = this.getContext();
    if (!ctx) return;

    this.stopAmbientMusic();
    this.isPlayingThriller = true;

    const eerieNotes = [293.66, 311.13, 293.66, 261.63, 220.0, 233.08, 293.66, 349.23];

    const stepTick = () => {
      if (!this.isPlayingThriller || !this.enabled) {
        this.isPlayingThriller = false;
        return;
      }

      const step = this.thrillerStep;
      // Crisp cinematic suspense clock tick every beat
      this.playTone(step % 2 === 0 ? 1280 : 960, 0.024, 'triangle', 0.018);

      // Deep brooding bass heartbeat on every 4th beat
      if (step % 4 === 0) {
        this.playHeartbeatPulse(0.65);
      }

      // Mysterious minor-key glass harmonic every 6th beat
      if (step % 6 === 2) {
        const note = eerieNotes[Math.floor(step / 6) % eerieNotes.length];
        this.playTone(note * 2, 1.4, 'sine', 0.022);
      }

      this.thrillerStep += 1;
      this.thrillerTimer = window.setTimeout(stepTick, 420);
    };

    stepTick();
  }

  stopThrillerScore() {
    this.isPlayingThriller = false;
    if (this.thrillerTimer !== null) {
      window.clearTimeout(this.thrillerTimer);
      this.thrillerTimer = null;
    }
  }

  // Level 6: Heavy antique brass astrolabe gear rotation + celestial alignment chime
  playAstrolabeRotate() {
    this.playTone(240, 0.075, 'triangle', 0.045);
    this.playFilteredNoise(0.06, 1100, 480, 0.032, 0.01);
  }

  playAstrolabeAlign() {
    this.playPluck(587.33, 0.55, 0.055, 0);
    this.playPluck(880.0, 0.65, 0.048, 0.06);
    this.playTone(1174.66, 0.7, 'sine', 0.03, 0.12);
  }

  // Level 7: Four distinct royal Raag-Yaman resonant lantern bells
  playEchoLanternNote(index: number) {
    const scale = [369.99, 440.0, 554.37, 659.25]; // F#4, A4, C#5, E5
    const freq = scale[index % scale.length];
    this.playPluck(freq, 0.65, 0.068, 0);
    this.playTone(freq * 2, 0.35, 'sine', 0.024, 0.02);
  }

  // Level 8: Heavy suspense vault lockpick tumbler slam & miss thud
  playLockpickSuccess(stage: number) {
    const base = 330 + stage * 95;
    this.playTone(165, 0.12, 'square', 0.045, 0);
    this.playTone(base, 0.18, 'triangle', 0.06, 0.04);
    this.playPluck(base * 1.5, 0.48, 0.055, 0.07);
  }

  playLockpickMiss() {
    this.playTone(128, 0.18, 'sawtooth', 0.05, 0);
    this.playTone(96, 0.22, 'triangle', 0.055, 0.06);
  }

  // Royal Maharaja Brass Trumpet / Shehnai proclamation fanfare
  playRoyalFanfare() {
    if (!this.enabled) return;
    const notes: Array<[number, number, number]> = [
      [293.66, 0.22, 0],
      [440.0, 0.22, 0.16],
      [587.33, 0.28, 0.32],
      [739.99, 0.42, 0.5],
      [880.0, 0.85, 0.72],
    ];
    notes.forEach(([f, dur, delay]) => {
      this.playTone(f, dur, 'sawtooth', 0.028, delay);
      this.playTone(f, dur + 0.15, 'triangle', 0.045, delay);
      this.playPluck(f * 2, dur + 0.2, 0.024, delay + 0.02);
    });
  }

  // Gold Asharfi / Mohur coin clink
  playCoinCollect() {
    if (!this.enabled) return;
    this.playPluck(1318.5, 0.18, 0.048, 0);
    this.playPluck(1760.0, 0.32, 0.045, 0.07);
  }

  // Heavy royal wax seal press + golden sparkle
  playWaxStamp() {
    if (!this.enabled) return;
    this.playTone(115, 0.16, 'sine', 0.09, 0);
    this.playFilteredNoise(0.14, 900, 260, 0.06, 0.02);
    this.playRoyalFanfare();
  }

  // Smooth velvet card flip swoosh
  playCardFlip() {
    if (!this.enabled) return;
    this.playFilteredNoise(0.16, 1500, 620, 0.042, 0);
    this.playPluck(783.99, 0.22, 0.036, 0.04);
  }
}

export const soundEngine = new SoundEngine();
