import * as THREE from 'https://esm.sh/three@0.160.0';
import { CITIES } from './world.js';
import { VEHICLE_SPECS } from './vehicles.js';
import { WEAPON_SPECS } from './combat.js';
import { CORE_MODES, STORY_CHAPTERS, CAMPAIGN_EPISODES } from './modes.js';
import { CityMapSystem } from './map.js';

export class UIManager {
    constructor(world, callbacks = {}) {
        this.world = world;
        this.callbacks = callbacks;
        this.projVec = new THREE.Vector3();

        this.selectedCustomMode = 'brawl';
        this.selectedCustomCity = 'lagos';
        this.selectedSwagTarget = 3;
        this.menuScreen = 'root'; // 'root' | 'play' | 'story' | 'campaign' | 'campaign_events' | 'custom_mode' | 'custom_city' | 'help'
        this.selectedCampaignEp = 0;
        this.lastMobilityMode = 'person';
        this._lastScoreboardHtml = '';
        this._lastObjectiveText = '';
        this._tutorialOnDone = null;
        this._hitFlashTimer = null;
        this._wepPopTimer = null;
        this._startAlertTimer = null;
        this._eventBannerTimer = null;
        this._lastSwagKey = '';
        this._rivalTagPool = [];

        this.mapSystem = new CityMapSystem({
            world: this.world,
            onToggle: open => this.callbacks.onMapToggle?.(open),
            onTeleport: (x, z, heading) => this.callbacks.onTeleport?.(x, z, heading)
        });

        this._buildMenus();
        this._buildGarageDrawer();
        this._bindUIEvents();
    }

    setLoadingProgress(pct, statusText) {
        const bar = document.getElementById('loading-bar');
        const txt = document.getElementById('loading-status');
        if (bar) bar.style.width = `${pct}%`;
        if (txt && statusText) txt.textContent = statusText;
    }

    hideLoadingShowMenu() {
        document.getElementById('loading-screen')?.classList.add('hidden');
        document.getElementById('start-menu')?.classList.remove('hidden');
    }

    showMainMenu() {
        this.closePopovers();
        this.hideStartAlert();
        this._clearRivalNameplates();
        document.getElementById('hud-waypoint')?.classList.add('hidden');
        document.getElementById('hud-swag-panel')?.classList.add('hidden');
        document.getElementById('hud-event-banner')?.classList.add('hidden');
        this.showDemoOverlay(false);
        this.showIntroOverlay(false);
        this.clearDemoTransition();
        this.mapSystem.toggleFullMap(false);
        document.body.classList.remove('hud-minimized');
        document.getElementById('pause-modal')?.classList.add('hidden');
        document.getElementById('garage-modal')?.classList.add('hidden');
        document.getElementById('settings-modal')?.classList.add('hidden');
        document.getElementById('tutorial-modal')?.classList.add('hidden');
        document.getElementById('hud')?.classList.add('hidden');
        document.getElementById('crosshair')?.classList.add('hidden');
        this._setMenuScreen('root');
        document.getElementById('start-menu')?.classList.remove('hidden');
    }

    showHUD() {
        this.closePopovers();
        this.hideStartAlert();
        this._clearRivalNameplates();
        document.getElementById('hud-waypoint')?.classList.add('hidden');
        document.getElementById('hud-swag-panel')?.classList.add('hidden');
        document.getElementById('hud-event-banner')?.classList.add('hidden');
        this.showDemoOverlay(false);
        this.showIntroOverlay(false);
        this.mapSystem.clearWaypoint();
        this.mapSystem.toggleFullMap(false);
        document.body.classList.remove('hud-minimized');
        document.getElementById('start-menu')?.classList.add('hidden');
        document.getElementById('pause-modal')?.classList.add('hidden');
        document.getElementById('garage-modal')?.classList.add('hidden');
        document.getElementById('settings-modal')?.classList.add('hidden');
        document.getElementById('tutorial-modal')?.classList.add('hidden');
        document.getElementById('hud')?.classList.remove('hidden');
        document.getElementById('crosshair')?.classList.remove('hidden');
        document.getElementById('hud-gadget-bar')?.classList.add('hidden');
        this.clearKillFeed();
        this._lastScoreboardHtml = '';
        this._lastObjectiveText = '';
        this._lastSwagKey = '';
    }

    showIntroOverlay(show, activeCardId = null) {
        const root = document.getElementById('demo-intro-overlay');
        if (!root) return;
        root.classList.toggle('hidden', !show);
        if (show) {
            document.getElementById('start-menu')?.classList.add('hidden');
            document.getElementById('hud')?.classList.add('hidden');
            document.getElementById('crosshair')?.classList.add('hidden');
        }
        const ids = ['intro-card-credit', 'intro-card-brand'];
        for (let i = 0; i < ids.length; i++) {
            const el = document.getElementById(ids[i]);
            if (!el) continue;
            const isNow = show && ids[i] === activeCardId;
            const wasActive = el.classList.contains('is-active');
            el.classList.toggle('is-active', isNow);
            el.classList.toggle('is-exiting', !isNow && wasActive && show);
        }
    }

