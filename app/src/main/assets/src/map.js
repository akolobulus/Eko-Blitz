// Cartographic Minimap Radar + Full-Screen Interactive City Street Atlas
// Adapted for EKO BLITZ: STREET SYNDICATE

const MAP_PALETTE = {
    water: '#0c1824',
    waterDeep: '#09121c',
    streets: '#242a32',
    block: '#191e26',
    blockEdge: 'rgba(255, 255, 255, 0.10)',
    park: '#1b3526',
    parkEdge: 'rgba(134, 210, 150, 0.30)',
    landmarkFill: '#3b4858',
    landmarkEdge: 'rgba(255, 255, 255, 0.38)',
    bridge: '#c08a3e',
    bridgeDeck: '#2f3844',
    gpsRoute: '#ffc21a',
    search: '#ffc21a',
    label: 'rgba(255, 255, 255, 0.88)',
    labelHalo: 'rgba(9, 13, 19, 0.88)',
    landmarkText: '#f8fafc',
    busStop: '#38bdf8'
};

const MIN_ZOOM = 0.45;
const MAX_ZOOM = 5.5;

export class CityMapSystem {
    constructor({ world, onToggle, onTeleport }) {
        this.world = world;
        this.onToggle = onToggle;
        this.onTeleport = onTeleport;

        this.miniCanvas = document.getElementById('minimap-canvas');
        this.miniCtx = this.miniCanvas ? this.miniCanvas.getContext('2d') : null;
        this.miniCard = document.getElementById('minimap-card');

        this.modal = document.getElementById('fullmap-modal');
        this.fullCanvas = document.getElementById('fullmap-canvas');
        this.fullWrap = document.getElementById('fullmap-canvas-wrap');
        this.fullCtx = this.fullCanvas ? this.fullCanvas.getContext('2d') : null;
        this.elTitle = document.getElementById('fullmap-city-title');
        this.elPlayerInfo = document.getElementById('fullmap-player-info');
        this.elHoverInfo = document.getElementById('fullmap-hover-info');
        this.elCounts = document.getElementById('fullmap-counts');
        this.elSearch = document.getElementById('fullmap-search');

        this.isFullMapOpen = false;
        this.viewCenterX = 0;
        this.viewCenterZ = 0;
        this.viewZoom = 1.65;
        this.dpr = 1;

        this.isPanning = false;
        this.panPointerId = null;
        this.panStart = { x: 0, y: 0, cx: 0, cz: 0 };
        this.dragMoved = false;

        this.searchQuery = '';
        this.waypoint = null;

        // Latest simulation snapshot for full-map rendering
        this.lastSnapshot = null;

        this._bindEvents();
    }

