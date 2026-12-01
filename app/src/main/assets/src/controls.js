export class InputManager {
    constructor(canvasEl, audioEngine, callbacks = {}) {
        this.canvasEl = canvasEl;
        this.audio = audioEngine;
        this.callbacks = callbacks;

        this.keys = {};
        this.isFiring = false;
        this.touchFiring = false;
        this.isDraggingMouse = false;
        this.lastMouse = { x: 0, y: 0 };

        this.camDeltaX = 0;
        this.camDeltaY = 0;

        // Touch virtual analog joystick state
        this.stickTouchId = null;
        this.stickOrigin = { x: 0, y: 0 };
        this.stickVec = { x: 0, y: 0 };
        this.stickMaxRadius = 46;

        // Touch camera drag & fire-aim drag
        this.camTouchId = null;
        this.lastCamTouch = { x: 0, y: 0 };
        this.fireTouchId = null;
        this.lastFireTouch = { x: 0, y: 0 };

        this.touchState = {
            jump: false,
            sprint: false,
            gas: false,
            brake: false,
            steerLeft: false,
            steerRight: false,
            ascend: false,
            descend: false
        };

        this.hasTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
        this.touchPref = 'auto';
        this.contextMode = 'foot'; // 'foot' | 'vehicle' | 'heli'
        this.lastManualAt = 0;
        this.autoPilot = null;

        this._cacheElements();
        this._bindEvents();
        this.refreshTouchVisibility();
    }

    markManualInput() {
        this.lastManualAt = performance.now();
    }

    hasRecentManualInput(windowMs = 2200) {
        return (performance.now() - this.lastManualAt) < windowMs;
    }

    setAutoPilot(pilot = null) {
        this.autoPilot = pilot;
    }

    _cacheElements() {
        this.touchLayer = document.getElementById('touch-layer');
        this.joystickZone = document.getElementById('joystick-zone');
        this.joystickBase = document.getElementById('joystick-base');
        this.joystickKnob = document.getElementById('joystick-knob');
        this.steerCluster = document.getElementById('touch-steer-cluster');

        this.footCluster = document.getElementById('touch-foot-cluster');
        this.vehCluster = document.getElementById('touch-veh-cluster');
        this.btnAscend = document.getElementById('btn-touch-ascend');
        this.btnDescend = document.getElementById('btn-touch-descend');
        this.btnDetonateFoot = document.getElementById('btn-touch-detonate-foot');
        this.btnDetonateVeh = document.getElementById('btn-touch-detonate-veh');
    }

    setContextMode(mode) {
        if (this.contextMode === mode) return;
        this.contextMode = mode;

        if (mode === 'foot') {
            this.joystickZone?.classList.remove('hidden');
            this.steerCluster?.classList.add('hidden');
            this.footCluster?.classList.remove('hidden');
            this.vehCluster?.classList.add('hidden');
        } else {
            this.joystickZone?.classList.add('hidden');
            this.steerCluster?.classList.remove('hidden');
            this.footCluster?.classList.add('hidden');
            this.vehCluster?.classList.remove('hidden');
            const isHeli = mode === 'heli';
            this.btnAscend?.classList.toggle('hidden', !isHeli);
            this.btnDescend?.classList.toggle('hidden', !isHeli);
        }

        this.stickTouchId = null;
        this.stickVec = { x: 0, y: 0 };
        if (this.joystickKnob) this.joystickKnob.style.transform = 'translate(0px, 0px)';
        Object.keys(this.touchState).forEach(k => { this.touchState[k] = false; });
        document.querySelectorAll('.pb2-arrow-btn.pressed, .pb2-fire-reticle.pressed').forEach(el => el.classList.remove('pressed'));
        this.touchFiring = false;
        this.isFiring = false;
    }

    setDetonateVisible(show) {
        this.btnDetonateFoot?.classList.toggle('hidden', !show);
        this.btnDetonateVeh?.classList.toggle('hidden', !show);
    }

    setTouchPref(pref) {
        this.touchPref = pref;
        this.refreshTouchVisibility();
    }

    refreshTouchVisibility() {
        const show = this.touchPref === 'on' || (this.touchPref === 'auto' && this.hasTouchDevice);
        document.body.classList.toggle('touch-enabled', show);
        if (this.touchLayer) {
            this.touchLayer.classList.toggle('hidden', !show);
        }
    }

    _bindEvents() {
        const unlockAudio = () => this.audio?.unlock();

        window.addEventListener('keydown', e => {
            if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
                if (e.code === 'Escape') this.callbacks.onPause?.();
                return;
            }
            unlockAudio();
            if (e.code !== 'Escape' && e.code !== 'KeyP') this.markManualInput();
            this.keys[e.code] = true;

            if (e.code === 'Escape' || e.code === 'KeyP') this.callbacks.onPause?.();
            if (e.code === 'KeyF' || e.code === 'KeyE') this.callbacks.onToggleVehicle?.();
            if (e.code === 'KeyB') this.callbacks.onToggleGarage?.();
            if (e.code === 'KeyR') this.callbacks.onDeployRC?.();
            if (e.code === 'KeyG') this.callbacks.onDetonate?.();
            if (e.code === 'KeyZ') this.callbacks.onToggleZoom?.();
            if (e.code === 'KeyH') this.callbacks.onToggleHud?.();
            if (e.code === 'KeyK') this.callbacks.onToggleSiren?.();
            if (e.code === 'KeyM') this.callbacks.onToggleMap?.();
            if (e.code === 'KeyN') this.callbacks.onToggleMute?.();

            if (e.code >= 'Digit1' && e.code <= 'Digit9') {
                const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
                this.callbacks.onSelectWeapon?.(idx);
            } else if (e.code === 'Digit0') {
                this.callbacks.onSelectWeapon?.(9);
            }

            if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
                this.isFiring = true;
            }
        });

        window.addEventListener('keyup', e => {
            this.keys[e.code] = false;
            if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
                this.isFiring = false;
            }
        });

        this.canvasEl.addEventListener('mousedown', e => {
            unlockAudio();
            this.markManualInput();
            if (e.button === 0) this.isFiring = true;
            if (e.button === 2) this.callbacks.onDetonate?.();
            this.isDraggingMouse = true;
            this.lastMouse.x = e.clientX;
            this.lastMouse.y = e.clientY;
        });

        window.addEventListener('mouseup', e => {
            if (e.button === 0) this.isFiring = false;
            this.isDraggingMouse = false;
        });

        window.addEventListener('mousemove', e => {
            if (!this.isDraggingMouse) return;
            this.markManualInput();
            this.camDeltaX += e.clientX - this.lastMouse.x;
            this.camDeltaY += e.clientY - this.lastMouse.y;
            this.lastMouse.x = e.clientX;
            this.lastMouse.y = e.clientY;
        });

        window.addEventListener('wheel', e => {
            this.callbacks.onWheelWeapon?.(e.deltaY > 0 ? 1 : -1);
        }, { passive: true });

        // Left Floating Virtual Analog Joystick
        if (this.joystickZone) {
            this.joystickZone.addEventListener('touchstart', e => {
                e.preventDefault();
                unlockAudio();
                this.markManualInput();
                if (this.stickTouchId !== null) return;
                const t = e.changedTouches[0];
                this.stickTouchId = t.identifier;
                const rect = this.joystickZone.getBoundingClientRect();
                const baseX = t.clientX - rect.left;
                const baseY = t.clientY - rect.top;
                this.stickOrigin = { x: t.clientX, y: t.clientY };

                if (this.joystickBase) {
                    const bw = this.joystickBase.offsetWidth;
                    const bh = this.joystickBase.offsetHeight;
                    const left = Math.max(0, Math.min(rect.width - bw, baseX - bw / 2));
                    const top = Math.max(0, Math.min(rect.height - bh, baseY - bh / 2));
                    this.joystickBase.style.left = `${left}px`;
                    this.joystickBase.style.top = `${top}px`;
                    this.joystickBase.style.bottom = 'auto';
                }
                this._updateStick(t.clientX, t.clientY);
            }, { passive: false });

            this.joystickZone.addEventListener('touchmove', e => {
                e.preventDefault();
                for (let i = 0; i < e.changedTouches.length; i++) {
                    const t = e.changedTouches[i];
                    if (t.identifier === this.stickTouchId) {
                        this._updateStick(t.clientX, t.clientY);
                    }
                }
            }, { passive: false });

            const endStick = e => {
                for (let i = 0; i < e.changedTouches.length; i++) {
                    if (e.changedTouches[i].identifier === this.stickTouchId) {
                        this.stickTouchId = null;
                        this.stickVec = { x: 0, y: 0 };
                        if (this.joystickKnob) {
                            this.joystickKnob.style.transform = 'translate(0px, 0px)';
                        }
                    }
                }
            };
            this.joystickZone.addEventListener('touchend', endStick, { passive: false });
            this.joystickZone.addEventListener('touchcancel', endStick, { passive: false });
        }

        // Right-side Canvas Touch Camera Drag
        this.canvasEl.addEventListener('touchstart', e => {
            unlockAudio();
            this.markManualInput();
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (this.camTouchId === null && t.identifier !== this.stickTouchId && t.identifier !== this.fireTouchId) {
                    this.camTouchId = t.identifier;
                    this.lastCamTouch = { x: t.clientX, y: t.clientY };
                }
            }
        }, { passive: true });

        this.canvasEl.addEventListener('touchmove', e => {
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (t.identifier === this.camTouchId) {
                    this.markManualInput();
                    this.camDeltaX += (t.clientX - this.lastCamTouch.x) * 1.45;
                    this.camDeltaY += (t.clientY - this.lastCamTouch.y) * 1.25;
                    this.lastCamTouch = { x: t.clientX, y: t.clientY };
                }
            }
        }, { passive: true });

        const endCamTouch = e => {
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === this.camTouchId) {
                    this.camTouchId = null;
                }
            }
        };
        this.canvasEl.addEventListener('touchend', endCamTouch, { passive: true });
        this.canvasEl.addEventListener('touchcancel', endCamTouch, { passive: true });

        // Hold Touch Buttons
        this._bindHoldButton('btn-touch-steer-left', 'steerLeft');
        this._bindHoldButton('btn-touch-steer-right', 'steerRight');
        this._bindHoldButton('btn-touch-gas', 'gas');
        this._bindHoldButton('btn-touch-brake', 'brake');
        this._bindHoldButton('btn-touch-ascend', 'ascend');
        this._bindHoldButton('btn-touch-descend', 'descend');

        // Tap Action Buttons
        this._bindTapButton('btn-touch-enter', () => this.callbacks.onToggleVehicle?.());
        this._bindTapButton('btn-touch-detonate-foot', () => this.callbacks.onDetonate?.());
        this._bindTapButton('btn-touch-detonate-veh', () => this.callbacks.onDetonate?.());

        // Fire Buttons (Hold + Drag Aim on foot)
        this._bindFireButton('btn-touch-fire-foot', true);
        this._bindFireButton('btn-touch-fire-veh', false);

        window.addEventListener('contextmenu', e => e.preventDefault());
    }

    _updateStick(cx, cy) {
        const dx = cx - this.stickOrigin.x;
        const dy = cy - this.stickOrigin.y;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(this.stickMaxRadius, dist);
        const angle = Math.atan2(dy, dx);
        const kx = Math.cos(angle) * clamped;
        const ky = Math.sin(angle) * clamped;

        this.stickVec.x = kx / this.stickMaxRadius;
        this.stickVec.y = ky / this.stickMaxRadius;

        if (this.joystickKnob) {
            this.joystickKnob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;
        }
    }

    _bindHoldButton(id, stateKey) {
        const el = document.getElementById(id);
        if (!el) return;
        const press = e => {
            e.preventDefault();
            this.audio?.unlock();
            this.markManualInput();
            this.touchState[stateKey] = true;
            el.classList.add('pressed');
        };
        const release = e => {
            e.preventDefault();
            this.touchState[stateKey] = false;
            el.classList.remove('pressed');
        };
        el.addEventListener('touchstart', press, { passive: false });
        el.addEventListener('touchend', release, { passive: false });
        el.addEventListener('touchcancel', release, { passive: false });
        el.addEventListener('mousedown', press);
        el.addEventListener('mouseup', release);
        el.addEventListener('mouseleave', release);
    }

    _bindTapButton(id, handler) {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('touchstart', e => {
            e.preventDefault();
            this.audio?.unlock();
            this.markManualInput();
            el.classList.add('pressed');
            handler();
        }, { passive: false });
        el.addEventListener('touchend', e => {
            e.preventDefault();
            el.classList.remove('pressed');
        }, { passive: false });
        el.addEventListener('click', () => {
            if (!this.hasTouchDevice) {
                this.audio?.unlock();
                this.markManualInput();
                handler();
            }
        });
    }

    _bindFireButton(id, allowDragAim) {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('touchstart', e => {
            e.preventDefault();
            this.audio?.unlock();
            this.markManualInput();
            const t = e.changedTouches[0];
            this.fireTouchId = t.identifier;
            this.lastFireTouch = { x: t.clientX, y: t.clientY };
            this.touchFiring = true;
            el.classList.add('pressed');
        }, { passive: false });

        el.addEventListener('touchmove', e => {
            if (!allowDragAim) return;
            e.preventDefault();
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (t.identifier === this.fireTouchId) {
                    this.camDeltaX += (t.clientX - this.lastFireTouch.x) * 1.45;
                    this.camDeltaY += (t.clientY - this.lastFireTouch.y) * 1.25;
                    this.lastFireTouch = { x: t.clientX, y: t.clientY };
                }
            }
        }, { passive: false });

        const release = e => {
            e.preventDefault();
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === this.fireTouchId) {
                    this.fireTouchId = null;
                    this.touchFiring = false;
                    el.classList.remove('pressed');
                }
            }
        };
        el.addEventListener('touchend', release, { passive: false });
        el.addEventListener('touchcancel', release, { passive: false });

        el.addEventListener('mousedown', () => {
            this.audio?.unlock();
            this.touchFiring = true;
        });
        window.addEventListener('mouseup', () => {
            this.touchFiring = false;
        });
    }

    consumeCameraDelta() {
        const dx = this.camDeltaX;
        const dy = this.camDeltaY;
        this.camDeltaX = 0;
        this.camDeltaY = 0;
        return { dx, dy };
    }

    getMoveVector() {
        let x = this.stickVec.x;
        let y = -this.stickVec.y;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) x += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) x -= 1;
        if (this.keys['KeyW'] || this.keys['ArrowUp']) y += 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) y -= 1;
        if (x === 0 && y === 0 && this.autoPilot && !this.hasRecentManualInput()) {
            return {
                x: Math.max(-1, Math.min(1, this.autoPilot.moveX || 0)),
                y: Math.max(-1, Math.min(1, this.autoPilot.moveY || 0))
            };
        }
        return {
            x: Math.max(-1, Math.min(1, x)),
            y: Math.max(-1, Math.min(1, y))
        };
    }

    getVehicleThrottle() {
        let t = 0;
        if (this.keys['KeyW'] || this.keys['ArrowUp'] || this.touchState.gas) t += 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown'] || this.touchState.brake) t -= 0.7;
        if (t === 0 && this.autoPilot && !this.hasRecentManualInput()) {
            return Math.max(-0.7, Math.min(1, this.autoPilot.throttle || 0));
        }
        return Math.max(-0.7, Math.min(1, t));
    }

    getVehicleSteer() {
        let s = 0;
        if (this.keys['KeyA'] || this.keys['ArrowLeft'] || this.touchState.steerLeft) s += 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight'] || this.touchState.steerRight) s -= 1;
        if (s === 0 && this.autoPilot && !this.hasRecentManualInput()) {
            return Math.max(-1, Math.min(1, this.autoPilot.steer || 0));
        }
        return Math.max(-1, Math.min(1, s));
    }

    isJumpPressed() { return !!(this.keys['Space'] || this.touchState.jump); }
    isSprintPressed() {
        if (this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.touchState.sprint) return true;
        return !!(this.autoPilot && !this.hasRecentManualInput() && this.autoPilot.sprint);
    }
    isNitroPressed() {
        if (this.keys['ShiftLeft'] || this.keys['ShiftRight']) return true;
        return !!(this.autoPilot && !this.hasRecentManualInput() && this.autoPilot.nitro);
    }
    isHandbrakePressed() { return !!(this.keys['Space']); }
    isAscendPressed() {
        if (this.keys['Space'] || this.touchState.ascend) return true;
        return !!(this.autoPilot && !this.hasRecentManualInput() && this.autoPilot.ascend);
    }
    isDescendPressed() {
        if (this.keys['KeyC'] || this.keys['ControlLeft'] || this.touchState.descend) return true;
        return !!(this.autoPilot && !this.hasRecentManualInput() && this.autoPilot.descend);
    }
    isFiringActive() {
        if (this.isFiring || this.touchFiring) return true;
        return !!(this.autoPilot && !this.hasRecentManualInput() && this.autoPilot.fire);
    }

    clearFiring() {
        this.isFiring = false;
        this.touchFiring = false;
    }
}