    playDemoTransition(effectIdx = 0) {
        const fx = document.getElementById('demo-fx-transition');
        const gc = document.getElementById('game-container');
        const effects = ['fx-amber-swipe', 'fx-kinetic-iris', 'fx-prism-flash'];
        const cls = effects[Math.abs(effectIdx) % effects.length];
        if (fx) {
            fx.classList.remove('is-playing', 'fx-amber-swipe', 'fx-kinetic-iris', 'fx-prism-flash');
            void fx.offsetWidth;
            fx.classList.add('is-playing', cls);
            clearTimeout(this._fxTimer);
            this._fxTimer = setTimeout(() => {
                fx.classList.remove('is-playing', cls);
            }, 580);
        }
        if (gc) {
            gc.classList.remove('demo-cam-punch');
            void gc.offsetWidth;
            gc.classList.add('demo-cam-punch');
            clearTimeout(this._camPunchTimer);
            this._camPunchTimer = setTimeout(() => {
                gc.classList.remove('demo-cam-punch');
            }, 540);
        }
    }

    clearDemoTransition() {
        clearTimeout(this._fxTimer);
        clearTimeout(this._camPunchTimer);
        const fx = document.getElementById('demo-fx-transition');
        if (fx) fx.classList.remove('is-playing', 'fx-amber-swipe', 'fx-kinetic-iris', 'fx-prism-flash');
        document.getElementById('game-container')?.classList.remove('demo-cam-punch');
    }

    showDemoOverlay(show, info = null) {
        const bar = document.getElementById('demo-overlay');
        document.body.classList.toggle('demo-active', !!show);
        if (!bar) return;
        bar.classList.toggle('hidden', !show);
        if (!show || !info) return;
        const tag = document.getElementById('demo-scene-tag');
        const title = document.getElementById('demo-title');
        const sub = document.getElementById('demo-sub');
        const fill = document.getElementById('demo-progress-fill');
        if (tag) tag.textContent = `DEMO ${info.index + 1}/${info.total}`;
        if (title) title.textContent = info.title || 'DEMO SHOWCASE';
        if (sub) sub.textContent = info.sub || '';
        if (fill) {
            const pct = Math.max(0, Math.min(100, info.progressPct || 0));
            fill.style.width = `${pct.toFixed(1)}%`;
        }
    }

    toggleHudMinimized(force = null) {
        const next = force !== null ? force : !document.body.classList.contains('hud-minimized');
        document.body.classList.toggle('hud-minimized', next);
    }

    toggleFullMap(force = null) {
        const next = force !== null ? force : !this.mapSystem.isFullMapOpen;
        this.mapSystem.toggleFullMap(next);
    }

    closePopovers() {}

    setMobilityModeUI(mode) {
        if (this.lastMobilityMode !== mode) {
            this.lastMobilityMode = mode;
            document.body.setAttribute('data-mode', mode);
        }
    }

    updateModeBanner() {}

    clearKillFeed() {
        const kf = document.getElementById('kill-feed');
        if (kf) kf.innerHTML = '';
    }

    addKillFeed(killer, victim, icon = '🔫', isPlayer = false) {
        const kf = document.getElementById('kill-feed');
        if (!kf) return;
        const row = document.createElement('div');
        row.className = `pb2-kill-row${isPlayer ? ' is-player' : ''}`;
        row.innerHTML = `<span>${killer}</span><span class="pb2-kill-wep">${icon}</span><span>${victim}</span>`;
        kf.appendChild(row);
        while (kf.children.length > 4) {
            kf.removeChild(kf.firstChild);
        }
        setTimeout(() => row.remove(), 5500);
    }

    setGadgetBarVisible(show) {
        document.getElementById('hud-gadget-bar')?.classList.toggle('hidden', !show);
    }

    setBustedProgress(pct) {
        const panel = document.getElementById('busted-panel');
        const bar = document.getElementById('busted-bar');
        if (!panel || !bar) return;
        if (pct > 0) {
            panel.classList.remove('hidden');
            bar.style.width = `${Math.min(100, pct)}%`;
        } else {
            panel.classList.add('hidden');
            bar.style.width = '0%';
        }
    }

    toast(text, colorClass = '') {
        const feed = document.getElementById('toast-feed');
        if (!feed) return;
        const el = document.createElement('div');
        el.className = `panel toast-item ${colorClass}`;
        el.textContent = text;
        feed.appendChild(el);
        if (feed.children.length > 3) {
            feed.removeChild(feed.firstChild);
        }
        setTimeout(() => el.remove(), 2200);
    }

    spawnFloatingPopup(worldPos, camera, text, colorHex = '#5ee08f') {
        if (!worldPos || !camera) return;
        this.projVec.copy(worldPos).add(new THREE.Vector3(0, 2.2, 0)).project(camera);
        if (this.projVec.z > 1) return;

        const x = (this.projVec.x * 0.5 + 0.5) * window.innerWidth;
        const y = (-this.projVec.y * 0.5 + 0.5) * window.innerHeight;
        const layer = document.getElementById('floating-popups-layer');
        if (!layer) return;

        const el = document.createElement('div');
        el.className = 'floating-popup';
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.color = colorHex;
        el.textContent = text;
        layer.appendChild(el);
        setTimeout(() => el.remove(), 1250);
    }

