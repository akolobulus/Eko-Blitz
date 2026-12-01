export class AudioEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.engineOsc = null;
        this.engineGain = null;
        this.noiseBuffer = null;
        this.sirenTimer = 0;
        this.sirenHigh = false;
        this.manualSiren = false;
        this.phoneTimer = 0;
        this.beatTimer = 0;
        this.beatStep = 0;
        this.demoVibesActive = false;
        this._vibesTimer = null;
        this._vibesStep = 0;
        this.voiceDuckUntil = 0;
    }

    unlock() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            this.ctx = new AudioCtx();
            this._createNoiseBuffer();
            this._setupEngine();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    }

    _createNoiseBuffer() {
        const len = this.ctx.sampleRate;
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }

    _setupEngine() {
        this.engineOsc = this.ctx.createOscillator();
        this.engineGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 185;
        this.engineOsc.type = 'sawtooth';
        this.engineOsc.frequency.value = 42;
        this.engineGain.gain.value = 0;
        this.engineOsc.connect(filter);
        filter.connect(this.engineGain);
        this.engineGain.connect(this.ctx.destination);
        this.engineOsc.start();
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.muted) {
            if (this.engineGain && this.ctx) {
                this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
            }
            this.stopSpeech();
        }
        return this.muted;
    }

    speak(text) {
        if (this.muted || !text) return;
        const clean = String(text).trim();
        if (!clean) return;
        this.voiceDuckUntil = performance.now() + Math.min(9500, Math.max(3500, clean.length * 65));
        try {
            if (window.AndroidVoice && typeof window.AndroidVoice.speak === 'function') {
                window.AndroidVoice.speak(clean);
                return;
            }
        } catch (_) {}
        try {
            if ('speechSynthesis' in window && window.SpeechSynthesisUtterance) {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(clean);
                const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
                const pick =
                    voices.find(v => /en-(NG|ZA|KE|GH)/i.test(v.lang) && /male/i.test(v.name)) ||
                    voices.find(v => /en-(NG|ZA|KE|GH)/i.test(v.lang)) ||
                    voices.find(v => /^en/i.test(v.lang) && /male|daniel|david|george|arthur|oliver/i.test(v.name));
                if (pick) u.voice = pick;
                u.lang = (pick && pick.lang) || 'en-NG';
                u.rate = 0.98;
                u.pitch = 0.82;
                u.volume = 0.96;
                window.speechSynthesis.speak(u);
            }
        } catch (_) {}
    }

    stopSpeech() {
        this.voiceDuckUntil = 0;
        try {
            if (window.AndroidVoice && typeof window.AndroidVoice.stop === 'function') {
                window.AndroidVoice.stop();
            }
        } catch (_) {}
        try {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        } catch (_) {}
    }

    startDemoVibes() {
        this.unlock();
        if (this.demoVibesActive) return;
        this.demoVibesActive = true;
        this._vibesStep = 0;
        // 106 BPM Nigerian Afrobeats Vibes (16th note = ~141ms)
        this._vibesTimer = setInterval(() => this._stepDemoVibes(), 141);
    }

    stopDemoVibes() {
        this.demoVibesActive = false;
        if (this._vibesTimer) {
            clearInterval(this._vibesTimer);
            this._vibesTimer = null;
        }
    }

    _stepDemoVibes() {
        if (!this.demoVibesActive || !this.ctx || this.muted || this.ctx.state !== 'running') return;
        const step = this._vibesStep % 16;
        const bar = Math.floor(this._vibesStep / 16) % 4;
        const duck = performance.now() < this.voiceDuckUntil ? 0.45 : 1.0;
        const now = this.ctx.currentTime;

        // 4-Bar Nigerian Afrobeats progression: Am9 -> Fmaj7 -> C6 -> G6
        const bassRoots = [110.0, 87.31, 130.81, 98.0];
        const chordSets = [
            [220.0, 261.63, 329.63, 392.0],  // Am7
            [174.61, 220.0, 261.63, 329.63], // Fmaj7
            [196.0, 261.63, 329.63, 440.0],  // C6
            [196.0, 246.94, 293.66, 329.63]  // G6
        ];

        // 1. Warm Afrobeats Kick (steps 0, 6, 8, 14)
        if (step === 0 || step === 6 || step === 8 || step === 14) {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(112, now);
            osc.frequency.exponentialRampToValueAtTime(46, now + 0.11);
            g.gain.setValueAtTime(0.11 * duck, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.15);
        }

        // 2. Classic Lagos Syncopated Rimshot / Clave (3+3+2 Afrobeats bounce)
        if (step === 0 || step === 3 || step === 6 || step === 10 || step === 12) {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(step === 10 ? 940 : 780, now);
            osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
            g.gain.setValueAtTime((step === 3 || step === 12 ? 0.048 : 0.034) * duck, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.06);
        }

        // 3. Soft Shekere / Shaker Groove
        if (this.noiseBuffer && (step % 2 === 0 || step === 7 || step === 15)) {
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const hp = this.ctx.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.value = 5200;
            const g = this.ctx.createGain();
            const amp = (step % 4 === 2 ? 0.022 : 0.011) * duck;
            g.gain.setValueAtTime(amp, now);
            g.gain.exponentialRampToValueAtTime(0.0008, now + 0.05);
            src.connect(hp);
            hp.connect(g);
            g.connect(this.ctx.destination);
            src.start(now);
            src.stop(now + 0.055);
        }

        // 4. Bouncy Log-Drum / Talking-Drum Bassline
        if (step === 0 || step === 3 || step === 6 || step === 11 || step === 14) {
            const root = bassRoots[bar];
            const freq = step === 11 ? root * 1.122 : (step === 14 ? root * 1.5 : root);
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq * 1.15, now);
            osc.frequency.exponentialRampToValueAtTime(freq, now + 0.045);
            g.gain.setValueAtTime(0.068 * duck, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.22);
        }

        // 5. Mellow Afropop Chord Stabs & Plucked Melodic Vibes
        const chord = chordSets[bar];
        if (step === 0 || step === 6) {
            for (let i = 0; i < chord.length; i++) {
                const osc = this.ctx.createOscillator();
                const lp = this.ctx.createBiquadFilter();
                const g = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(chord[i], now);
                lp.type = 'lowpass';
                lp.frequency.value = 1100;
                g.gain.setValueAtTime(0.001, now);
                g.gain.linearRampToValueAtTime(0.018 * duck, now + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);
                osc.connect(lp);
                lp.connect(g);
                g.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.35);
            }
        } else if (step === 9 || step === 12 || step === 15) {
            const note = chord[(step + bar) % chord.length] * 2;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(note, now);
            g.gain.setValueAtTime(0.022 * duck, now);
            g.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.19);
        }

        this._vibesStep++;
    }

    updateContinuous(dt, speedRatio, isDriving, isHeli, wanted, hasRingingPhone) {
        if (!this.ctx || !this.engineGain || this.muted) {
            if (this.engineGain && this.ctx) this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
            return;
        }
        const now = this.ctx.currentTime;
        if (isDriving) {
            if (isHeli) {
                if (this.engineOsc.type !== 'triangle') this.engineOsc.type = 'triangle';
                const chop = 18 + Math.sin(performance.now() * 0.055) * 8 + Math.abs(speedRatio) * 14;
                this.engineOsc.frequency.setTargetAtTime(chop, now, 0.03);
                this.engineGain.gain.setTargetAtTime(0.08, now, 0.05);
            } else {
                if (this.engineOsc.type !== 'sawtooth') this.engineOsc.type = 'sawtooth';
                this.engineOsc.frequency.setTargetAtTime(42 + Math.abs(speedRatio) * 130, now, 0.05);
                this.engineGain.gain.setTargetAtTime(0.035 + Math.abs(speedRatio) * 0.065, now, 0.05);
            }
        } else {
            this.engineGain.gain.setTargetAtTime(0, now, 0.08);
        }

        if (wanted > 0 || this.manualSiren) {
            this.sirenTimer += dt;
            if (this.sirenTimer > 0.42) {
                this.sirenTimer = 0;
                this.sirenHigh = !this.sirenHigh;
                this._tone(this.sirenHigh ? 820 : 610, 0.38, 'triangle', 0.03);
            }
        }

        if (hasRingingPhone) {
            this.phoneTimer += dt;
            if (this.phoneTimer > 2.2) {
                this.phoneTimer = 0;
                this._tone(1050, 0.12, 'sine', 0.04);
                setTimeout(() => this._tone(1320, 0.14, 'sine', 0.04), 130);
            }
        }

        if (!this.demoVibesActive) {
            this.beatTimer += dt;
            if (this.beatTimer > 0.25) {
                this.beatTimer = 0;
                const bass = [55, 55, 65.41, 55, 73.42, 65.41, 49, 55];
                this._tone(bass[this.beatStep % bass.length], 0.16, 'sine', 0.02);
                this.beatStep++;
            }
        }
    }

    _tone(freq, dur, type = 'sine', vol = 0.1) {
        if (!this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.01);
    }

    playNoise(dur, freq, vol, filterType = 'lowpass') {
        if (!this.ctx || !this.noiseBuffer || this.muted) return;
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(freq, now);
        filter.frequency.exponentialRampToValueAtTime(45, now + dur);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + dur);
    }

    playWeapon(wepId) {
        if (!this.ctx || this.muted) return;
        if (wepId === 0) { this.playNoise(0.08, 600, 0.16); return; }
        if (wepId === 1) { this.playNoise(0.11, 1500, 0.18, 'bandpass'); this._tone(210, 0.08, 'triangle', 0.15); return; }
        if (wepId === 2) { this.playNoise(0.28, 920, 0.34); this._tone(125, 0.18, 'sawtooth', 0.22); return; }
        if (wepId === 3) { this.playNoise(0.07, 2100, 0.22, 'bandpass'); this._tone(310, 0.05, 'sawtooth', 0.13); return; }
        if (wepId === 4) { this.playNoise(0.14, 420, 0.14, 'lowpass'); return; }
        if (wepId === 5) { this._tone(1200, 0.14, 'sawtooth', 0.15); this._tone(480, 0.14, 'sine', 0.15); return; }
        if (wepId === 6 || wepId === 8 || wepId === 9) { this._tone(540, 0.08, 'sine', 0.14); return; }
        if (wepId === 7) { this.playNoise(0.42, 850, 0.28, 'bandpass'); this._tone(165, 0.35, 'sawtooth', 0.16); }
    }

    playExplosion() {
        if (!this.ctx || this.muted) return;
        this.playNoise(0.88, 520, 0.44, 'lowpass');
        this._tone(90, 0.65, 'sine', 0.36);
    }

    playCrash(intensity = 0.5) {
        this.playNoise(0.18, 580, Math.min(0.3, intensity * 0.26), 'lowpass');
    }

    playScreech() {
        if (Math.random() < 0.3) this.playNoise(0.1, 2400, 0.04, 'bandpass');
    }

    playPickup() {
        this._tone(587.33, 0.08, 'triangle', 0.13);
        setTimeout(() => this._tone(880, 0.14, 'triangle', 0.13), 65);
    }

    playHorn() {
        if (!this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        const freqs = [392, 493.88];
        for (let i = 0; i < freqs.length; i++) {
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freqs[i], now);
            filter.type = 'lowpass';
            filter.frequency.value = 1150;
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.085, now + 0.02);
            gain.gain.setValueAtTime(0.085, now + 0.18);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.26);
        }
    }

    playClick() {
        this._tone(680, 0.05, 'sine', 0.09);
    }
}
