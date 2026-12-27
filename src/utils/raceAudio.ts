/**
 * Centralized F1 Wind Tunnel & Cockpit Sound Engine (`KR17`).
 * Always active automatically (no entrance/hero audio, no mute switch or reduced-motion block):
 * - Wind Tunnel: `/audio/wind-tunnel.mp3` via seamless looping HTMLAudioElement + smooth volume/rate dynamics
 * - Silverstone Race Game: `/audio/start.mp3`, `/audio/engine.mp3`, gear shifts, DRS boost, and checkered flag fanfare
 * - Team Radio (`#team-radio`): `/audio/lose-my-mind.mp3` starting from 0:23 with smooth volume ramp & loop
 */

const TEAM_RADIO_START_SEC = 23;
const TEAM_RADIO_VOLUME = 0.55;

class RaceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private startRawBytes: ArrayBuffer | null = null;
  private engineRawBytes: ArrayBuffer | null = null;
  private startBuffer: AudioBuffer | null = null;
  private engineBuffer: AudioBuffer | null = null;
  private decodePromise: Promise<void> | null = null;

  /* Wind Tunnel HTMLAudioElement (seamless loop + smooth ramp) */
  private windEl: HTMLAudioElement | null = null;
  private windTargetVol = 0;
  private windRampRaf = 0;
  private windDesired = {
    active: false,
    windSpeed: 96.4,
    wingAngle: 10,
    drsOpen: true,
  };

  /* Team Radio Music HTMLAudioElement (`/audio/lose-my-mind.mp3` from 0:23) */
  private teamRadioEl: HTMLAudioElement | null = null;
  private teamRadioTargetVol = 0;
  private teamRadioRampRaf = 0;
  private teamRadioDesiredActive = false;
  private teamRadioListeners = new Set<(playing: boolean) => void>();

  /* Continuous Silverstone Engine Stem Loop Nodes */
  private engineSource: AudioBufferSourceNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineSubGain: GainNode | null = null;
  private engineRunning = false;

  private unlocked = false;
  private gestureListenersBound = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem('kr17_sfx_muted');
      } catch {
        // Ignore storage access errors
      }

      const wind = new Audio('/audio/wind-tunnel.mp3');
      wind.preload = 'auto';
      wind.loop = true;
      wind.volume = 0;
      this.windEl = wind;

      const radio = new Audio('/audio/lose-my-mind.mp3');
      radio.preload = 'auto';
      radio.volume = 0;
      radio.addEventListener('loadedmetadata', () => {
        if (radio.duration > TEAM_RADIO_START_SEC && radio.currentTime < TEAM_RADIO_START_SEC) {
          radio.currentTime = TEAM_RADIO_START_SEC;
        }
      });
      radio.addEventListener('play', () => this.notifyTeamRadio(true));
      radio.addEventListener('pause', () => this.notifyTeamRadio(false));
      radio.addEventListener('ended', () => {
        if (this.teamRadioDesiredActive) {
          radio.currentTime =
            radio.duration > TEAM_RADIO_START_SEC ? TEAM_RADIO_START_SEC : 0;
          radio.play().catch(() => this.notifyTeamRadio(false));
        } else {
          this.notifyTeamRadio(false);
        }
      });
      radio.addEventListener('error', () => this.notifyTeamRadio(false));
      this.teamRadioEl = radio;

      /* Eagerly prefetch race-game audio bytes on boot so engine + launch never wait on network later */
      this.prefetchRaceStems();
      this.bindGlobalUnlockAndVisibility();
    }
  }

  private prefetchRaceStems() {
    fetch('/audio/start.mp3')
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((buf) => {
        this.startRawBytes = buf;
        if (this.ctx && buf && !this.startBuffer) {
          this.ctx
            .decodeAudioData(buf.slice(0))
            .then((decoded) => {
              this.startBuffer = decoded;
            })
            .catch(() => {});
        }
      })
      .catch(() => {});

    fetch('/audio/engine.mp3')
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((buf) => {
        this.engineRawBytes = buf;
        if (this.ctx && buf && !this.engineBuffer) {
          this.ctx
            .decodeAudioData(buf.slice(0))
            .then((decoded) => {
              this.engineBuffer = decoded;
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
  }

  private bindGlobalUnlockAndVisibility() {
    if (this.gestureListenersBound || typeof window === 'undefined') return;
    this.gestureListenersBound = true;

    const handleGestureUnlock = () => {
      if (this.windDesired.active && this.windEl && this.windEl.paused) {
        this.windEl.muted = false;
        this.windEl.play().catch(() => {});
      }
      if (this.teamRadioDesiredActive && this.teamRadioEl && this.teamRadioEl.paused) {
        this.ensureTeamRadioOffset(this.teamRadioEl);
        this.teamRadioEl.muted = false;
        this.teamRadioEl.play().catch(() => {});
      }
      this.unlock();
    };

    window.addEventListener('pointerdown', handleGestureUnlock, { passive: true });
    window.addEventListener('pointerup', handleGestureUnlock, { passive: true });
    window.addEventListener('mousedown', handleGestureUnlock, { passive: true });
    window.addEventListener('click', handleGestureUnlock, { passive: true });
    window.addEventListener('keydown', handleGestureUnlock, { passive: true });
    window.addEventListener('touchstart', handleGestureUnlock, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.setWindTunnelAudio(false, 96, 10, true);
        this.updateEngineTelemetry(false, 0, 4, false);
        if (this.teamRadioEl && !this.teamRadioEl.paused) {
          this.teamRadioEl.pause();
        }
        if (this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else {
        if (this.unlocked && this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        if (this.teamRadioDesiredActive && this.teamRadioEl && this.teamRadioEl.paused) {
          this.ensureTeamRadioOffset(this.teamRadioEl);
          this.teamRadioEl.play().catch(() => {});
        }
      }
    });
  }

  private canPlay(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(16, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(3.2, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this.createPinkNoiseBuffer(this.ctx, 2.5);
    }
    return this.ctx;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const out = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.095;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private decodeStems() {
    if (this.decodePromise || !this.ctx) return;
    const ctx = this.ctx;
    const decodeOrFetch = async (
      cached: ArrayBuffer | null,
      url: string
    ): Promise<AudioBuffer | null> => {
      try {
        const ab = cached ? cached.slice(0) : await (await fetch(url)).arrayBuffer();
        return await ctx.decodeAudioData(ab);
      } catch {
        return null;
      }
    };

    this.decodePromise = Promise.all([
      this.startBuffer ? Promise.resolve(this.startBuffer) : decodeOrFetch(this.startRawBytes, '/audio/start.mp3'),
      this.engineBuffer ? Promise.resolve(this.engineBuffer) : decodeOrFetch(this.engineRawBytes, '/audio/engine.mp3'),
    ]).then(([startBuf, engineBuf]) => {
      if (startBuf) this.startBuffer = startBuf;
      if (engineBuf) this.engineBuffer = engineBuf;
    });
  }

  async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.decodeStems();

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    const nowRunning = ctx.state === 'running';
    if (nowRunning) {
      this.unlocked = true;
    }
    return nowRunning;
  }

  /* ────────────────────────────────────────────────────────── */
  /* 1. RACE GAME ENGINE STOP & DRS SOUND HELPERS               */
  /* ────────────────────────────────────────────────────────── */

  playTelemetryClick() {
    if (!this.canPlay()) return;
    const ctx = this.ctx!;
    const out = this.compressor!;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.028);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.038);
  }

  playDrsToggle(open: boolean) {
    if (!this.canPlay()) return;
    const ctx = this.ctx!;
    const out = this.compressor!;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(open ? 520 : 760, now);
    osc.frequency.exponentialRampToValueAtTime(open ? 1040 : 420, now + 0.09);
    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.18, now + 0.008);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    osc.connect(oscGain);
    oscGain.connect(out);
    osc.start(now);
    osc.stop(now + 0.12);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.4, now);
      filter.frequency.setValueAtTime(open ? 900 : 1900, now);
      filter.frequency.exponentialRampToValueAtTime(open ? 2800 : 750, now + 0.14);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0008, now);
      nGain.gain.linearRampToValueAtTime(0.19, now + 0.02);
      nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      noise.stop(now + 0.18);
    }
  }

  /* ────────────────────────────────────────────────────────── */
  /* 2. CFD WIND TUNNEL LOOPING HTML5 AUDIO STEM                */
  /* ────────────────────────────────────────────────────────── */

  private driveWindRamp() {
    if (this.windRampRaf) return;
    const step = () => {
      const el = this.windEl;
      if (!el) {
        this.windRampRaf = 0;
        return;
      }
      const diff = this.windTargetVol - el.volume;
      if (Math.abs(diff) <= 0.025) {
        el.volume = Math.max(0, Math.min(1, this.windTargetVol));
        if (this.windTargetVol === 0 && !el.paused) {
          el.pause();
        }
        this.windRampRaf = 0;
        return;
      }
      el.volume = Math.max(0, Math.min(1, el.volume + diff * 0.22));
      this.windRampRaf = window.requestAnimationFrame(step);
    };
    this.windRampRaf = window.requestAnimationFrame(step);
  }

  setWindTunnelAudio(
    active: boolean,
    windSpeed: number,
    wingAngle: number,
    drsOpen: boolean
  ) {
    this.windDesired = { active, windSpeed, wingAngle, drsOpen };
    const el = this.windEl;
    if (!el) return;

    if (!active) {
      this.windTargetVol = 0;
      this.driveWindRamp();
      return;
    }

    const normWind = Math.max(0.2, Math.min(1, windSpeed / 100));
    const normWing = Math.max(0, Math.min(1, (wingAngle - 4) / 28));
    el.muted = false;
    el.playbackRate = Math.max(
      0.75,
      Math.min(1.25, 0.85 + normWind * 0.28 + (drsOpen ? 0.07 : -0.04))
    );
    this.windTargetVol = Math.min(1.0, 0.45 + normWind * 0.46 + normWing * 0.09);

    if (el.paused) {
      el.volume = Math.max(0.15, this.windTargetVol * 0.4);
      el.play().catch(() => {});
    }
    this.driveWindRamp();
  }

  /* ────────────────────────────────────────────────────────── */
  /* 2b. TEAM RADIO MUSIC (`/audio/lose-my-mind.mp3` @ 0:23)    */
  /* ────────────────────────────────────────────────────────── */

  private notifyTeamRadio(playing: boolean) {
    this.teamRadioListeners.forEach((cb) => cb(playing));
  }

  private ensureTeamRadioOffset(el: HTMLAudioElement) {
    if (el.readyState >= 1) {
      const startAt = el.duration > TEAM_RADIO_START_SEC ? TEAM_RADIO_START_SEC : 0;
      if (el.currentTime < startAt || el.ended) {
        el.currentTime = startAt;
      }
    }
  }

  private driveTeamRadioRamp() {
    if (this.teamRadioRampRaf) return;
    const step = () => {
      const el = this.teamRadioEl;
      if (!el) {
        this.teamRadioRampRaf = 0;
        return;
      }
      const diff = this.teamRadioTargetVol - el.volume;
      if (Math.abs(diff) <= 0.025) {
        el.volume = Math.max(0, Math.min(1, this.teamRadioTargetVol));
        if (this.teamRadioTargetVol === 0 && !el.paused) {
          el.pause();
        }
        this.teamRadioRampRaf = 0;
        return;
      }
      el.volume = Math.max(0, Math.min(1, el.volume + diff * 0.2));
      this.teamRadioRampRaf = window.requestAnimationFrame(step);
    };
    this.teamRadioRampRaf = window.requestAnimationFrame(step);
  }

  subscribeTeamRadio(cb: (playing: boolean) => void): () => void {
    this.teamRadioListeners.add(cb);
    cb(!!this.teamRadioEl && !this.teamRadioEl.paused);
    return () => {
      this.teamRadioListeners.delete(cb);
    };
  }

  setTeamRadioAudio(active: boolean) {
    this.teamRadioDesiredActive = active;
    const el = this.teamRadioEl;
    if (!el) return;

    if (!active) {
      this.teamRadioTargetVol = 0;
      this.driveTeamRadioRamp();
      return;
    }

    this.ensureTeamRadioOffset(el);
    el.muted = false;
    this.teamRadioTargetVol = TEAM_RADIO_VOLUME;

    if (el.paused) {
      el.volume = Math.max(0.12, TEAM_RADIO_VOLUME * 0.35);
      el.play().catch(() => {
        this.notifyTeamRadio(false);
      });
    }
    this.driveTeamRadioRamp();
  }

  /* ────────────────────────────────────────────────────────── */
  /* 3. SILVERSTONE F1 ENGINE LOOP, GEAR SHIFTS & LAP FANFARE   */
  /* ────────────────────────────────────────────────────────── */

  async playEngineIgnition() {
    const ok = await this.unlock();
    if (!ok) return;
    if (!this.startBuffer && this.decodePromise) {
      await this.decodePromise;
    }
    if (!this.canPlay() || !this.ctx || !this.compressor) return;

    const now = this.ctx.currentTime;
    if (this.startBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.startBuffer;
      const offset = Math.min(0.42, Math.max(0, this.startBuffer.duration - 1.3));
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.84, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
      src.connect(g);
      g.connect(this.compressor);
      src.start(now, offset, 1.3);
    }
  }

  playGearShift(dir: 'up' | 'down', gear: number) {
    if (!this.canPlay()) return;
    const ctx = this.ctx!;
    const out = this.compressor!;
    const now = ctx.currentTime;

    const barkOsc = ctx.createOscillator();
    const barkFilter = ctx.createBiquadFilter();
    const barkGain = ctx.createGain();

    barkOsc.type = 'sawtooth';
    const startF = dir === 'up' ? 140 + gear * 22 : 240 + gear * 16;
    const endF = dir === 'up' ? 92 + gear * 14 : 310 + gear * 18;
    barkOsc.frequency.setValueAtTime(startF, now);
    barkOsc.frequency.exponentialRampToValueAtTime(endF, now + 0.095);

    barkFilter.type = 'lowpass';
    barkFilter.frequency.setValueAtTime(1100, now);
    barkFilter.frequency.exponentialRampToValueAtTime(340, now + 0.11);

    barkGain.gain.setValueAtTime(0.001, now);
    barkGain.gain.linearRampToValueAtTime(0.24, now + 0.01);
    barkGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);

    barkOsc.connect(barkFilter);
    barkFilter.connect(barkGain);
    barkGain.connect(out);
    barkOsc.start(now);
    barkOsc.stop(now + 0.13);

    if (this.noiseBuffer) {
      const puff = ctx.createBufferSource();
      puff.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(dir === 'up' ? 1500 : 950, now);
      const pGain = ctx.createGain();
      pGain.gain.setValueAtTime(0.0008, now);
      pGain.gain.linearRampToValueAtTime(0.18, now + 0.008);
      pGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
      puff.connect(bp);
      bp.connect(pGain);
      pGain.connect(out);
      puff.start(now);
      puff.stop(now + 0.09);
    }
  }

  updateEngineTelemetry(running: boolean, kmh: number, gear: number, drsOpen: boolean) {
    if (!running || !this.canPlay()) {
      if (this.engineRunning && this.ctx && this.engineGain && this.engineSubGain) {
        const now = this.ctx.currentTime;
        this.engineGain.gain.cancelScheduledValues(now);
        this.engineSubGain.gain.cancelScheduledValues(now);
        this.engineGain.gain.setTargetAtTime(0.0001, now, 0.09);
        this.engineSubGain.gain.setTargetAtTime(0.0001, now, 0.09);
        const oldSrc = this.engineSource;
        const oldOsc = this.engineSubOsc;
        this.engineSource = null;
        this.engineSubOsc = null;
        this.engineRunning = false;
        window.setTimeout(() => {
          try {
            oldSrc?.stop();
            oldOsc?.stop();
          } catch {
            // Already stopped
          }
        }, 360);
      } else {
        this.engineRunning = false;
      }
      return;
    }

    const ctx = this.ctx!;
    const out = this.compressor!;
    const now = ctx.currentTime;

    if (!this.engineRunning) {
      if (!this.engineBuffer) {
        this.decodeStems();
      }
      if (this.engineBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.engineBuffer;
        src.loop = true;
        src.loopStart = 0.25;
        src.loopEnd = Math.max(1.2, this.engineBuffer.duration - 0.25);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        src.start(now, 0.25);

        const subOsc = ctx.createOscillator();
        subOsc.type = 'sawtooth';
        const subFilter = ctx.createBiquadFilter();
        subFilter.type = 'lowpass';
        subFilter.frequency.setValueAtTime(240, now);
        const subGain = ctx.createGain();
        subGain.gain.setValueAtTime(0.0001, now);
        subOsc.connect(subFilter);
        subFilter.connect(subGain);
        subGain.connect(out);
        subOsc.start(now);

        this.engineSource = src;
        this.engineFilter = filter;
        this.engineGain = gain;
        this.engineSubOsc = subOsc;
        this.engineSubGain = subGain;
        this.engineRunning = true;
      }
    }

    if (this.engineSource && this.engineFilter && this.engineGain && this.engineSubOsc && this.engineSubGain) {
      const speedNorm = Math.max(0, Math.min(1, Math.abs(kmh) / 360));
      const gearNorm = Math.max(0, Math.min(1, (gear - 1) / 9));

      const playbackRate = 0.72 + speedNorm * 0.78 + gearNorm * 0.14 + (drsOpen ? 0.08 : 0);
      const filterCutoff = 1100 + speedNorm * 3800 + (drsOpen ? 750 : 0);
      const stemVol = 0.44 + speedNorm * 0.44 + (drsOpen ? 0.08 : 0);

      this.engineSource.playbackRate.setTargetAtTime(playbackRate, now, 0.08);
      this.engineFilter.frequency.setTargetAtTime(filterCutoff, now, 0.08);
      this.engineGain.gain.setTargetAtTime(stemVol, now, 0.08);

      this.engineSubOsc.frequency.setTargetAtTime(62 + speedNorm * 88 + gearNorm * 18, now, 0.08);
      this.engineSubGain.gain.setTargetAtTime(0.06 + speedNorm * 0.1, now, 0.08);
    }
  }

  playLapCelebration() {
    if (!this.canPlay()) return;
    const ctx = this.ctx!;
    const out = this.compressor!;
    const now = ctx.currentTime;

    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 3 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0008, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.65);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.7);
    });

    if (this.noiseBuffer) {
      [0.14, 0.34, 0.56].forEach((delaySec) => {
        const t = now + delaySec;
        const burst = ctx.createBufferSource();
        burst.buffer = this.noiseBuffer!;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1400 + Math.random() * 1400, t);
        bp.Q.setValueAtTime(1.8, t);
        const bGain = ctx.createGain();
        bGain.gain.setValueAtTime(0.0008, t);
        bGain.gain.linearRampToValueAtTime(0.16, t + 0.012);
        bGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
        burst.connect(bp);
        bp.connect(bGain);
        bGain.connect(out);
        burst.start(t);
        burst.stop(t + 0.26);
      });
    }
  }
}

export const raceAudio = new RaceAudioEngine();