    flashDamage() {
        const vig = document.getElementById('damage-vignette');
        if (!vig) return;
        vig.style.opacity = '1';
        setTimeout(() => { vig.style.opacity = '0'; }, 130);
    }

    flashHitmarker() {
        const ch = document.getElementById('crosshair');
        if (!ch) return;
        ch.classList.add('hit');
        clearTimeout(this._hitFlashTimer);
        this._hitFlashTimer = setTimeout(() => ch.classList.remove('hit'), 110);
    }

    showStartAlert(briefing) {
        if (!briefing) return;
        const box = document.getElementById('hud-start-alert');
        if (!box) return;
        const badgeEl = document.getElementById('sa-badge');
        const titleEl = document.getElementById('sa-title');
        const storyEl = document.getElementById('sa-story');
        const todoEl = document.getElementById('sa-todo');

        if (badgeEl) badgeEl.textContent = briefing.badge || 'EVENT BRIEFING';
        if (titleEl) titleEl.textContent = `${briefing.icon || '🎯'} ${briefing.title || 'MISSION START'}`;
        if (storyEl) storyEl.textContent = briefing.summary || '';
        if (todoEl) todoEl.textContent = briefing.whatToDo ? `WHAT TO DO: ${briefing.whatToDo}` : '';

        box.classList.remove('hidden');
        clearTimeout(this._startAlertTimer);
        this._startAlertTimer = setTimeout(() => this.hideStartAlert(), 8000);
    }

    hideStartAlert() {
        clearTimeout(this._startAlertTimer);
        this._startAlertTimer = null;
        document.getElementById('hud-start-alert')?.classList.add('hidden');
    }

    showEventBanner(title, sub = '', tone = 'amber') {
        this.hideStartAlert();
        const el = document.getElementById('hud-event-banner');
        const titleEl = document.getElementById('eb-title');
        const subEl = document.getElementById('eb-sub');
        if (!el || !titleEl || !subEl) return;

        titleEl.textContent = title || '';
        subEl.textContent = sub || '';
        el.className = `pb2-event-banner is-${tone}`;
        void el.offsetWidth;
        el.classList.add('is-popping');
        clearTimeout(this._eventBannerTimer);
        this._eventBannerTimer = setTimeout(() => {
            el.classList.add('hidden');
            el.classList.remove('is-popping');
        }, 2800);
    }

    _clearRivalNameplates() {
        for (let i = 0; i < this._rivalTagPool.length; i++) {
            this._rivalTagPool[i].el.style.display = 'none';
        }
    }

    updateRivalNameplates(camera, peds, activePos, mode) {
        const layer = document.getElementById('rival-tags-layer');
        if (!layer || !camera || !activePos) return;
        if (mode !== 'brawl' && mode !== 'gang' && mode !== 'swag' && mode !== 'kingpin' && mode !== 'conquest') {
            this._clearRivalNameplates();
            return;
        }

        const candidates = [];
        for (let i = 0; i < peds.length; i++) {
            const p = peds[i];
            if (p.dead) continue;
            if (p.role !== 'rival' && p.role !== 'red_gang' && p.role !== 'blue_gang') continue;
            const dSq = p.pos.distanceToSquared(activePos);
            if (dSq > 55 * 55 || dSq < 2.25) continue;
            candidates.push({ ped: p, dSq });
        }
        candidates.sort((a, b) => a.dSq - b.dSq);

        const maxVisible = Math.min(6, candidates.length);
        const w = window.innerWidth;
        const h = window.innerHeight;
        let usedIdx = 0;

        for (let i = 0; i < maxVisible; i++) {
            const p = candidates[i].ped;
            this.projVec.set(p.pos.x, p.pos.y + 2.35, p.pos.z).project(camera);
            if (this.projVec.z > 1 || this.projVec.z < -1) continue;
            const sx = (this.projVec.x * 0.5 + 0.5) * w;
            const sy = (-this.projVec.y * 0.5 + 0.5) * h;
            if (sx < 40 || sx > w - 40 || sy < 30 || sy > h - 25) continue;

            let slot = this._rivalTagPool[usedIdx];
            if (!slot) {
                const el = document.createElement('div');
                el.className = 'rival-tag';
                const nameSpan = document.createElement('span');
                nameSpan.className = 'rival-tag-name';
                const tri = document.createElement('span');
                tri.className = 'rival-tag-tri';
                el.appendChild(nameSpan);
                el.appendChild(tri);
                layer.appendChild(el);
                slot = { el, nameSpan };
                this._rivalTagPool.push(slot);
            }
            slot.el.className = `rival-tag${p.role === 'blue_gang' ? ' is-ally' : ''}`;
            slot.nameSpan.textContent = p.name || 'Rival';
            slot.el.style.left = `${sx.toFixed(1)}px`;
            slot.el.style.top = `${sy.toFixed(1)}px`;
            slot.el.style.display = 'flex';
            usedIdx++;
        }

        for (let i = usedIdx; i < this._rivalTagPool.length; i++) {
            this._rivalTagPool[i].el.style.display = 'none';
        }
    }