    _bindEvents() {
        const closeBtn = document.getElementById('close-fullmap-btn');
        const zoomInBtn = document.getElementById('map-zoom-in');
        const zoomOutBtn = document.getElementById('map-zoom-out');
        const centerBtn = document.getElementById('map-center-player');
        const fitBtn = document.getElementById('map-view-all');

        this.miniCard?.addEventListener('click', () => this.toggleFullMap(true));
        closeBtn?.addEventListener('click', () => this.toggleFullMap(false));

        zoomInBtn?.addEventListener('click', () => {
            this.viewZoom = Math.min(MAX_ZOOM, this.viewZoom * 1.35);
            this.renderFullMap();
        });

        zoomOutBtn?.addEventListener('click', () => {
            this.viewZoom = Math.max(MIN_ZOOM, this.viewZoom / 1.35);
            this.renderFullMap();
        });

        centerBtn?.addEventListener('click', () => {
            if (this.lastSnapshot?.pPos) {
                this.viewCenterX = this.lastSnapshot.pPos.x;
                this.viewCenterZ = this.lastSnapshot.pPos.z;
            }
            this.viewZoom = 2.4;
            this.renderFullMap();
        });

        fitBtn?.addEventListener('click', () => {
            this._fitAllCity();
            this.renderFullMap();
        });

        this.elSearch?.addEventListener('input', () => {
            this.searchQuery = (this.elSearch.value || '').trim().toLowerCase();
            if (this.searchQuery) {
                const lm = this.world.landmarks.find(l => l.name.toLowerCase().includes(this.searchQuery));
                if (lm) {
                    this.viewCenterX = lm.x;
                    this.viewCenterZ = lm.z;
                }
            }
            this.renderFullMap();
        });

        if (this.fullCanvas) {
            this.fullCanvas.style.touchAction = 'none';

            this.fullCanvas.addEventListener('pointerdown', (e) => {
                if (!this.isFullMapOpen || e.button !== 0 || this.panPointerId !== null) return;
                e.preventDefault();
                this.panPointerId = e.pointerId;
                this.fullCanvas.setPointerCapture(e.pointerId);
                this.isPanning = true;
                this.dragMoved = false;
                this.panStart = { x: e.clientX, y: e.clientY, cx: this.viewCenterX, cz: this.viewCenterZ };
                this.fullWrap?.classList.add('is-panning');
            });

            this.fullCanvas.addEventListener('pointermove', (e) => {
                if (!this.isFullMapOpen || !this.fullCanvas) return;
                const rect = this.fullCanvas.getBoundingClientRect();
                const mx = e.clientX - rect.left;
                const my = e.clientY - rect.top;

                if (this.isPanning && e.pointerId === this.panPointerId) {
                    e.preventDefault();
                    const dx = e.clientX - this.panStart.x;
                    const dy = e.clientY - this.panStart.y;
                    if (Math.hypot(dx, dy) > 6) this.dragMoved = true;
                    this.viewCenterX = this.panStart.cx - dx / this.viewZoom;
                    this.viewCenterZ = this.panStart.cz - dy / this.viewZoom;
                    this.renderFullMap();
                    return;
                }

                if (mx >= 0 && mx <= rect.width && my >= 0 && my <= rect.height && this.elHoverInfo) {
                    const wp = this.screenToWorld(mx, my, rect.width, rect.height);
                    const info = this.world.getLocationInfo(wp.x, wp.z);
                    this.elHoverInfo.textContent = `${info.place} · ${info.streetA} & ${info.streetB} · Tap to teleport`;
                }
            });

            const finishPointer = (e, allowClick) => {
                if (e.pointerId !== this.panPointerId) return;
                const clicked = allowClick && !this.dragMoved && Math.hypot(e.clientX - this.panStart.x, e.clientY - this.panStart.y) <= 6;
                this._cancelPan();
                if (clicked && this.isFullMapOpen && this.fullCanvas) {
                    const rect = this.fullCanvas.getBoundingClientRect();
                    const mx = e.clientX - rect.left;
                    const my = e.clientY - rect.top;
                    if (mx >= 0 && mx <= rect.width && my >= 0 && my <= rect.height) {
                        const raw = this.screenToWorld(mx, my, rect.width, rect.height);
                        const bound = this.world.halfWorld + 14;
                        const tx = Math.max(-bound, Math.min(bound, raw.x));
                        const tz = Math.max(-bound, Math.min(bound, raw.z));
                        const info = this.world.getLocationInfo(tx, tz);
                        this.waypoint = { x: tx, z: tz, name: info.place };
                        this.onTeleport?.(tx, tz);
                        this.toggleFullMap(false);
                    }
                }
            };

            this.fullCanvas.addEventListener('pointerup', (e) => finishPointer(e, true));
            this.fullCanvas.addEventListener('pointercancel', (e) => finishPointer(e, false));
            this.fullCanvas.addEventListener('lostpointercapture', (e) => finishPointer(e, false));

            this.fullCanvas.addEventListener('wheel', (e) => {
                if (!this.isFullMapOpen) return;
                e.preventDefault();
                const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
                this.viewZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, this.viewZoom * factor));
                this.renderFullMap();
            }, { passive: false });
        }

        window.addEventListener('resize', () => {
            if (this.isFullMapOpen) {
                this._resizeFullCanvas();
                this.renderFullMap();
            }
        });
    }

    _cancelPan() {
        const id = this.panPointerId;
        this.panPointerId = null;
        this.isPanning = false;
        this.fullWrap?.classList.remove('is-panning');
        if (id !== null && this.fullCanvas?.hasPointerCapture(id)) {
            this.fullCanvas.releasePointerCapture(id);
        }
    }

    _fitAllCity() {
        if (!this.fullCanvas) return;
        const w = this.fullCanvas.clientWidth || window.innerWidth;
        const h = this.fullCanvas.clientHeight || window.innerHeight;
        const usableW = Math.max(220, w - 108);
        const usableH = Math.max(160, h - 134);
        const span = this.world.halfWorld * 2 + 52;
        this.viewCenterX = 0;
        this.viewCenterZ = 0;
        this.viewZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.min(usableW / span, usableH / span) * 0.94));
    }

    _resizeFullCanvas() {
        if (!this.fullCanvas) return;
        const w = this.fullCanvas.clientWidth || window.innerWidth;
        const h = this.fullCanvas.clientHeight || window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        this.fullCanvas.width = Math.max(1, Math.floor(w * this.dpr));
        this.fullCanvas.height = Math.max(1, Math.floor(h * this.dpr));
    }

    screenToWorld(sx, sy, width, height) {
        return {
            x: this.viewCenterX + (sx - width * 0.5) / this.viewZoom,
            z: this.viewCenterZ + (sy - height * 0.5) / this.viewZoom
        };
    }

    clearWaypoint() {
        this.waypoint = null;
    }

    toggleFullMap(open) {
        const next = Boolean(open);
        if (next === this.isFullMapOpen) return;
        this.isFullMapOpen = next;
        if (!next) this._cancelPan();
        this.onToggle?.(this.isFullMapOpen);
        this.modal?.classList.toggle('hidden', !this.isFullMapOpen);

        if (this.isFullMapOpen) {
            this._resizeFullCanvas();
            this._fitAllCity();
            this._updateFullMapHeader();
            if (this.elTitle) {
                const cityTitle = this.lastSnapshot?.cityName || 'Lagos (Eko)';
                this.elTitle.textContent = `${cityTitle} Street Atlas`;
            }
            if (this.elCounts) {
                const mode = this.lastSnapshot?.modeMgr?.mode;
                const aliveRivals = mode === 'brawl' && this.lastSnapshot?.peds
                    ? this.lastSnapshot.peds.filter(p => !p.dead && p.role === 'rival').length
                    : 0;
                this.elCounts.textContent = aliveRivals > 0
                    ? `${aliveRivals} active rivals tracked · ${this.world.landmarks.length} landmarks · ${this.world.streets.length} streets`
                    : `${this.world.landmarks.length} landmarks · ${this.world.busStops.length} Danfo stops · ${this.world.streets.length} streets`;
            }
            this.renderFullMap();
        }
    }

    _updateFullMapHeader() {
        const snap = this.lastSnapshot;
        if (!snap?.pPos || !this.elPlayerInfo) return;
        const info = this.world.getLocationInfo(snap.pPos.x, snap.pPos.z);
        const nav = this._getActiveObjective(snap.modeMgr, snap.vehicles || []);
        if (snap.modeMgr?.mode === 'swag' && nav?.pos) {
            const dist = Math.round(Math.hypot(nav.pos.x - snap.pPos.x, nav.pos.z - snap.pPos.z));
            this.elPlayerInfo.textContent = snap.modeMgr.hasSwag
                ? `CARRYING SWAG · GPS: YOU → Blue Base (${dist}m) · Deliver for +1 Pt`
                : `GPS: YOU → Enemy Red Base (${dist}m) · Return route to Blue Base shown`;
        } else {
            this.elPlayerInfo.textContent = `You are at ${info.streetA} & ${info.streetB} (${info.place})`;
        }
    }

    _getActiveObjective(modeMgr, vehicles = []) {
        if (modeMgr?.mode === 'swag') {
            const thiefPos = (modeMgr.blueSwagCarrier && !modeMgr.blueSwagCarrier.dead)
                ? modeMgr.blueSwagCarrier.pos
                : null;
            if (modeMgr.hasSwag) {
                return {
                    pos: modeMgr.basePos,
                    label: 'BLUE BASE · DELIVER BRIEFCASE (+1 PT)',
                    shortLabel: 'BLUE BASE',
                    color: '#38bdf8',
                    urgentThief: !!thiefPos,
                    thiefPos
                };
            }
            return {
                pos: modeMgr.redBasePos || modeMgr.swagPos,
                label: 'ENEMY RED BASE · STEAL BRIEFCASE',
                shortLabel: 'RED BASE',
                color: '#fbbf24',
                urgentThief: !!thiefPos,
                thiefPos
            };
        }
        if (this.waypoint) {
            return {
                pos: this.waypoint,
                label: 'WAYPOINT',
                shortLabel: 'WP',
                color: '#ffc21a',
                urgentThief: false,
                thiefPos: null
            };
        }
        if (!modeMgr) return null;

        if ((modeMgr.mode === 'race' || modeMgr.mode === 'sprint' || modeMgr.mode === 'knockout') && modeMgr.checkpoints.length > 0) {
            return {
                pos: modeMgr.checkpoints[modeMgr.cpIdx % modeMgr.checkpoints.length],
                label: `GATE ${modeMgr.cpIdx + 1}`,
                shortLabel: 'GATE',
                color: '#22d3ee',
                urgentThief: false,
                thiefPos: null
            };
        }
        if (modeMgr.mode === 'kingpin' && modeMgr.modeObjects[0]) {
            return {
                pos: modeMgr.modeObjects[0].position,
                label: 'HILL ZONE',
                shortLabel: 'ZONE',
                color: '#c084fc',
                urgentThief: false,
                thiefPos: null
            };
        }
        if (modeMgr.mode === 'conquest' && modeMgr.checkpoints.length > 0) {
            const openZone = modeMgr.checkpoints.find(z => z.owner !== 'blue');
            if (openZone) {
                return {
                    pos: openZone.pos,
                    label: 'CAPTURE SECTOR',
                    shortLabel: 'SECTOR',
                    color: '#fbbf24',
                    urgentThief: false,
                    thiefPos: null
                };
            }
        }
        if (modeMgr.mode === 'rampage' && !modeMgr.activeMission) {
            const ph = modeMgr.payphones.find(p => p.ringing);
            if (ph) {
                return {
                    pos: ph.pos,
                    label: 'RINGING PAYPHONE',
                    shortLabel: 'PHONE',
                    color: '#38bdf8',
                    urgentThief: false,
                    thiefPos: null
                };
            }
        }
        if (modeMgr.mode === 'story_escape') {
            return {
                pos: modeMgr.escapePos,
                label: 'EXTRACTION BUOY',
                shortLabel: 'ESCAPE',
                color: '#22d3ee',
                urgentThief: false,
                thiefPos: null
            };
        }
        if (modeMgr.mode === 'story_rc' || modeMgr.mode === 'story_boss') {
            const role = modeMgr.mode === 'story_rc' ? 'convoy_target' : 'enemy_tank';
            const tgt = vehicles.find(v => !v.destroyed && v.aiRole === role);
            if (tgt) {
                return {
                    pos: tgt.pos,
                    label: modeMgr.mode === 'story_rc' ? 'CONVOY VAN' : 'ENEMY TANK',
                    shortLabel: 'TARGET',
                    color: '#ef4444',
                    urgentThief: false,
                    thiefPos: null
                };
            }
        }
        return null;
    }

    _computeStreetRoute(fromPos, toPos) {
        if (!fromPos || !toPos) return [];
        const dDirect = Math.hypot(toPos.x - fromPos.x, toPos.z - fromPos.z);
        const hasRiver = this.world.bridges.length > 0 && this.world.waterZones.some(w => !w.frozen && w.minX < 0 && w.maxX > 0);
        if (dDirect < 42 && (!hasRiver || Math.sign(fromPos.x) === Math.sign(toPos.x))) {
            return [{ x: fromPos.x, z: fromPos.z }, { x: toPos.x, z: toPos.z }];
        }

        const step = this.world.step || 72;
        const hw = this.world.halfWorld || 180;
        const baseCoords = [];
        for (let c = -hw; c <= hw + 0.1; c += step) baseCoords.push(Math.round(c));

        const bridgeZs = hasRiver ? [-step * 2, 0, step * 2] : [];
        const zSet = new Set(baseCoords);
        bridgeZs.forEach(z => zSet.add(Math.round(z)));
        const zs = Array.from(zSet).sort((a, b) => a - b);
        const xs = baseCoords;

        const nodes = [];
        const nodeIndex = new Map();
        const keyOf = (x, z) => `${x},${z}`;

        for (let ix = 0; ix < xs.length; ix++) {
            const x = xs[ix];
            for (let iz = 0; iz < zs.length; iz++) {
                const z = zs[iz];
                const isMainZ = baseCoords.includes(z);
                const isBridgeApproach = hasRiver && Math.abs(x) <= 40 && bridgeZs.includes(z);
                if (!isMainZ && !isBridgeApproach) continue;
                if (this.world.isInWater(x, z)) continue;
                const idx = nodes.length;
                nodes.push({ x, z, isMainZ, edges: [] });
                nodeIndex.set(keyOf(x, z), idx);
            }
        }

        // Connect adjacent valid street & bridge segments
        for (let ix = 0; ix < xs.length; ix++) {
            const x = xs[ix];
            let prevIdx = -1;
            for (let iz = 0; iz < zs.length; iz++) {
                const idx = nodeIndex.get(keyOf(x, zs[iz]));
                if (idx === undefined) continue;
                if (prevIdx !== -1) {
                    const a = nodes[prevIdx];
                    const b = nodes[idx];
                    if (!this.world.isInWater((a.x + b.x) * 0.5, (a.z + b.z) * 0.5)) {
                        const w = Math.hypot(b.x - a.x, b.z - a.z);
                        a.edges.push({ to: idx, w });
                        b.edges.push({ to: prevIdx, w });
                    }
                }
                prevIdx = idx;
            }
        }
        for (let iz = 0; iz < zs.length; iz++) {
            const z = zs[iz];
            const isMainZ = baseCoords.includes(z);
            let prevIdx = -1;
            for (let ix = 0; ix < xs.length; ix++) {
                const idx = nodeIndex.get(keyOf(xs[ix], z));
                if (idx === undefined) {
                    prevIdx = -1;
                    continue;
                }
                if (prevIdx !== -1) {
                    const a = nodes[prevIdx];
                    const b = nodes[idx];
                    const isBridgeSpan = hasRiver && bridgeZs.includes(z) && Math.abs(a.x) <= 40 && Math.abs(b.x) <= 40;
                    if ((isMainZ || isBridgeSpan) && !this.world.isInWater((a.x + b.x) * 0.5, z)) {
                        const w = Math.hypot(b.x - a.x, b.z - a.z);
                        a.edges.push({ to: idx, w });
                        b.edges.push({ to: prevIdx, w });
                    }
                }
                prevIdx = idx;
            }
        }

        if (nodes.length === 0) {
            return [{ x: fromPos.x, z: fromPos.z }, { x: toPos.x, z: toPos.z }];
        }

        const startId = nodes.length;
        nodes.push({ x: fromPos.x, z: fromPos.z, edges: [] });
        const endId = nodes.length;
        nodes.push({ x: toPos.x, z: toPos.z, edges: [] });

        const attachTerminal = (termId, pos, reverse) => {
            const scored = [];
            for (let i = 0; i < startId; i++) {
                const n = nodes[i];
                const d = Math.hypot(n.x - pos.x, n.z - pos.z);
                const midWater = this.world.isInWater((n.x + pos.x) * 0.5, (n.z + pos.z) * 0.5);
                if (hasRiver && Math.sign(n.x) !== Math.sign(pos.x) && midWater) continue;
                scored.push({ i, cost: d + (midWater ? 40 : 0) });
            }
            scored.sort((a, b) => a.cost - b.cost);
            const limit = Math.min(3, scored.length);
            for (let k = 0; k < limit; k++) {
                const { i, cost } = scored[k];
                if (!reverse) nodes[termId].edges.push({ to: i, w: cost });
                else nodes[i].edges.push({ to: termId, w: cost });
            }
        };

        attachTerminal(startId, fromPos, false);
        attachTerminal(endId, toPos, true);

        // Dijkstra shortest street route
        const dist = new Float64Array(nodes.length).fill(Infinity);
        const prev = new Int32Array(nodes.length).fill(-1);
        const visited = new Uint8Array(nodes.length);
        dist[startId] = 0;

        for (let stepIdx = 0; stepIdx < nodes.length; stepIdx++) {
            let u = -1;
            let best = Infinity;
            for (let i = 0; i < nodes.length; i++) {
                if (!visited[i] && dist[i] < best) {
                    best = dist[i];
                    u = i;
                }
            }
            if (u === -1 || u === endId) break;
            visited[u] = 1;
            const edges = nodes[u].edges;
            for (let e = 0; e < edges.length; e++) {
                const { to, w } = edges[e];
                if (dist[u] + w < dist[to]) {
                    dist[to] = dist[u] + w;
                    prev[to] = u;
                }
            }
        }

        if (prev[endId] === -1) {
            return [{ x: fromPos.x, z: fromPos.z }, { x: toPos.x, z: toPos.z }];
        }

        const raw = [];
        let cur = endId;
        while (cur !== -1) {
            raw.push({ x: nodes[cur].x, z: nodes[cur].z });
            cur = prev[cur];
        }
        raw.reverse();

        // Remove duplicate or nearly-collinear points
        const clean = [raw[0]];
        for (let i = 1; i < raw.length; i++) {
            const p = raw[i];
            const last = clean[clean.length - 1];
            if (Math.hypot(p.x - last.x, p.z - last.z) < 2 && i < raw.length - 1) continue;
            clean.push(p);
        }
        return clean;
    }

    renderMinimap(camYaw, pPos, vehicles, peds, pickups, modeMgr, cityName) {
        this.lastSnapshot = { camYaw, pPos: pPos.clone(), vehicles, peds, pickups, modeMgr, cityName };
        if (this.isFullMapOpen) {
            this.renderFullMap();
            return;
        }
        if (!this.miniCtx || !this.miniCanvas) return;

        const cw = this.miniCanvas.clientWidth || 106;
        const ch = this.miniCanvas.clientHeight || 106;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const tw = Math.floor(cw * dpr);
        const th = Math.floor(ch * dpr);
        if (this.miniCanvas.width !== tw || this.miniCanvas.height !== th) {
            this.miniCanvas.width = tw;
            this.miniCanvas.height = th;
        }

        const ctx = this.miniCtx;
        const cx = cw * 0.5;
        const cy = ch * 0.5;
        const radius = Math.min(cx, cy);
        const scale = cw < 100 ? 0.34 : 0.40;
        const maxRadarWorldDist = (radius - 4) / scale;

        ctx.save();
        ctx.scale(dpr, dpr);

        // Circular clip for Eko Blitz radar
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = '#0d1622';
        ctx.fillRect(0, 0, cw, ch);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(camYaw);

        // Water zones
        ctx.fillStyle = '#071019';
        for (let i = 0; i < this.world.waterZones.length; i++) {
            const wz = this.world.waterZones[i];
            if (wz.frozen) continue;
            ctx.fillRect((wz.minX - pPos.x) * scale, (wz.minZ - pPos.z) * scale, (wz.maxX - wz.minX) * scale, (wz.maxZ - wz.minZ) * scale);
        }

        // City blocks + parks (skip river channel gx when city has a central river)
        const off = -((this.world.gridCount - 1) * this.world.step) / 2;
        const bs = this.world.blockSize * scale;
        const hasRiver = this.world.bridges.length > 0 && this.world.waterZones.some(w => !w.frozen && w.minX < 0 && w.maxX > 0);
        for (let gx = 0; gx < this.world.gridCount; gx++) {
            const wx = off + gx * this.world.step;
            if (hasRiver && Math.abs(wx) < 28) continue;
            for (let gz = 0; gz < this.world.gridCount; gz++) {
                const wz = off + gz * this.world.step;
                const bx = (wx - pPos.x) * scale;
                const bz = (wz - pPos.z) * scale;
                const isCenter = gx === 2 && gz === 2;
                ctx.fillStyle = isCenter ? '#233b2e' : '#2a3340';
                ctx.fillRect(bx - bs * 0.5, bz - bs * 0.5, bs, bs);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
                ctx.lineWidth = 0.8;
                ctx.strokeRect(bx - bs * 0.5, bz - bs * 0.5, bs, bs);
            }
        }

        // Bridges
        for (let i = 0; i < this.world.bridges.length; i++) {
            const br = this.world.bridges[i];
            ctx.fillStyle = '#475569';
            ctx.fillRect((br.minX - pPos.x) * scale, (br.minZ - pPos.z) * scale, (br.maxX - br.minX) * scale, (br.maxZ - br.minZ) * scale);
        }

        // Swag Bases & Real-Time GPS Navigation Route on Radar
        const navInfo = this._getActiveObjective(modeMgr, vehicles);
        const navRoute = navInfo?.pos ? this._computeStreetRoute(pPos, navInfo.pos) : [];

        // Return-route preview on radar (Enemy Red Base -> Blue Base) while heading out to steal
        if (modeMgr.mode === 'swag' && !modeMgr.hasSwag && modeMgr.redBasePos && modeMgr.basePos) {
            const returnRoute = this._computeStreetRoute(modeMgr.redBasePos, modeMgr.basePos);
            if (returnRoute.length >= 2) {
                ctx.save();
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.moveTo((returnRoute[0].x - pPos.x) * scale, (returnRoute[0].z - pPos.z) * scale);
                for (let i = 1; i < returnRoute.length; i++) {
                    ctx.lineTo((returnRoute[i].x - pPos.x) * scale, (returnRoute[i].z - pPos.z) * scale);
                }
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
                ctx.lineWidth = 1.8;
                ctx.stroke();
                ctx.restore();
            }
        }

        if (navRoute.length >= 2) {
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo((navRoute[0].x - pPos.x) * scale, (navRoute[0].z - pPos.z) * scale);
            for (let i = 1; i < navRoute.length; i++) {
                ctx.lineTo((navRoute[i].x - pPos.x) * scale, (navRoute[i].z - pPos.z) * scale);
            }
            ctx.strokeStyle = 'rgba(6, 11, 18, 0.88)';
            ctx.lineWidth = 4.4;
            ctx.stroke();
            ctx.strokeStyle = navInfo.color;
            ctx.lineWidth = 2.4;
            ctx.stroke();
            ctx.restore();
        }

        // Swag Bases on Radar (Blue Base & Red Base + Rim Chevrons when across town)
        if (modeMgr.mode === 'swag') {
            const drawBaseRadar = (pos, fill, tag, isTarget) => {
                const dx = pos.x - pPos.x;
                const dz = pos.z - pPos.z;
                const dist = Math.hypot(dx, dz);
                const bx = dx * scale;
                const bz = dz * scale;
                if (dist <= maxRadarWorldDist) {
                    if (isTarget) {
                        const pulse = 7.0 + Math.sin(performance.now() * 0.01) * 1.8;
                        ctx.strokeStyle = navInfo?.color || '#fbbf24';
                        ctx.lineWidth = 1.6;
                        ctx.beginPath();
                        ctx.arc(bx, bz, pulse, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                    ctx.fillStyle = fill;
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.2;
                    ctx.fillRect(bx - 4.5, bz - 4.5, 9, 9);
                    ctx.strokeRect(bx - 4.5, bz - 4.5, 9, 9);
                    ctx.save();
                    ctx.translate(bx, bz);
                    ctx.rotate(-camYaw);
                    ctx.font = '800 7px Inter, sans-serif';
                    ctx.fillStyle = '#ffffff';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(tag, 0, 0.5);
                    ctx.restore();
                } else if (dist > 0.01) {
                    const ang = Math.atan2(dz, dx);
                    const rimR = radius - 6.5;
                    const rx = Math.cos(ang) * rimR;
                    const rz = Math.sin(ang) * rimR;
                    ctx.save();
                    ctx.translate(rx, rz);
                    ctx.rotate(ang);
                    if (isTarget) {
                        ctx.fillStyle = navInfo?.color || '#fbbf24';
                        ctx.beginPath();
                        ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.fillStyle = fill;
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(5.8, 0);
                    ctx.lineTo(-3.5, -4);
                    ctx.lineTo(-1.5, 0);
                    ctx.lineTo(-3.5, 4);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();
                }
            };
            drawBaseRadar(modeMgr.basePos, '#3b82f6', 'B', !!modeMgr.hasSwag);
            drawBaseRadar(modeMgr.redBasePos, '#ef4444', 'R', !modeMgr.hasSwag);
        }

        // Objective Beacon / Urgent Thief Lock on Radar
        if (navInfo?.thiefPos) {
            const dx = navInfo.thiefPos.x - pPos.x;
            const dz = navInfo.thiefPos.z - pPos.z;
            const dist = Math.hypot(dx, dz);
            const clampedDist = Math.min(dist, maxRadarWorldDist);
            const rx = dist > 0.01 ? (dx / dist) * clampedDist * scale : 0;
            const rz = dist > 0.01 ? (dz / dist) * clampedDist * scale : 0;
            const pulse = 5.0 + Math.sin(performance.now() * 0.014) * 2.0;
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.arc(rx, rz, pulse, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(rx, rz, 4.0, 0, Math.PI * 2);
            ctx.fill();
        } else if (navInfo?.pos && modeMgr.mode !== 'swag') {
            const dx = navInfo.pos.x - pPos.x;
            const dz = navInfo.pos.z - pPos.z;
            const dist = Math.hypot(dx, dz);
            const clampedDist = Math.min(dist, maxRadarWorldDist);
            const rx = dist > 0.01 ? (dx / dist) * clampedDist * scale : 0;
            const rz = dist > 0.01 ? (dz / dist) * clampedDist * scale : 0;
            ctx.fillStyle = navInfo.color || '#ffc21a';
            ctx.beginPath();
            ctx.arc(rx, rz, 3.6, 0, Math.PI * 2);
            ctx.fill();
        }

        // Bus Stops & Pickups (subtle dots inside radar)
        ctx.fillStyle = '#38bdf8';
        for (let i = 0; i < this.world.busStops.length; i++) {
            const st = this.world.busStops[i];
            const sx = (st.pos.x - pPos.x) * scale;
            const sz = (st.pos.z - pPos.z) * scale;
            if (sx * sx + sz * sz <= radius * radius) {
                ctx.fillRect(sx - 1.5, sz - 1.5, 3, 3);
            }
        }

        ctx.fillStyle = '#5ee08f';
        for (let i = 0; i < pickups.length; i++) {
            const pk = pickups[i];
            if (!pk.active) continue;
            const px = (pk.mesh.position.x - pPos.x) * scale;
            const pz = (pk.mesh.position.z - pPos.z) * scale;
            if (px * px + pz * pz <= radius * radius) {
                ctx.fillRect(px - 1.4, pz - 1.4, 2.8, 2.8);
            }
        }

        // Vehicles (Danfos yellow, Police flashing)
        for (let i = 0; i < vehicles.length; i++) {
            const v = vehicles[i];
            if (v.destroyed || v.driver === 'player') continue;
            const vx = (v.pos.x - pPos.x) * scale;
            const vz = (v.pos.z - pPos.z) * scale;
            if (vx * vx + vz * vz > radius * radius) continue;
            if (v.aiRole === 'police' || v.aiRole === 'roadblock') {
                ctx.fillStyle = Math.sin(performance.now() * 0.015) > 0 ? '#ef4444' : '#3b82f6';
            } else if (v.aiRole === 'swag_hunter_red') {
                ctx.fillStyle = '#ef4444';
            } else if (v.aiRole === 'swag_hunter_blue') {
                ctx.fillStyle = '#38bdf8';
            } else if (v.spec.isDanfo) {
                ctx.fillStyle = '#ffc21a';
            } else if (v.aiRole === 'racer') {
                ctx.fillStyle = '#22d3ee';
            } else {
                ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
            }
            ctx.beginPath();
            ctx.arc(vx, vz, v.spec.isDanfo ? 2.4 : 1.8, 0, Math.PI * 2);
            ctx.fill();
        }

        // Hostile / Ally Peds (clamped to radar perimeter edge, with names for Brawl)
        for (let i = 0; i < peds.length; i++) {
            const p = peds[i];
            if (p.dead || p.role === 'civilian') continue;
            const dx = p.pos.x - pPos.x;
            const dz = p.pos.z - pPos.z;
            const dist = Math.hypot(dx, dz);
            const clamped = Math.min(dist, maxRadarWorldDist);
            const px = dist > 0.01 ? (dx / dist) * clamped * scale : 0;
            const pz = dist > 0.01 ? (dz / dist) * clamped * scale : 0;
            ctx.fillStyle = (p.role === 'police' || p.role === 'swat')
                ? '#60a5fa'
                : (p.role === 'blue_gang' ? '#22d3ee' : '#ef4444');
            ctx.beginPath();
            ctx.arc(px, pz, dist > maxRadarWorldDist ? 2.3 : 2.7, 0, Math.PI * 2);
            ctx.fill();

            if (modeMgr.mode === 'brawl' && p.role === 'rival' && dist <= maxRadarWorldDist * 0.92 && p.name) {
                const shortName = p.name.split(' ')[0];
                ctx.save();
                ctx.translate(px, pz);
                ctx.rotate(-camYaw);
                ctx.font = '700 7.5px Inter, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
                ctx.lineWidth = 2;
                ctx.strokeText(shortName, 0, -4);
                ctx.fillStyle = '#fca5a5';
                ctx.fillText(shortName, 0, -4);
                ctx.restore();
            }
        }

        ctx.restore();

        // Center Crisp Player Dot (white with subtle dark rim)
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0a1118';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Real-Time Target Distance Pill on Bottom Rim of Radar for Swag Mode
        if (modeMgr.mode === 'swag' && navInfo?.pos) {
            const tgtDist = Math.round(Math.hypot(navInfo.pos.x - pPos.x, navInfo.pos.z - pPos.z));
            const badgeText = `${tgtDist}m ${navInfo.shortLabel}`;
            ctx.font = '800 8.5px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const bw = Math.min(cw - 14, ctx.measureText(badgeText).width + 10);
            ctx.fillStyle = 'rgba(7, 12, 20, 0.85)';
            ctx.fillRect(cx - bw * 0.5, ch - 17, bw, 13);
            ctx.fillStyle = navInfo.color;
            ctx.fillText(badgeText, cx, ch - 10.5);
        }

        ctx.restore();
    }

    renderFullMap() {
        if (!this.isFullMapOpen || !this.fullCtx || !this.fullCanvas) return;
        const ctx = this.fullCtx;
        const dpr = this.dpr || 1;
        const w = this.fullCanvas.width / dpr;
        const h = this.fullCanvas.height / dpr;
        const s = this.viewZoom;
        const q = this.searchQuery;

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.fillStyle = MAP_PALETTE.water;
        ctx.fillRect(0, 0, w, h);

        // World Transform
        ctx.save();
        ctx.translate(w * 0.5 - this.viewCenterX * s, h * 0.5 - this.viewCenterZ * s);

        // Landmass / Roadway Deck
        const hw = this.world.halfWorld + 22;
        ctx.fillStyle = MAP_PALETTE.streets;
        ctx.fillRect(-hw * s, -hw * s, hw * 2 * s, hw * 2 * s);

        // Water Zones (River / Ocean)
        ctx.fillStyle = MAP_PALETTE.waterDeep;
        for (let i = 0; i < this.world.waterZones.length; i++) {
            const wz = this.world.waterZones[i];
            if (wz.frozen) continue;
            ctx.fillRect(wz.minX * s, wz.minZ * s, (wz.maxX - wz.minX) * s, (wz.maxZ - wz.minZ) * s);
        }

        // City Blocks & Parks (skip central river channel blocks so river & bridges show cleanly)
        const off = -((this.world.gridCount - 1) * this.world.step) / 2;
        const bs = this.world.blockSize * s;
        const hasRiver = this.world.bridges.length > 0 && this.world.waterZones.some(w => !w.frozen && w.minX < 0 && w.maxX > 0);
        for (let gx = 0; gx < this.world.gridCount; gx++) {
            const wx = off + gx * this.world.step;
            if (hasRiver && Math.abs(wx) < 28) continue;
            for (let gz = 0; gz < this.world.gridCount; gz++) {
                const bx = wx * s;
                const bz = (off + gz * this.world.step) * s;
                const isCenter = gx === 2 && gz === 2;
                ctx.fillStyle = isCenter ? MAP_PALETTE.park : MAP_PALETTE.block;
                ctx.fillRect(bx - bs * 0.5, bz - bs * 0.5, bs, bs);
                ctx.strokeStyle = isCenter ? MAP_PALETTE.parkEdge : MAP_PALETTE.blockEdge;
                ctx.lineWidth = 1.2;
                ctx.strokeRect(bx - bs * 0.5, bz - bs * 0.5, bs, bs);
            }
        }

        // Bridges & Highways
        for (let i = 0; i < this.world.bridges.length; i++) {
            const br = this.world.bridges[i];
            ctx.fillStyle = MAP_PALETTE.bridgeDeck;
            ctx.fillRect(br.minX * s, br.minZ * s, (br.maxX - br.minX) * s, (br.maxZ - br.minZ) * s);
            ctx.strokeStyle = MAP_PALETTE.bridge;
            ctx.lineWidth = Math.max(2, 2.2 * s);
            ctx.strokeRect(br.minX * s, br.minZ * s, (br.maxX - br.minX) * s, (br.maxZ - br.minZ) * s);
        }

        // Search highlight on matching streets
        if (q) {
            ctx.strokeStyle = MAP_PALETTE.search;
            ctx.lineWidth = Math.max(3, 5 * s);
            for (let i = 0; i < this.world.streets.length; i++) {
                const st = this.world.streets[i];
                if (!st.name.toLowerCase().includes(q)) continue;
                ctx.beginPath();
                if (st.axis === 'ns') {
                    ctx.moveTo(st.coord * s, -hw * s);
                    ctx.lineTo(st.coord * s, hw * s);
                } else {
                    ctx.moveTo(-hw * s, st.coord * s);
                    ctx.lineTo(hw * s, st.coord * s);
                }
                ctx.stroke();
            }
        }

        // Street Labels
        ctx.font = `600 ${Math.max(10, Math.min(13, 8.5 * s))}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < this.world.streets.length; i++) {
            const st = this.world.streets[i];
            const match = q && st.name.toLowerCase().includes(q);
            ctx.fillStyle = match ? MAP_PALETTE.search : MAP_PALETTE.label;
            ctx.strokeStyle = MAP_PALETTE.labelHalo;
            ctx.lineWidth = 3;
            if (st.axis === 'ew') {
                ctx.strokeText(st.name, -this.world.step * 0.5 * s, st.coord * s);
                ctx.fillText(st.name, -this.world.step * 0.5 * s, st.coord * s);
            } else {
                ctx.save();
                ctx.translate(st.coord * s, this.world.step * 0.5 * s);
                ctx.rotate(-Math.PI / 2);
                ctx.strokeText(st.name, 0, 0);
                ctx.fillText(st.name, 0, 0);
                ctx.restore();
            }
        }

        // Bus Stops
        for (let i = 0; i < this.world.busStops.length; i++) {
            const bsStop = this.world.busStops[i];
            const match = q && bsStop.name.toLowerCase().includes(q);
            const sx = bsStop.pos.x * s;
            const sz = bsStop.pos.z * s;
            ctx.fillStyle = match ? '#ffc21a' : MAP_PALETTE.busStop;
            ctx.fillRect(sx - 4, sz - 4, 8, 8);
            if (s >= 1.35 || match) {
                ctx.font = '700 10px Inter, sans-serif';
                ctx.fillStyle = '#bae6fd';
                ctx.strokeStyle = MAP_PALETTE.labelHalo;
                ctx.lineWidth = 2.5;
                ctx.strokeText(`BUS · ${bsStop.name}`, sx, sz - 10);
                ctx.fillText(`BUS · ${bsStop.name}`, sx, sz - 10);
            }
        }

        // Landmark Pins
        for (let i = 0; i < this.world.landmarks.length; i++) {
            const lm = this.world.landmarks[i];
            const match = q && lm.name.toLowerCase().includes(q);
            const lx = lm.x * s;
            const lz = lm.z * s;
            ctx.fillStyle = match ? '#ffc21a' : '#ffffff';
            ctx.strokeStyle = '#0b0f14';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(lx, lz, match ? 6 : 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.font = '700 11px Inter, sans-serif';
            ctx.fillStyle = match ? '#ffc21a' : MAP_PALETTE.landmarkText;
            ctx.strokeStyle = MAP_PALETTE.labelHalo;
            ctx.lineWidth = 3;
            ctx.strokeText(lm.name, lx, lz - 11);
            ctx.fillText(lm.name, lx, lz - 11);
        }

        // Active Entities from Snapshot (GPS Route, Swag Bases, Vehicles, Peds, Player)
        const snap = this.lastSnapshot;
        if (snap) {
            this._updateFullMapHeader();
            const navInfo = this._getActiveObjective(snap.modeMgr, snap.vehicles || []);

            // Secondary dashed return route on Full City Map (Enemy Red Base -> Blue Base) when heading out to steal
            if (snap.modeMgr?.mode === 'swag' && !snap.modeMgr.hasSwag && snap.modeMgr.redBasePos && snap.modeMgr.basePos) {
                const returnRoute = this._computeStreetRoute(snap.modeMgr.redBasePos, snap.modeMgr.basePos);
                if (returnRoute.length >= 2) {
                    ctx.save();
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';
                    ctx.beginPath();
                    ctx.moveTo(returnRoute[0].x * s, returnRoute[0].z * s);
                    for (let i = 1; i < returnRoute.length; i++) {
                        ctx.lineTo(returnRoute[i].x * s, returnRoute[i].z * s);
                    }
                    ctx.strokeStyle = 'rgba(7, 12, 20, 0.65)';
                    ctx.lineWidth = 5.2;
                    ctx.stroke();
                    ctx.setLineDash([7, 7]);
                    ctx.strokeStyle = '#38bdf8';
                    ctx.lineWidth = 2.6;
                    ctx.stroke();
                    ctx.restore();
                }
            }

            // Real-Time Street-Grid GPS Navigation Route from Player to Active Target
            if (navInfo?.pos) {
                const route = this._computeStreetRoute(snap.pPos, navInfo.pos);
                if (route.length >= 2) {
                    ctx.save();
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';
                    ctx.beginPath();
                    ctx.moveTo(route[0].x * s, route[0].z * s);
                    for (let i = 1; i < route.length; i++) {
                        ctx.lineTo(route[i].x * s, route[i].z * s);
                    }
                    ctx.strokeStyle = 'rgba(7, 12, 20, 0.9)';
                    ctx.lineWidth = 7;
                    ctx.stroke();

                    ctx.strokeStyle = navInfo.color || MAP_PALETTE.gpsRoute;
                    ctx.lineWidth = 3.6;
                    ctx.stroke();

                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.6;
                    ctx.setLineDash([8, 10]);
                    ctx.lineDashOffset = -(performance.now() * 0.04) % 18;
                    ctx.stroke();
                    ctx.setLineDash([]);

                    // Directional chevrons along GPS path segments
                    for (let i = 0; i < route.length - 1; i++) {
                        const ax = route[i].x * s;
                        const az = route[i].z * s;
                        const bx = route[i + 1].x * s;
                        const bz = route[i + 1].z * s;
                        if (Math.hypot(bx - ax, bz - az) < 28) continue;
                        const mx = (ax + bx) * 0.5;
                        const mz = (az + bz) * 0.5;
                        const ang = Math.atan2(bz - az, bx - ax);
                        ctx.save();
                        ctx.translate(mx, mz);
                        ctx.rotate(ang);
                        ctx.fillStyle = '#ffffff';
                        ctx.beginPath();
                        ctx.moveTo(5, 0);
                        ctx.lineTo(-4, -3.5);
                        ctx.lineTo(-4, 3.5);
                        ctx.closePath();
                        ctx.fill();
                        ctx.restore();
                    }
                    ctx.restore();
                }
            }

            if (snap.modeMgr?.mode === 'swag') {
                const m = snap.modeMgr;
                const drawBase = (pos, fill, label, isTarget) => {
                    const bx = pos.x * s;
                    const bz = pos.z * s;
                    if (isTarget) {
                        const pulse = 13 + Math.sin(performance.now() * 0.008) * 3;
                        ctx.strokeStyle = navInfo?.color || '#fbbf24';
                        ctx.lineWidth = 2.6;
                        ctx.beginPath();
                        ctx.arc(bx, bz, pulse, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                    ctx.fillStyle = fill;
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 2.2;
                    ctx.fillRect(bx - 8, bz - 8, 16, 16);
                    ctx.strokeRect(bx - 8, bz - 8, 16, 16);

                    ctx.font = '800 10.5px Inter, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'bottom';
                    ctx.strokeStyle = MAP_PALETTE.labelHalo;
                    ctx.lineWidth = 3.2;
                    ctx.strokeText(label, bx, bz - 14);
                    ctx.fillStyle = isTarget ? (navInfo?.color || '#fbbf24') : '#ffffff';
                    ctx.fillText(label, bx, bz - 14);
                };
                drawBase(m.basePos, '#3b82f6', m.hasSwag ? 'BLUE BASE · DELIVER BRIEFCASE (+1 PT)' : 'BLUE BASE (YOUR HQ)', !!m.hasSwag);
                drawBase(m.redBasePos, '#ef4444', !m.hasSwag ? 'RED BASE · STEAL BRIEFCASE' : 'RED BASE (ENEMY)', !m.hasSwag);
                if (m.blueSwagCarrier && !m.blueSwagCarrier.dead) {
                    const tx = m.blueSwagCarrier.pos.x * s;
                    const tz = m.blueSwagCarrier.pos.z * s;
                    ctx.save();
                    ctx.strokeStyle = '#ef4444';
                    ctx.lineWidth = 2;
                    ctx.setLineDash([5, 4]);
                    ctx.beginPath();
                    ctx.moveTo(snap.pPos.x * s, snap.pPos.z * s);
                    ctx.lineTo(tx, tz);
                    ctx.stroke();
                    ctx.restore();

                    ctx.strokeStyle = '#ef4444';
                    ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    ctx.arc(tx, tz, 9, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.fillStyle = '#facc15';
                    ctx.beginPath();
                    ctx.arc(tx, tz, 5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            for (let i = 0; i < snap.vehicles.length; i++) {
                const v = snap.vehicles[i];
                if (v.destroyed || v.driver === 'player') continue;
                ctx.fillStyle = v.spec.isDanfo ? '#ffc21a' : ((v.aiRole === 'police' || v.aiRole === 'swag_hunter_red') ? '#ef4444' : (v.aiRole === 'swag_hunter_blue' ? '#38bdf8' : '#cbd5e1'));
                ctx.beginPath();
                ctx.arc(v.pos.x * s, v.pos.z * s, v.spec.isDanfo ? 4 : 3, 0, Math.PI * 2);
                ctx.fill();
            }

            // Active Opponents / Allies / Cops on Full City Map
            if (Array.isArray(snap.peds)) {
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                for (let i = 0; i < snap.peds.length; i++) {
                    const p = snap.peds[i];
                    if (p.dead || p.role === 'civilian') continue;
                    const ex = p.pos.x * s;
                    const ez = p.pos.z * s;
                    const isBlue = p.role === 'blue_gang';
                    const isCop = p.role === 'police' || p.role === 'swat';
                    ctx.fillStyle = isBlue ? '#38bdf8' : (isCop ? '#60a5fa' : '#ef4444');
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.6;
                    ctx.beginPath();
                    ctx.arc(ex, ez, (p.role === 'rival' || p.role === 'red_gang') ? 5.2 : 4.4, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();

                    if ((p.role === 'rival' || p.role === 'red_gang' || p.role === 'blue_gang') && p.name) {
                        ctx.font = '700 10px Inter, sans-serif';
                        ctx.strokeStyle = MAP_PALETTE.labelHalo;
                        ctx.lineWidth = 3;
                        ctx.strokeText(p.name, ex, ez - 7);
                        ctx.fillStyle = isBlue ? '#bae6fd' : '#fecaca';
                        ctx.fillText(p.name, ex, ez - 7);
                    }
                }
            }

            // Player Marker + Real-Time "YOU" Callout
            const px = snap.pPos.x * s;
            const pz = snap.pPos.z * s;
            const pPulse = 11 + Math.sin(performance.now() * 0.009) * 2.5;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(px, pz, pPulse, 0, Math.PI * 2);
            ctx.stroke();

            ctx.save();
            ctx.translate(px, pz);
            ctx.rotate(-snap.camYaw);
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#0a1118';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -9);
            ctx.lineTo(7, 7);
            ctx.lineTo(0, 3.5);
            ctx.lineTo(-7, 7);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            ctx.font = '800 10px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.strokeStyle = MAP_PALETTE.labelHalo;
            ctx.lineWidth = 3;
            ctx.strokeText('YOU', px, pz + 11);
            ctx.fillStyle = '#ffffff';
            ctx.fillText('YOU', px, pz + 11);
        }

        ctx.restore();
        ctx.restore();
    }
}