    updateObjectiveWaypoint(camera, activePos, modeMgr, vehicles = []) {
        const el = document.getElementById('hud-waypoint');
        const txt = document.getElementById('hud-waypoint-text');
        if (!el || !txt || !camera || !activePos || !modeMgr) return;

        const m = modeMgr.mode;
        const trackMode = m === 'swag' || m === 'story_escape' || m === 'kingpin' || m === 'story_rc' || m === 'story_boss' || (m === 'rampage' && !modeMgr.activeMission);
        const nav = trackMode ? this.mapSystem._getActiveObjective(modeMgr, vehicles) : null;
        if (!nav?.pos) {
            el.classList.add('hidden');
            return;
        }

        const w = window.innerWidth;
        const h = window.innerHeight;
        const targetY = (nav.pos.y || 0) + (m === 'swag' ? 4.2 : 3.2);
        this.projVec.set(nav.pos.x, targetY, nav.pos.z).project(camera);

        let sx = (this.projVec.x * 0.5 + 0.5) * w;
        let sy = (-this.projVec.y * 0.5 + 0.5) * h;
        const behind = this.projVec.z > 1;
        if (behind) {
            sx = w - sx;
            sy = h - sy;
            if (sy < h * 0.5) sy = h - 72;
        }

        const marginX = 76;
        const marginTop = 66;
        const marginBottom = 74;
        const offScreen = behind || sx < marginX || sx > w - marginX || sy < marginTop || sy > h - marginBottom;

        if (offScreen) {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const dx = sx - cx;
            const dy = sy - cy;
            const ang = Math.atan2(dy, dx);
            const maxRx = Math.max(40, cx - marginX);
            const maxRy = Math.max(40, cy - marginBottom);
            const cos = Math.cos(ang);
            const sin = Math.sin(ang);
            const scaleX = Math.abs(cos) > 0.001 ? maxRx / Math.abs(cos) : 1e6;
            const scaleY = Math.abs(sin) > 0.001 ? maxRy / Math.abs(sin) : 1e6;
            const rad = Math.min(scaleX, scaleY);
            sx = cx + cos * rad;
            sy = Math.max(marginTop, Math.min(h - marginBottom, cy + sin * rad));
        }

        const dist = Math.round(Math.hypot(nav.pos.x - activePos.x, nav.pos.z - activePos.z));
        let label = nav.shortLabel || 'TARGET';
        if (m === 'swag') {
            label = modeMgr.hasSwag ? '🔵 YOUR BASE — SCORE!' : '💼 ENEMY SWAG';
        }
        let arrow = '';
        if (offScreen) {
            const dx = sx - w * 0.5;
            const dy = sy - h * 0.5;
            if (Math.abs(dx) > Math.abs(dy) * 1.15) arrow = dx < 0 ? '◀ ' : '▶ ';
            else arrow = dy < 0 ? '▲ ' : '▼ ';
        }

        txt.textContent = `${arrow}${label} · ${dist}m`;
        el.className = 'hud-waypoint';
        if (m === 'swag') {
            el.classList.add(modeMgr.hasSwag ? 'is-deliver' : 'is-swag');
        } else if (m === 'story_rc' || m === 'story_boss') {
            el.classList.add('is-danger');
        }
        el.style.left = `${sx.toFixed(1)}px`;
        el.style.top = `${sy.toFixed(1)}px`;
    }

    showTutorialIfFirstTime(tutKey, tutorialData, onComplete) {
        if (!tutKey || !tutorialData) return false;
        let seen = {};
        try {
            seen = JSON.parse(localStorage.getItem('od2_tutorials_v1') || '{}');
        } catch (_) {
            seen = {};
        }
        if (seen[tutKey]) return false;

        seen[tutKey] = true;
        try {
            localStorage.setItem('od2_tutorials_v1', JSON.stringify(seen));
        } catch (_) {}

        this.hideStartAlert();
        const modal = document.getElementById('tutorial-modal');
        if (!modal) return false;
        const iconEl = document.getElementById('tut-icon');
        const badgeEl = document.getElementById('tut-badge');
        const titleEl = document.getElementById('tut-title');
        const summaryEl = document.getElementById('tut-summary');
        const tipsEl = document.getElementById('tut-tips');

        if (iconEl) iconEl.textContent = tutorialData.icon || '🎯';
        if (badgeEl) badgeEl.textContent = tutorialData.badge || 'QUICK BRIEFING';
        if (titleEl) titleEl.textContent = tutorialData.title || 'MODE GUIDE';
        if (summaryEl) {
            summaryEl.textContent = tutorialData.whatToDo && tutorialData.whatToDo !== tutorialData.summary
                ? `${tutorialData.summary} — ${tutorialData.whatToDo}`
                : (tutorialData.summary || '');
        }
        if (tipsEl) {
            tipsEl.innerHTML = '';
            (tutorialData.tips || []).forEach(tip => {
                const li = document.createElement('li');
                li.textContent = tip;
                tipsEl.appendChild(li);
            });
        }
        this._tutorialOnDone = onComplete || null;
        modal.classList.remove('hidden');
        return true;
    }

    dismissTutorial() {
        const modal = document.getElementById('tutorial-modal');
        if (!modal || modal.classList.contains('hidden')) return;
        modal.classList.add('hidden');
        const cb = this._tutorialOnDone;
        this._tutorialOnDone = null;
        cb?.();
    }

    setSpeedLines(opacity) {
        const el = document.getElementById('speed-lines');
        if (el) el.style.opacity = String(opacity);
    }

    toggleGarage(show) {
        this.closePopovers();
        document.getElementById('garage-modal')?.classList.toggle('hidden', !show);
    }

    toggleSettings(show) {
        this.closePopovers();
        document.getElementById('settings-modal')?.classList.toggle('hidden', !show);
    }

    showPauseModal(show, badge = 'GAME PAUSED', title = 'EKO BLITZ', sub = 'Resume battle, restart event, or return to main menu.', canResume = true, medalText = null, hasNextCampaign = false, outcomeState = null) {
        const modal = document.getElementById('pause-modal');
        if (!modal) return;
        if (!show) {
            modal.classList.add('hidden');
            return;
        }
        this.closePopovers();
        document.getElementById('pmodal-badge').textContent = badge;
        const titleEl = document.getElementById('pmodal-title');
        if (titleEl) {
            titleEl.textContent = title;
            titleEl.classList.toggle('is-complete', outcomeState === 'complete');
            titleEl.classList.toggle('is-over', outcomeState === 'over');
        }
        document.getElementById('pmodal-sub').textContent = sub;
        document.getElementById('btn-resume')?.classList.toggle('hidden', !canResume);
        document.getElementById('pause-actions-grid')?.classList.toggle('hidden', !canResume);

        const medalEl = document.getElementById('pmodal-medal');
        if (medalEl) {
            if (medalText) {
                medalEl.textContent = medalText;
                medalEl.classList.remove('hidden');
            } else {
                medalEl.classList.add('hidden');
            }
        }
        document.getElementById('btn-next-campaign')?.classList.toggle('hidden', !hasNextCampaign);
        modal.classList.remove('hidden');
    }

    updateAudioButtons(muted) {
        document.body.classList.toggle('is-muted', muted);
        const b1 = document.getElementById('btn-audio-toggle');
        const b2 = document.getElementById('btn-settings-mute');
        if (b1) b1.textContent = muted ? '🔇 AUDIO: OFF' : '🔊 AUDIO: ON';
        if (b2) b2.textContent = muted ? '🔇 PROCEDURAL AUDIO: OFF' : '🔊 PROCEDURAL AUDIO: ON';
    }

    updateQualityButtons(quality) {
        document.querySelectorAll('.seg-btn[data-quality]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.quality === quality);
        });
    }

    updateTouchPrefButtons(pref) {
        document.querySelectorAll('.touch-pref-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.touchPref === pref);
        });
    }

    updateHUD(state, player, nearestVehicle, world, vehicles, peds, pickups, modeMgr) {
        const hpBar = document.getElementById('hud-hp-bar');
        const armBar = document.getElementById('hud-arm-bar');
        if (hpBar) {
            const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
            hpBar.style.height = `${hpPct}%`;
            hpBar.style.backgroundColor = hpPct <= 30 ? '#ef4444' : '#ffffff';
        }
        if (armBar) {
            const armPct = Math.max(0, Math.min(100, (player.armor / player.maxArmor) * 100));
            armBar.style.height = `${armPct}%`;
        }

        const tSec = Math.max(0, Math.ceil(modeMgr.timer));
        const m = Math.floor(tSec / 60);
        const s = (tSec % 60).toString().padStart(2, '0');
        const timerEl = document.getElementById('hud-mode-timer');
        if (timerEl) timerEl.textContent = `${m}:${s}`;

        const objPill = document.getElementById('hud-objective-pill');
        if (objPill) {
            const objText = modeMgr.getObjectiveText(state);
            if (objText !== this._lastObjectiveText) {
                this._lastObjectiveText = objText;
                objPill.textContent = objText;
                objPill.classList.toggle('hidden', !objText);
            }
        }

        const swagPanel = document.getElementById('hud-swag-panel');
        if (swagPanel) {
            const isSwag = modeMgr.mode === 'swag';
            swagPanel.classList.toggle('hidden', !isSwag);
            if (isSwag) {
                const swagKey = `${modeMgr.blueSwags}|${modeMgr.swagTarget}|${modeMgr.hasSwag ? 1 : 0}`;
                if (swagKey !== this._lastSwagKey) {
                    this._lastSwagKey = swagKey;
                    const pipsEl = document.getElementById('hud-swag-pips');
                    if (pipsEl) {
                        let html = '';
                        for (let i = 0; i < modeMgr.swagTarget; i++) {
                            html += `<span class="pb2-swag-pip${i < modeMgr.blueSwags ? ' filled' : ''}"></span>`;
                        }
                        pipsEl.innerHTML = html;
                    }
                    const cntEl = document.getElementById('hud-swag-count');
                    if (cntEl) cntEl.textContent = `${modeMgr.blueSwags}/${modeMgr.swagTarget}`;
                    const stEl = document.getElementById('hud-swag-state');
                    if (stEl) {
                        stEl.textContent = modeMgr.hasSwag ? 'RED SWAG: CARRIED BY YOU' : 'RED SWAG: AT BASE';
                        stEl.classList.toggle('is-carried', !!modeMgr.hasSwag);
                    }
                    document.getElementById('hud-swag-carrying')?.classList.toggle('hidden', !modeMgr.hasSwag);
                    document.getElementById('hud-swag-timer-wrap')?.classList.toggle('hidden', !modeMgr.hasSwag);
                }
                if (modeMgr.hasSwag) {
                    const rem = Math.max(0, modeMgr.swagReturnTimer || 0);
                    const pct = Math.max(0, Math.min(100, (rem / 90) * 100));
                    const valEl = document.getElementById('hud-swag-timer-val');
                    const barEl = document.getElementById('hud-swag-timer-bar');
                    if (valEl) valEl.textContent = `${Math.ceil(rem)}s`;
                    if (barEl) {
                        barEl.style.width = `${pct.toFixed(1)}%`;
                        barEl.style.backgroundColor = rem < 20 ? '#ef4444' : (rem < 45 ? '#f59e0b' : '#34d399');
                    }
                }
            }
        }

        const sb = document.getElementById('hud-scoreboard');
        if (sb) {
            const sbHtml = modeMgr.getScoreboardHTML();
            if (sbHtml !== this._lastScoreboardHtml) {
                this._lastScoreboardHtml = sbHtml;
                sb.innerHTML = sbHtml;
            }
        }

        const starsBox = document.getElementById('hud-stars');
        if (starsBox) {
            starsBox.classList.toggle('hidden', state.wanted <= 0);
            if (state.wanted > 0) {
                starsBox.querySelectorAll('span').forEach(st => {
                    const lvl = parseInt(st.dataset.star, 10);
                    st.classList.toggle('star-lit', lvl <= state.wanted);
                });
            }
        }

        const wep = WEAPON_SPECS[player.wepIdx] || WEAPON_SPECS[1];
        let nextWepIdx = player.wepIdx;
        for (let step = 1; step <= WEAPON_SPECS.length; step++) {
            const cand = (player.wepIdx + step) % WEAPON_SPECS.length;
            const candAmmo = player.ammo[cand];
            if (candAmmo === Infinity || candAmmo > 0) {
                nextWepIdx = cand;
                break;
            }
        }
        const nextWep = WEAPON_SPECS[nextWepIdx] || WEAPON_SPECS[0];
        const v = player.rcVehicle || player.inVehicle;

        const wepNameEl = document.getElementById('hud-wep-name');
        const wepAmmoEl = document.getElementById('hud-wep-ammo');
        const wepIconEl = document.getElementById('hud-wep-icon');
        const wepNextEl = document.getElementById('hud-wep-next-icon');
        const ammo = player.ammo[player.wepIdx];

        if (wepNameEl) wepNameEl.textContent = wep.shortName || wep.name;
        if (wepAmmoEl) wepAmmoEl.textContent = ammo === Infinity ? '∞' : ammo;
        if (wepIconEl) wepIconEl.textContent = wep.icon;
        if (wepNextEl) wepNextEl.textContent = nextWep.icon;

        // Hide center aim crosshair while driving ordinary ground cars/buses/boats
        const showCrosshair = !v || !!v.spec.hasCannon || !!v.spec.isHeli;
        document.getElementById('crosshair')?.classList.toggle('hidden', !showCrosshair);

        const prompt = document.getElementById('hud-prompt');
        const heliHint = document.getElementById('heli-hint');
        const enterBtn = document.getElementById('btn-touch-enter');

        const activePos = v ? v.pos : player.pos;
        const mobilityMode = v ? (v.spec.isHeli ? 'helicopter' : 'car') : 'person';
        this.setMobilityModeUI(mobilityMode);

        // Top-Right Eko Blitz Driving Bar (Vehicle name, circular gear, mph, Exit/Horn/Lights)
        const vehBarEl = document.getElementById('hud-veh-bar');
        const vehNameEl = document.getElementById('hud-veh-name');
        const gearBadgeEl = document.getElementById('hud-gear-badge');
        const speedEl = document.getElementById('hud-speed');
        const unitEl = document.getElementById('hud-speed-unit');
        const lightsBtn = document.getElementById('btn-veh-lights');

        if (v) {
            vehBarEl?.classList.remove('hidden');
            prompt?.classList.add('hidden');
            heliHint?.classList.toggle('hidden', !v.spec.isHeli);
            enterBtn?.classList.add('hidden');

            const mph = Math.round(Math.abs(v.speed) * 2.4);
            const rawName = v.spec.name || 'Vehicle';
            if (vehNameEl) {
                vehNameEl.textContent = rawName.charAt(0).toUpperCase() + rawName.slice(1).toLowerCase();
            }
            if (gearBadgeEl) {
                if (v.spec.isHeli) gearBadgeEl.textContent = 'H';
                else if (v.speed < -0.5) gearBadgeEl.textContent = 'R';
                else if (mph < 2) gearBadgeEl.textContent = 'N';
                else if (mph < 38) gearBadgeEl.textContent = '1';
                else gearBadgeEl.textContent = '2';
            }
            if (speedEl) speedEl.textContent = String(mph);
            if (unitEl) unitEl.textContent = v.spec.isHeli ? 'kts' : 'mph';
            if (lightsBtn) lightsBtn.classList.toggle('lights-on', !!v.headlightsOn);
        } else {
            vehBarEl?.classList.add('hidden');
            heliHint?.classList.add('hidden');
            enterBtn?.classList.toggle('hidden', !nearestVehicle);

            if (nearestVehicle) {
                prompt?.classList.remove('hidden');
                if (prompt) prompt.textContent = `TAP ENTER OR [F] TO HIJACK ${nearestVehicle.spec.name}`;
            } else {
                prompt?.classList.add('hidden');
            }
        }

        const cityName = CITIES[modeMgr.city]?.name || 'Lagos (Eko)';
        this.mapSystem.renderMinimap(state.camYaw, activePos, vehicles, peds, pickups, modeMgr, cityName);
    }

    _buildMenus() {
        this._setMenuScreen('root');
    }

    _setMenuScreen(screen) {
        this.menuScreen = screen;
        const list = document.getElementById('pb2-menu-list');
        const crumb = document.getElementById('pb2-breadcrumb');
        if (!list) return;
        list.innerHTML = '';

        const addItem = (label, onClick, isBack = false, hasSub = false, extraClass = '') => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `pb2-item${isBack ? ' is-back' : ''}${extraClass ? ` ${extraClass}` : ''}`;
            btn.innerHTML = isBack
                ? `<span>&lsaquo; ${label}</span>`
                : `<span>${label}</span>${hasSub ? '<span class="pb2-arrow">&rsaquo;</span>' : ''}`;
            btn.addEventListener('click', onClick);
            list.appendChild(btn);
        };

        const setCrumb = (text) => {
            if (!crumb) return;
            crumb.textContent = text || '';
        };

        if (screen === 'root') {
            setCrumb('');
            addItem('PLAY', () => this._setMenuScreen('play'), false, true);
            addItem('🎬 DEMO SHOWCASE', () => this.callbacks.onStartDemo?.(), false, false, 'is-demo');
            addItem('OPTIONS', () => this.callbacks.onToggleSettings?.(true), false, false);
            addItem('HELP', () => this._setMenuScreen('help'), false, true);
        } else if (screen === 'play') {
            setCrumb('PLAY');
            addItem('CAMPAIGN', () => this._setMenuScreen('campaign'), false, true);
            addItem('STORY', () => this._setMenuScreen('story'), false, true);
            addItem('CUSTOM', () => this._setMenuScreen('custom_mode'), false, true);
            addItem('BACK', () => this._setMenuScreen('root'), true);
        } else if (screen === 'story') {
            setCrumb('PLAY / STORY');
            STORY_CHAPTERS.forEach((ch, idx) => {
                addItem(`CH ${ch.ch}: ${ch.title} (${CITIES[ch.city].name})`, () => {
                    this.callbacks.onLaunchStory?.(idx);
                });
            });
            addItem('BACK', () => this._setMenuScreen('play'), true);
        } else if (screen === 'campaign') {
            setCrumb('PLAY / CAMPAIGN');
            CAMPAIGN_EPISODES.forEach((ep, epIdx) => {
                addItem(`${ep.name} (${ep.badge})`, () => {
                    this.selectedCampaignEp = epIdx;
                    this._setMenuScreen('campaign_events');
                }, false, true);
            });
            addItem('BACK', () => this._setMenuScreen('play'), true);
        } else if (screen === 'campaign_events') {
            const ep = CAMPAIGN_EPISODES[this.selectedCampaignEp] || CAMPAIGN_EPISODES[0];
            setCrumb(`CAMPAIGN / ${ep.name}`);
            ep.events.forEach((ev, evIdx) => {
                addItem(`${evIdx + 1}. ${ev.title} · ${CITIES[ev.city]?.name || ev.city}`, () => {
                    this.callbacks.onLaunchCampaign?.(this.selectedCampaignEp, evIdx);
                });
            });
            addItem('BACK', () => this._setMenuScreen('campaign'), true);
        } else if (screen === 'custom_mode') {
            setCrumb('PLAY / CUSTOM / MODE');
            CORE_MODES.forEach(m => {
                addItem(`${m.icon} ${m.name}`, () => {
                    this.selectedCustomMode = m.id;
                    this._setMenuScreen('custom_city');
                }, false, true);
            });
            addItem('BACK', () => this._setMenuScreen('play'), true);
        } else if (screen === 'custom_city') {
            const m = CORE_MODES.find(x => x.id === this.selectedCustomMode);
            setCrumb(`CUSTOM / ${m ? m.name.toUpperCase() : 'BATTLE'} / CITY`);
            if (this.selectedCustomMode === 'swag') {
                const card = document.createElement('div');
                card.className = 'pb2-swag-target-card';
                card.innerHTML = `<div class="pb2-swag-target-label">BRIEFCASES TO DELIVER (1 AT A TIME)</div>`;
                const seg = document.createElement('div');
                seg.className = 'pb2-swag-seg';
                [1, 2, 3].forEach(n => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = `pb2-swag-btn${this.selectedSwagTarget === n ? ' active' : ''}`;
                    b.textContent = `${n} ${n === 1 ? 'BAG' : 'BAGS'}`;
                    b.addEventListener('click', () => {
                        this.selectedSwagTarget = n;
                        this._setMenuScreen('custom_city');
                    });
                    seg.appendChild(b);
                });
                card.appendChild(seg);
                list.appendChild(card);
            }
            Object.entries(CITIES).forEach(([k, c]) => {
                addItem(`${c.name}`, () => {
                    this.selectedCustomCity = k;
                    this.callbacks.onLaunchCustom?.(
                        this.selectedCustomMode,
                        k,
                        this.selectedCustomMode === 'swag' ? this.selectedSwagTarget : null
                    );
                });
            });
            addItem('BACK', () => this._setMenuScreen('custom_mode'), true);
        } else if (screen === 'help') {
            setCrumb('HELP & CONTROLS');
            const note = document.createElement('div');
            note.className = 'pb2-help-note';
            note.innerHTML = '<strong>TOUCH:</strong> Left Stick / Arrows to Move &amp; Steer · Drag Screen to Aim · Tap Weapon Icon to Switch<br><strong>VEHICLES:</strong> Tap ENTER near Cars, Boats, Tanks or Lagos Danfo Buses<br><strong>KEYBOARD:</strong> WASD Move · C Cover · F Hijack · 1–0 Weapons · M Street Atlas<br><strong>PAUSE [||]:</strong> Settings, 18-Vehicle Garage &amp; RC Bomb Car';
            list.appendChild(note);
            addItem('BACK', () => this._setMenuScreen('root'), true);
        }
    }

    stepBackMainMenu() {
        const backMap = {
            play: 'root',
            help: 'root',
            story: 'play',
            campaign: 'play',
            campaign_events: 'campaign',
            custom_mode: 'play',
            custom_city: 'custom_mode'
        };
        const prev = backMap[this.menuScreen];
        if (!prev) return false;
        this._setMenuScreen(prev);
        return true;
    }

    _buildGarageDrawer() {
        const grid = document.getElementById('garage-grid');
        if (!grid) return;
        Object.entries(VEHICLE_SPECS).forEach(([key, spec]) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'garage-item';
            item.innerHTML = `
                <div>
                    <div class="tag-sky">${spec.category}</div>
                    <div class="garage-name">${spec.name}</div>
                    <div class="garage-meta">HP ${spec.hp} • TOP ${Math.round(spec.maxSpeed * 2.4)} MPH</div>
                </div>
                <span class="deploy-pill">SPAWN</span>
            `;
            item.addEventListener('click', () => this.callbacks.onSpawnGarageVehicle?.(key));
            grid.appendChild(item);
        });
    }

    _bindUIEvents() {
        const wepArea = document.getElementById('hud-wep-area');
        wepArea?.addEventListener('click', () => {
            this.callbacks.onCycleWeapon?.();
            wepArea.classList.remove('wep-pop');
            void wepArea.offsetWidth;
            wepArea.classList.add('wep-pop');
            clearTimeout(this._wepPopTimer);
            this._wepPopTimer = setTimeout(() => wepArea.classList.remove('wep-pop'), 200);
        });
        document.getElementById('btn-veh-exit')?.addEventListener('click', () => this.callbacks.onToggleVehicle?.());
        document.getElementById('btn-veh-horn')?.addEventListener('click', () => this.callbacks.onVehicleHorn?.());
        document.getElementById('btn-veh-lights')?.addEventListener('click', () => this.callbacks.onToggleHeadlights?.());

        document.getElementById('btn-pause')?.addEventListener('click', () => this.callbacks.onTogglePause?.());
        document.getElementById('btn-resume')?.addEventListener('click', () => this.callbacks.onTogglePause?.());

        document.getElementById('btn-pause-settings')?.addEventListener('click', () => this.callbacks.onOpenSettingsFromPause?.());
        document.getElementById('btn-pause-garage')?.addEventListener('click', () => this.callbacks.onOpenGarageFromPause?.());
        document.getElementById('btn-pause-map')?.addEventListener('click', () => {
            this.showPauseModal(false);
            this.toggleFullMap(true);
        });
        document.getElementById('btn-pause-rc')?.addEventListener('click', () => this.callbacks.onDeployRCFromPause?.());

        document.getElementById('btn-close-garage')?.addEventListener('click', () => this.callbacks.onToggleGarage?.(false));
        document.getElementById('btn-close-settings')?.addEventListener('click', () => this.callbacks.onToggleSettings?.(false));
        document.getElementById('btn-tutorial-ok')?.addEventListener('click', () => this.dismissTutorial());
        document.getElementById('btn-close-start-alert')?.addEventListener('click', () => this.hideStartAlert());

        document.getElementById('btn-next-campaign')?.addEventListener('click', () => this.callbacks.onNextCampaign?.());
        document.getElementById('btn-restart-match')?.addEventListener('click', () => this.callbacks.onRestartMatch?.());
        document.getElementById('btn-main-menu')?.addEventListener('click', () => this.callbacks.onReturnToMenu?.());

        document.getElementById('btn-audio-toggle')?.addEventListener('click', () => this.callbacks.onToggleMute?.());
        document.getElementById('btn-settings-mute')?.addEventListener('click', () => this.callbacks.onToggleMute?.());

        document.querySelectorAll('.seg-btn[data-quality]').forEach(btn => {
            btn.addEventListener('click', () => this.callbacks.onSetQuality?.(btn.dataset.quality));
        });

        document.querySelectorAll('.touch-pref-btn').forEach(btn => {
            btn.addEventListener('click', () => this.callbacks.onSetTouchPref?.(btn.dataset.touchPref));
        });
    }
}
