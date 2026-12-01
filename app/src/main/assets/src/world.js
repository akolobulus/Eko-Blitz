import * as THREE from 'https://esm.sh/three@0.160.0';

export const CITIES = {
    lagos:      { name: 'Lagos (Eko)',      theme: 'sunny',    water: 'river',  allowRain: true,  desc: 'Lagos Lagoon, Third Mainland Bridge, NECOM House, National Theatre & Danfo stops.' },
    freedom:    { name: 'Freedom City',     theme: 'sunny',    water: 'none',   allowRain: true,  desc: 'Sunny metropolis with TBS Independence Arch, National Mosque, Zuma Rock & Danfo lines.' },
    allegro:    { name: 'Allegro City',     theme: 'sunny',    water: 'river',  allowRain: true,  desc: 'Split East/West by a wide river with cable-stayed bridges & speedboats.' },
    corona:     { name: 'Corona City',      theme: 'sunny',    water: 'island', allowRain: true,  desc: 'Sunlit ocean island city with a central penitentiary & harbor dock.' },
    destra:     { name: 'Destra City',      theme: 'sunny',    water: 'none',   allowRain: true,  desc: 'Dense high-rise metropolis with massive traffic & tight alleys.' },
    metropolis: { name: 'Metropolis',       theme: 'neon_day', water: 'none',   allowRain: false, desc: 'Bright daylight neon-trimmed cyberpunk cityscape with towers & billboards.' },
    bigfreeze:  { name: 'The Big Freeze',   theme: 'snow_day', water: 'none',   allowRain: false, desc: 'Sunlit snow-blanketed city with crisp winter streets.' },
    losfrancos: { name: 'Los Francos City', theme: 'snow_day', water: 'frozen', allowRain: false, desc: 'Wintry daylight city featuring a driveable frozen central lake.' },
    dtown:      { name: 'D-Town',           theme: 'snow_day', water: 'none',   allowRain: false, desc: 'Crisp daylight winter industrial town.' },
    urbanshore: { name: 'Urban Shore',      theme: 'sunny',    water: 'river',  allowRain: true,  desc: 'Sunlit canal city with waterways & bridges.' },
    housepark:  { name: 'House Park',       theme: 'sunny',    water: 'none',   allowRain: true,  desc: 'Fast outer-ring highway racing circuit & suburban blocks.' },
    desert:     { name: 'Desert Outpost',   theme: 'desert',   water: 'none',   allowRain: false, desc: 'Arid sunlit desert outpost with military tanks & sand dunes.' },
    islanublar: { name: 'Isla Nublar',      theme: 'tropical', water: 'island', allowRain: true,  desc: 'Jam-packed tropical island city surrounded by turquoise sea.' }
};

class TextureFactory {
    static createBuilding(c1, c2, style = 'grid', isSnow = false, isDesert = false) {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 256;
        const ctx = c.getContext('2d');

        // Base vertical gradient for depth
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, c1);
        grad.addColorStop(1, '#090e1a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 256);

        // Floor separator bands
        const rows = isDesert ? 8 : 16;
        const cols = style === 'curtain' ? 8 : 6;
        const w = 128 / cols;
        const h = 256 / rows;

        for (let r = 0; r < rows; r++) {
            // Subtle architectural ledge every floor
            ctx.fillStyle = 'rgba(255,255,255,0.06)';
            ctx.fillRect(0, r * h, 128, 2);

            for (let col = 0; col < cols; col++) {
                const rand = Math.random();
                if (style === 'curtain') {
                    // Sleek glass curtain wall
                    ctx.fillStyle = rand > 0.25 ? c2 : '#0b1324';
                    ctx.globalAlpha = rand > 0.25 ? (0.45 + Math.random() * 0.45) : 0.9;
                    ctx.fillRect(col * w + 2, r * h + 2, w - 4, h - 4);
                    ctx.globalAlpha = 1;
                    // Glass diagonal reflection highlight
                    ctx.fillStyle = 'rgba(255,255,255,0.14)';
                    ctx.fillRect(col * w + 2, r * h + 3, (w - 4) * 0.35, h - 5);
                } else if (style === 'fins') {
                    // Vertical brutalist concrete fins (classic Lagos Marina style)
                    ctx.fillStyle = rand > 0.38 ? c2 : '#0f172a';
                    ctx.fillRect(col * w + 3, r * h + 3, w - 6, h - 5);
                    ctx.fillStyle = 'rgba(255,255,255,0.12)';
                    ctx.fillRect(col * w, r * h, 3, h);
                } else {
                    // Detailed framed recessed windows
                    ctx.fillStyle = 'rgba(0,0,0,0.38)';
                    ctx.fillRect(col * w + 2, r * h + 2, w - 4, h - 4);
                    ctx.fillStyle = rand > 0.32 ? c2 : '#0b1120';
                    ctx.fillRect(col * w + 3, r * h + 3, w - 6, h - 6);
                    if (rand > 0.65) {
                        ctx.fillStyle = 'rgba(255,255,255,0.22)';
                        ctx.fillRect(col * w + 4, r * h + 4, w - 8, 2);
                    }
                }
            }
        }

        if (isSnow) {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(0, 0, 128, 10);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    static createAsphalt(isSnow = false, isDesert = false) {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = isSnow ? '#334155' : (isDesert ? '#44403c' : '#1b212d');
        ctx.fillRect(0, 0, 256, 256);

        // Subtle asphalt grain
        for (let i = 0; i < 2400; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const v = Math.random() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.12)';
            ctx.fillStyle = v;
            ctx.fillRect(x, y, 2, 2);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(22, 22);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    static createSidewalk(baseHex, isSnow = false) {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, 128, 128);

        ctx.strokeStyle = isSnow ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.32)';
        ctx.lineWidth = 2;
        for (let i = 0; i <= 128; i += 32) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(4, 4);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    static createTurf(isDesert = false, isSnow = false) {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = isDesert ? '#d97706' : (isSnow ? '#eef2f6' : '#15803d');
        ctx.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 650; i++) {
            const x = Math.random() * 128;
            const y = Math.random() * 128;
            ctx.fillStyle = isDesert
                ? (Math.random() > 0.5 ? 'rgba(255,230,180,0.12)' : 'rgba(120,53,15,0.12)')
                : (isSnow ? 'rgba(148,163,184,0.14)' : (Math.random() > 0.5 ? 'rgba(74,222,128,0.18)' : 'rgba(6,78,59,0.22)'));
            ctx.fillRect(x, y, 2, 3);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(4, 4);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    static createBillboard(text, bgHex, fgHex) {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, 512, 128);
        ctx.strokeStyle = fgHex;
        ctx.lineWidth = 8;
        ctx.strokeRect(6, 6, 500, 116);
        ctx.fillStyle = fgHex;
        ctx.font = 'bold 40px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 256, 66);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    static createBusStopSign(stopName) {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 96;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 256, 96);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(0, 0, 256, 30);
        ctx.fillStyle = '#05070e';
        ctx.font = '900 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DANFO BUS STOP', 128, 21);
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(stopName, 128, 68);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    static createNigerianFlag() {
        const c = document.createElement('canvas');
        c.width = 192;
        c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#008751';
        ctx.fillRect(0, 0, 64, 128);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(64, 0, 64, 128);
        ctx.fillStyle = '#008751';
        ctx.fillRect(128, 0, 64, 128);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }
}

export class WorldBuilder {
    constructor(scene) {
        this.scene = scene;
        this.gridCount = 5;
        this.blockSize = 54;
        this.roadWidth = 18;
        this.step = this.blockSize + this.roadWidth;
        this.halfWorld = (this.gridCount * this.step) / 2;

        this.worldGroup = new THREE.Group();
        this.scene.add(this.worldGroup);

        this.cellSize = 24;
        this.spatialGrid = new Map();
        this.colliders = [];
        this.ramps = [];
        this.elevatedZones = [];
        this.roadNodes = [];
        this.waterZones = [];
        this.bridges = [];
        this.props = [];
        this.busStops = [];
        this.landmarks = [];
        this.streets = [];

        this.buildingMaterials = [];
        this.groundMat = null;

        this.dayProgress = 0.28; // Broad Daylight cycle across all cities
        this.dayCycleDuration = 180;
        this.autoWeatherRain = false;
        this.weatherTimer = 36;
        this.rainBlend = 0;

        this.rainSystem = null;
        this.snowSystem = null;
        this.rainCount = 650;
        this.quality = 'medium';
        this.currentCityKey = '';
        this._cityClean = false;
        this._lastEnvGlow = -1;
        this.themePreset = { sky: 0x38bdf8, fog: 0x7dd3fc, sun: 0xffffff, sunInt: 1.45, hemiInt: 1.05, glow: 0.16, isSnow: false, isDesert: false, allowRain: true };
        this._envColors = {
            skyA: new THREE.Color(), skyB: new THREE.Color(),
            fogA: new THREE.Color(), fogB: new THREE.Color(),
            sunA: new THREE.Color(), sunB: new THREE.Color(),
            hSkyA: new THREE.Color(), hSkyB: new THREE.Color(),
            hGndA: new THREE.Color(), hGndB: new THREE.Color(),
            rainSky: new THREE.Color(0x64748b), rainFog: new THREE.Color(0x94a3b8)
        };
        this._navTmp = new THREE.Vector3();

        this._shared = {};
        this._sharedGeoSet = new Set();
        this._sharedMatSet = new Set();
        this._initSharedResources();
        this._setupLights();
        this._buildRainParticles();
    }

    _initSharedResources() {
        this._shared.unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
        this._shared.unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, 12);
        this._shared.dashGeo = new THREE.PlaneGeometry(0.45, 3.8);
        this._shared.dashGeo.rotateX(-Math.PI / 2);
        this._shared.crosswalkGeo = new THREE.PlaneGeometry(1.1, 3.2);
        this._shared.crosswalkGeo.rotateX(-Math.PI / 2);
        // Clean low-profile sidewalk & curb heights so vehicles/peds sit clearly on top
        this._shared.sidewalkGeo = new THREE.BoxGeometry(this.blockSize, 0.16, this.blockSize);
        this._shared.curbGeo = new THREE.BoxGeometry(this.blockSize + 0.7, 0.14, this.blockSize + 0.7);
        this._shared.lampPoleGeo = new THREE.CylinderGeometry(0.12, 0.16, 7.0, 6);
        this._shared.lampBulbGeo = new THREE.SphereGeometry(0.36, 6, 6);
        this._shared.lampGlowGeo = new THREE.CircleGeometry(4.2, 16);
        this._shared.lampGlowGeo.rotateX(-Math.PI / 2);
        this._shared.palmTrunkGeo = new THREE.CylinderGeometry(0.24, 0.36, 5.4, 7);
        this._shared.palmCrownGeo = new THREE.ConeGeometry(2.5, 1.8, 7);
        this._shared.hydrantGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.95, 8);
        this._shared.hydrantCapGeo = new THREE.SphereGeometry(0.26, 6, 6);
        this._shared.barrelGeo = new THREE.CylinderGeometry(0.45, 0.45, 1.25, 10);
        this._shared.barrelBandGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.2, 10);

        this._shared.poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
        this._shared.bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        this._shared.lampGlowMat = new THREE.MeshBasicMaterial({
            color: 0xfef08a,
            transparent: true,
            opacity: 0.14,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        this._shared.palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
        this._shared.palmCrownMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 });
        this._shared.redPropMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
        this._shared.yellowBasicMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        this._shared.whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
        this._shared.concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75 });
        this._shared.darkGlassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.14, metalness: 0.82 });
        this._shared.cyanGlassMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.16, metalness: 0.74, emissive: 0x0369a1, emissiveIntensity: 0.35 });
        this._shared.goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.78, roughness: 0.22 });
        this._shared.greenMat = new THREE.MeshStandardMaterial({ color: 0x008751, roughness: 0.6 });
        this._shared.crateMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
        this._shared.blueShelterMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.3 });
        this._shared.flagTex = TextureFactory.createNigerianFlag();
        this._shared.flagMat = new THREE.MeshStandardMaterial({ map: this._shared.flagTex, side: THREE.DoubleSide });

        // Procedural Gable Roof Geometry for Stylized Market Stalls
        const gableShape = new THREE.Shape();
        gableShape.moveTo(-4.4, 0);
        gableShape.lineTo(0, 1.85);
        gableShape.lineTo(4.4, 0);
        gableShape.closePath();
        this._shared.gableRoofGeo = new THREE.ExtrudeGeometry(gableShape, { steps: 1, depth: 7.4, bevelEnabled: false });
        this._shared.gableRoofGeo.center();

        // Market Umbrella & Octagonal Tower Primitives
        this._shared.umbrellaGeo = new THREE.ConeGeometry(2.3, 1.1, 8);
        this._shared.octTowerGeo = new THREE.CylinderGeometry(1, 1, 1, 8);
        this._shared.marketCanopyMats = [0x008751, 0xdc2626, 0xfacc15, 0x2563eb, 0xea580c].map(
            c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.12 })
        );

        Object.values(this._shared).forEach(v => {
            if (v && v.isBufferGeometry) this._sharedGeoSet.add(v);
            else if (v && v.isMaterial) this._sharedMatSet.add(v);
            else if (Array.isArray(v)) v.forEach(m => { if (m && m.isMaterial) this._sharedMatSet.add(m); });
        });
    }

    _setupLights() {
        this.hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 0.95);
        this.scene.add(this.hemiLight);

        this.sunLight = new THREE.DirectionalLight(0xffffff, 1.35);
        this.sunLight.position.set(120, 190, 95);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.set(512, 512);
        const d = 145;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.sunLight.shadow.camera.near = 10;
        this.sunLight.shadow.camera.far = 420;
        this.sunLight.shadow.bias = -0.0005;
        this.scene.add(this.sunLight);
        this.scene.add(this.sunLight.target);

        // Procedural Sky Gradient Dome for richer atmospheric horizon-to-zenith depth
        const skyGeo = new THREE.SphereGeometry(460, 18, 12);
        this.skyDomeMat = new THREE.ShaderMaterial({
            side: THREE.BackSide,
            depthWrite: false,
            fog: false,
            uniforms: {
                uTopColor: { value: new THREE.Color(0x2c568c) },
                uBottomColor: { value: new THREE.Color(0xdcc5ae) }
            },
            vertexShader: `
                varying vec3 vWorldPos;
                void main() {
                    vec4 wp = modelMatrix * vec4(position, 1.0);
                    vWorldPos = wp.xyz;
                    gl_Position = projectionMatrix * viewMatrix * wp;
                }
            `,
            fragmentShader: `
                uniform vec3 uTopColor;
                uniform vec3 uBottomColor;
                varying vec3 vWorldPos;
                void main() {
                    float h = normalize(vWorldPos).y;
                    float t = pow(clamp(h, 0.0, 1.0), 0.55);
                    gl_FragColor = vec4(mix(uBottomColor, uTopColor, t), 1.0);
                }
            `
        });
        this.skyDome = new THREE.Mesh(skyGeo, this.skyDomeMat);
        this.scene.add(this.skyDome);
    }

    _buildRainParticles() {
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(this.rainCount * 3);
        for (let i = 0; i < this.rainCount; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 160;
            pos[i * 3 + 1] = Math.random() * 60;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 160;
        }
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        this.rainSystem = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.36, transparent: true, opacity: 0.65 }));
        this.rainSystem.visible = false;
        this.scene.add(this.rainSystem);
    }

    _registerCollider(box) {
        this.colliders.push(box);
        const minCX = Math.floor(box.minX / this.cellSize);
        const maxCX = Math.floor(box.maxX / this.cellSize);
        const minCZ = Math.floor(box.minZ / this.cellSize);
        const maxCZ = Math.floor(box.maxZ / this.cellSize);

        for (let cx = minCX; cx <= maxCX; cx++) {
            for (let cz = minCZ; cz <= maxCZ; cz++) {
                const key = `${cx},${cz}`;
                let bucket = this.spatialGrid.get(key);
                if (!bucket) {
                    bucket = [];
                    this.spatialGrid.set(key, bucket);
                }
                bucket.push(box);
            }
        }
    }

    resolveCircleCollision(pos, radius, outNormal = null) {
        let hit = false;
        const minCX = Math.floor((pos.x - radius) / this.cellSize);
        const maxCX = Math.floor((pos.x + radius) / this.cellSize);
        const minCZ = Math.floor((pos.z - radius) / this.cellSize);
        const maxCZ = Math.floor((pos.z + radius) / this.cellSize);

        for (let cx = minCX; cx <= maxCX; cx++) {
            for (let cz = minCZ; cz <= maxCZ; cz++) {
                const bucket = this.spatialGrid.get(`${cx},${cz}`);
                if (!bucket) continue;
                for (let i = 0; i < bucket.length; i++) {
                    const b = bucket[i];
                    if (pos.y > b.height) continue;
                    const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
                    const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
                    const dx = pos.x - closestX;
                    const dz = pos.z - closestZ;
                    const dSq = dx * dx + dz * dz;
                    if (dSq < radius * radius) {
                        hit = true;
                        const d = Math.sqrt(dSq) || 0.001;
                        const ov = radius - d;
                        const nx = dx / d;
                        const nz = dz / d;
                        pos.x += nx * ov;
                        pos.z += nz * ov;
                        if (outNormal) {
                            outNormal.set(nx, 0, nz);
                        }
                    }
                }
            }
        }

        const maxB = this.halfWorld + 30;
        if (pos.x < -maxB) { pos.x = -maxB; hit = true; if (outNormal) outNormal.set(1, 0, 0); }
        if (pos.x > maxB)  { pos.x = maxB;  hit = true; if (outNormal) outNormal.set(-1, 0, 0); }
        if (pos.z < -maxB) { pos.z = -maxB; hit = true; if (outNormal) outNormal.set(0, 0, 1); }
        if (pos.z > maxB)  { pos.z = maxB;  hit = true; if (outNormal) outNormal.set(0, 0, -1); }
        return hit;
    }

    isPointInsideCollider(x, y, z, pad = 0.25) {
        const minCX = Math.floor((x - pad) / this.cellSize);
        const maxCX = Math.floor((x + pad) / this.cellSize);
        const minCZ = Math.floor((z - pad) / this.cellSize);
        const maxCZ = Math.floor((z + pad) / this.cellSize);
        for (let cx = minCX; cx <= maxCX; cx++) {
            for (let cz = minCZ; cz <= maxCZ; cz++) {
                const bucket = this.spatialGrid.get(`${cx},${cz}`);
                if (!bucket) continue;
                for (let i = 0; i < bucket.length; i++) {
                    const b = bucket[i];
                    if (y > b.height) continue;
                    if (x >= b.minX - pad && x <= b.maxX + pad && z >= b.minZ - pad && z <= b.maxZ + pad) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    isNearCover(pos, radius = 1.9) {
        const minCX = Math.floor((pos.x - radius) / this.cellSize);
        const maxCX = Math.floor((pos.x + radius) / this.cellSize);
        const minCZ = Math.floor((pos.z - radius) / this.cellSize);
        const maxCZ = Math.floor((pos.z + radius) / this.cellSize);
        const rSq = radius * radius;
        for (let cx = minCX; cx <= maxCX; cx++) {
            for (let cz = minCZ; cz <= maxCZ; cz++) {
                const bucket = this.spatialGrid.get(`${cx},${cz}`);
                if (!bucket) continue;
                for (let i = 0; i < bucket.length; i++) {
                    const b = bucket[i];
                    if (pos.y > b.height) continue;
                    const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
                    const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
                    const dx = pos.x - closestX;
                    const dz = pos.z - closestZ;
                    if (dx * dx + dz * dz <= rSq) return true;
                }
            }
        }
        return false;
    }

    hasLineOfSight(ax, ay, az, bx, by, bz) {
        const dx = bx - ax;
        const dy = by - ay;
        const dz = bz - az;
        const dist = Math.hypot(dx, dy, dz);
        const steps = Math.max(2, Math.min(18, Math.ceil(dist / 4)));
        for (let s = 1; s < steps; s++) {
            const t = s / steps;
            if (this.isPointInsideCollider(ax + dx * t, ay + dy * t, az + dz * t, 0.15)) {
                return false;
            }
        }
        return true;
    }

    getSurfaceElevation(x, z) {
        let maxY = 0;
        for (let i = 0; i < this.ramps.length; i++) {
            const r = this.ramps[i];
            if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
                const ry = Math.max(0, Math.min(r.height, ((r.maxZ - z) / r.length) * r.height));
                if (ry > maxY) maxY = ry;
            }
        }
        for (let i = 0; i < this.bridges.length; i++) {
            const b = this.bridges[i];
            if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
                const edgeDist = Math.min(x - b.minX, b.maxX - x);
                const rampFrac = Math.min(1, Math.max(0, edgeDist / 4.5));
                const by = 1.40 * rampFrac;
                if (by > maxY) maxY = by;
            }
        }
        for (let i = 0; i < this.elevatedZones.length; i++) {
            const ez = this.elevatedZones[i];
            if (x >= ez.minX && x <= ez.maxX && z >= ez.minZ && z <= ez.maxZ) {
                if (ez.topY > maxY) maxY = ez.topY;
            }
        }
        return maxY;
    }

    getRampElevation(x, z) {
        return this.getSurfaceElevation(x, z);
    }

    isInWater(x, z) {
        for (let i = 0; i < this.bridges.length; i++) {
            const b = this.bridges[i];
            if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) return false;
        }
        for (let i = 0; i < this.waterZones.length; i++) {
            const w = this.waterZones[i];
            if (!w.frozen && x >= w.minX && x <= w.maxX && z >= w.minZ && z <= w.maxZ) return true;
        }
        return false;
    }

    getNavTarget(fromPos, toPos) {
        if (!fromPos || !toPos) return toPos;
        const hasRiver = this.bridges.length > 0
            && this.waterZones.some(w => !w.frozen && w.minX < 0 && w.maxX > 0);
        if (!hasRiver) return toPos;

        const crossingBanks = (fromPos.x < -14 && toPos.x > 14) || (fromPos.x > 14 && toPos.x < -14);
        const nearRiver = Math.abs(fromPos.x) <= 18 && ((fromPos.x <= 0 && toPos.x > 14) || (fromPos.x >= 0 && toPos.x < -14));
        if (!crossingBanks && !nearRiver) return toPos;

        let bestBz = 0;
        let bestCost = Infinity;
        for (let i = 0; i < this.bridges.length; i++) {
            const b = this.bridges[i];
            const bz = (b.minZ + b.maxZ) * 0.5;
            const cost = Math.abs(fromPos.z - bz) + Math.abs(toPos.z - bz);
            if (cost < bestCost) {
                bestCost = cost;
                bestBz = bz;
            }
        }

        const exitX = toPos.x > 0 ? 28 : -28;
        if (Math.abs(fromPos.x) <= 20) {
            this._navTmp.set(exitX, toPos.y || 0, bestBz);
            return this._navTmp;
        }
        if (Math.abs(fromPos.z - bestBz) > 6.5) {
            const entryX = fromPos.x < 0 ? -28 : 28;
            this._navTmp.set(entryX, fromPos.y || 0, bestBz);
            return this._navTmp;
        }
        this._navTmp.set(exitX, toPos.y || 0, bestBz);
        return this._navTmp;
    }

    _disposeWorldGroup() {
        this.worldGroup.traverse(obj => {
            if (obj.geometry && !this._sharedGeoSet.has(obj.geometry)) {
                obj.geometry.dispose();
            }
            if (obj.material) {
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                for (let i = 0; i < mats.length; i++) {
                    const m = mats[i];
                    if (m && !this._sharedMatSet.has(m)) {
                        if (m.map && m.map !== this._shared.flagTex) m.map.dispose();
                        if (m.emissiveMap) m.emissiveMap.dispose();
                        m.dispose();
                    }
                }
            }
        });
        while (this.worldGroup.children.length > 0) {
            this.worldGroup.remove(this.worldGroup.children[0]);
        }
    }

    buildCity(cityKey = 'freedom') {
        this.currentCityKey = cityKey;
        this._cityClean = true;
        this._lastEnvGlow = -1;
        const cfg = CITIES[cityKey] || CITIES.freedom;

        this._disposeWorldGroup();
        this.spatialGrid.clear();
        this.colliders.length = 0;
        this.ramps.length = 0;
        this.elevatedZones.length = 0;
        this.roadNodes.length = 0;
        this.waterZones.length = 0;
        this.bridges.length = 0;
        this.props.length = 0;
        this.busStops.length = 0;
        this.landmarks.length = 0;
        this.streets.length = 0;
        this.buildingMaterials.length = 0;
        this.snowSystem = null;

        let sky = 0x38bdf8, fog = 0xc6dcf2, sun = 0xfff5e8, sunInt = 1.48, hemiInt = 1.05;
        let groundCol = 0xffffff, sidewalkHex = '#64748b';
        let isSnow = false, isDesert = false, isNeon = false;
        const allowRain = cfg.allowRain !== false;
        this.dayProgress = 0.28; // Broad Daylight in every city

        if (cfg.theme === 'neon_day') {
            sky = 0x38bdf8; fog = 0xc6dcf2; sun = 0xfff8f0; sunInt = 1.45; hemiInt = 1.05; isNeon = true;
        } else if (cfg.theme === 'snow_day') {
            sky = 0xbae6fd; fog = 0xe0f2fe; sun = 0xffffff; sunInt = 1.45; hemiInt = 1.05; sidewalkHex = '#f1f5f9'; isSnow = true;
        } else if (cfg.theme === 'desert') {
            sky = 0x7dd3fc; fog = 0xfef3c7; sun = 0xfffbeb; sunInt = 1.50; hemiInt = 1.06; sidewalkHex = '#d97706'; isDesert = true;
        } else if (cfg.theme === 'tropical') {
            sky = 0x22b8f5; fog = 0xbfeaff; sun = 0xffffff; sunInt = 1.48; hemiInt = 1.06; sidewalkHex = '#fde68a';
        }

        this.autoWeatherRain = false;
        this.rainBlend = 0;
        this.weatherTimer = allowRain ? (28 + Math.random() * 20) : 9999;
        this.themePreset = { sky, fog, sun, sunInt, hemiInt, glow: isNeon ? 0.24 : 0.14, isSnow, isDesert, allowRain };

        // Named Street Grid Metadata for Street-Corner Signs & Interactive Atlas Map
        const nsNames = (cityKey === 'lagos' || cityKey === 'freedom')
            ? ['Nnamdi Azikiwe St', 'Marina Rd', 'Ikorodu Rd', 'Herbert Macaulay Way', 'Ahmadu Bello Way', 'Adetokunbo Ademola']
            : ['West Ave', 'Broad St', 'Park Ave', 'Central Blvd', 'Lexington Ave', 'East Pkwy'];
        const ewNames = (cityKey === 'lagos' || cityKey === 'freedom')
            ? ['Allen Ave', 'Oshodi Expwy', 'Broad St', 'Ozumba Mbadiwe', 'Adeola Odeku St', 'Lekki-Epe Expwy']
            : ['North Ring Rd', '42nd St', 'Market St', '34th St', 'Canal St', 'Harbor Blvd'];

        for (let ix = 0; ix <= this.gridCount; ix++) {
            const rx = -this.halfWorld + ix * this.step;
            if (cfg.water === 'river' && Math.abs(rx) < 14) continue;
            this.streets.push({ axis: 'ns', coord: rx, name: nsNames[ix % nsNames.length] });
        }
        for (let iz = 0; iz <= this.gridCount; iz++) {
            const rz = -this.halfWorld + iz * this.step;
            this.streets.push({ axis: 'ew', coord: rz, name: ewNames[iz % ewNames.length] });
        }

        // Textured Asphalt Ground
        const totalSize = this.gridCount * this.step + 220;
        const asphaltTex = TextureFactory.createAsphalt(isSnow, isDesert);
        this.groundMat = new THREE.MeshStandardMaterial({
            map: asphaltTex,
            color: groundCol,
            roughness: isSnow ? 0.38 : 0.82,
            metalness: 0.08
        });
        const ground = new THREE.Mesh(new THREE.PlaneGeometry(totalSize, totalSize), this.groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.worldGroup.add(ground);

        // Water Features + Procedural Third Mainland / Lekki-Ikoyi Viaduct & Cable-Stayed Bridge
        if (cfg.water === 'river') {
            const riverW = 26;
            const waterMesh = new THREE.Mesh(
                new THREE.PlaneGeometry(riverW, totalSize),
                new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.12, metalness: 0.65 })
            );
            waterMesh.rotation.x = -Math.PI / 2;
            waterMesh.position.y = 0.08;
            this.worldGroup.add(waterMesh);
            this.waterZones.push({ minX: -riverW / 2, maxX: riverW / 2, minZ: -totalSize / 2, maxZ: totalSize / 2, frozen: false });

            [-this.step * 2, 0, this.step * 2].forEach(bz => {
                this._generateThirdMainlandBridge(0, bz, riverW + 8, bz === 0);
                this.bridges.push({ minX: -riverW / 2 - 4, maxX: riverW / 2 + 4, minZ: bz - 8, maxZ: bz + 8 });
            });
        } else if (cfg.water === 'island') {
            const ocean = new THREE.Mesh(
                new THREE.PlaneGeometry(totalSize + 240, totalSize + 240),
                new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.12, metalness: 0.6 })
            );
            ocean.rotation.x = -Math.PI / 2;
            ocean.position.y = -0.05;
            this.worldGroup.add(ocean);

            const bound = this.halfWorld + 12;
            this.waterZones.push({ minX: -400, maxX: -bound, minZ: -400, maxZ: 400, frozen: false });
            this.waterZones.push({ minX: bound, maxX: 400, minZ: -400, maxZ: 400, frozen: false });
            this.waterZones.push({ minX: -400, maxX: 400, minZ: -400, maxZ: -bound, frozen: false });
            this.waterZones.push({ minX: -400, maxX: 400, minZ: bound, maxZ: 400, frozen: false });

            const dock = new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 42), new THREE.MeshStandardMaterial({ color: 0x78350f }));
            dock.position.set(0, 0.6, bound + 16);
            this.worldGroup.add(dock);
            this.bridges.push({ minX: -8, maxX: 8, minZ: bound - 4, maxZ: bound + 38 });
        }

        // Road Grid, Instanced Dashes & Instanced Crosswalks
        const dashMat = new THREE.MeshBasicMaterial({ color: isSnow ? 0x38bdf8 : 0xfbbf24 });
        const crosswalkMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
        const dashTransforms = [];
        const cwTransforms = [];
        const palmPositions = [];
        const lampGlowPositions = [];

        for (let ix = 0; ix <= this.gridCount; ix++) {
            const rx = -this.halfWorld + ix * this.step;
            for (let iz = 0; iz <= this.gridCount; iz++) {
                const rz = -this.halfWorld + iz * this.step;
                if (cfg.water === 'river' && Math.abs(rx) < 14) continue;
                this.roadNodes.push(new THREE.Vector3(rx, 0, rz));
            }
        }

        for (let ix = 0; ix <= this.gridCount; ix++) {
            const rx = -this.halfWorld + ix * this.step;
            if (cfg.water === 'river' && Math.abs(rx) < 14) continue;
            for (let z = -this.halfWorld; z <= this.halfWorld; z += 9) {
                dashTransforms.push({ x: rx - 0.38, z, rotY: 0 }, { x: rx + 0.38, z, rotY: 0 });
            }
        }
        for (let iz = 0; iz <= this.gridCount; iz++) {
            const rz = -this.halfWorld + iz * this.step;
            for (let x = -this.halfWorld; x <= this.halfWorld; x += 9) {
                if (cfg.water === 'river' && Math.abs(x) < 14) continue;
                dashTransforms.push({ x, z: rz - 0.38, rotY: Math.PI / 2 }, { x, z: rz + 0.38, rotY: Math.PI / 2 });
            }
        }
        if (cfg.water === 'river') {
            [-this.step * 2, 0, this.step * 2].forEach(bz => {
                for (let x = -34; x <= 34; x += 7) {
                    if (Math.abs(x) <= 17) continue;
                    dashTransforms.push({ x, z: bz - 0.38, rotY: Math.PI / 2 }, { x, z: bz + 0.38, rotY: Math.PI / 2 });
                }
            });
        }

        // Textured Sidewalk & Architectural Building Materials
        const sidewalkTex = TextureFactory.createSidewalk(sidewalkHex, isSnow);
        const sidewalkMat = new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.8 });
        const curbMat = new THREE.MeshStandardMaterial({ color: isSnow ? 0xcbd5e1 : 0x334155, roughness: 0.75 });
        const startOffset = -((this.gridCount - 1) * this.step) / 2;

        const palettes = isNeon
            ? [
                ['#0f172a', '#22d3ee', 'curtain'],
                ['#1e1b4b', '#f472b6', 'grid'],
                ['#172554', '#facc15', 'fins']
            ]
            : (isDesert
                ? [
                    ['#92400e', '#fef08a', 'grid'],
                    ['#78350f', '#fb923c', 'fins'],
                    ['#b45309', '#fef9c3', 'grid']
                ]
                : [
                    ['#1e293b', '#fef08a', 'curtain'],
                    ['#334155', '#38bdf8', 'fins'],
                    ['#27272a', '#fb923c', 'grid'],
                    ['#0f172a', '#a5f3fc', 'curtain']
                ]);

        const sharedBldgThemes = palettes.map(([c1, c2, style]) => {
            const tex = TextureFactory.createBuilding(c1, c2, style, isSnow, isDesert);
            const mat = new THREE.MeshStandardMaterial({
                map: tex,
                emissiveMap: tex,
                emissive: new THREE.Color(0xffffff),
                emissiveIntensity: this.themePreset.glow,
                roughness: style === 'curtain' ? 0.25 : 0.55,
                metalness: style === 'curtain' ? 0.45 : 0.15
            });
            this.buildingMaterials.push(mat);
            return {
                mat,
                podiumMat: new THREE.MeshStandardMaterial({ color: c1, roughness: 0.65, metalness: 0.2 }),
                trimMat: new THREE.MeshBasicMaterial({ color: c2 }),
                accent: c2
            };
        });

        const slogans = cityKey === 'lagos'
            ? ['EKO FOR SHOW', 'DANFO EXPRESS', 'NAIJA FUEL', 'CHILLI SUYA', 'MARINA TOWERS', 'LAGOS 24/7']
            : ['EKO BLITZ', 'EKO FOR SHOW', 'X550R TURBO', 'DANFO TRANSIT', 'ROCKET LABS', 'NAIJA PRIDE'];

        const stopNames = ['OSHODI', 'OJUELEGBA', 'CMS MARINA', 'YABA TECH', 'IKEJA', 'VICTORIA ISL', 'SURULERE', 'LEKKI GATE'];
        let stopCounter = 0;

        for (let gx = 0; gx < this.gridCount; gx++) {
            for (let gz = 0; gz < this.gridCount; gz++) {
                const cx = startOffset + gx * this.step;
                const cz = startOffset + gz * this.step;
                if (cfg.water === 'river' && Math.abs(cx) < 28) continue;

                const curb = new THREE.Mesh(this._shared.curbGeo, curbMat);
                curb.position.set(cx, 0.07, cz);
                curb.receiveShadow = true;
                this.worldGroup.add(curb);

                const sw = new THREE.Mesh(this._shared.sidewalkGeo, sidewalkMat);
                sw.position.set(cx, 0.08, cz);
                sw.receiveShadow = true;
                this.worldGroup.add(sw);

                const halfB = this.blockSize * 0.5;
                this.elevatedZones.push({ minX: cx - halfB, maxX: cx + halfB, minZ: cz - halfB, maxZ: cz + halfB, topY: 0.16 });

                const co = this.blockSize * 0.46;
                this.spawnProp('lamp', cx - co, cz - co);
                this.spawnProp('lamp', cx + co, cz + co);
                lampGlowPositions.push({ x: cx - co, z: cz - co }, { x: cx + co, z: cz + co });
                if ((gx + gz) % 2 === 0) {
                    this.spawnProp('barrel', cx - co + 2, cz + co - 3);
                } else {
                    this.spawnProp('hydrant', cx + co, cz - co + 3);
                }

                if (!isSnow && !isDesert && (gx + gz) % 2 === 0) {
                    palmPositions.push({ x: cx - co + 1.5, z: cz + co - 1.5 });
                }

                // Zebra Crosswalk strips near block edges
                if ((gx + gz) % 2 === 1) {
                    for (let cw = -2; cw <= 2; cw++) {
                        cwTransforms.push({ x: cx + cw * 2.4, z: cz + this.blockSize * 0.5 + 3.2 });
                    }
                }

                // Lagos Danfo Bus Stops placed cleanly along avenue blocks
                if (((gx === 0 || gx === 2 || gx === 4) && (gz === 1 || gz === 3)) || (gx === 1 && gz === 0) || (gx === 3 && gz === 4)) {
                    const stopName = stopNames[stopCounter % stopNames.length];
                    stopCounter++;
                    const sideSign = gz % 2 === 0 ? 1 : -1;
                    this._createBusStop(cx, cz + sideSign * (this.blockSize * 0.5 - 1.2), sideSign, stopName);
                }

                // Landmark Block Assignments (Procedural Nigerian Landmarks!)
                if (gx === 2 && gz === 2) {
                    if (cfg.water === 'frozen') {
                        const ice = new THREE.Mesh(
                            this._shared.unitBoxGeo,
                            new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.08, metalness: 0.3 })
                        );
                        ice.scale.set(this.blockSize - 4, 0.20, this.blockSize - 4);
                        ice.position.set(cx, 0.10, cz);
                        this.worldGroup.add(ice);
                        this.elevatedZones.push({ minX: cx - halfB + 2, maxX: cx + halfB - 2, minZ: cz - halfB + 2, maxZ: cz + halfB - 2, topY: 0.20 });
                        this.landmarks.push({ id: 'lake', name: 'Frozen Central Lake', sub: 'Civic Plaza · Center', x: cx, z: cz + 26, heading: 0, radius: 26 });
                    } else if (cityKey === 'corona') {
                        const wall = new THREE.Mesh(
                            this._shared.unitBoxGeo,
                            new THREE.MeshStandardMaterial({ color: 0x475569 })
                        );
                        wall.scale.set(this.blockSize - 8, 6, this.blockSize - 8);
                        wall.position.set(cx, 3, cz);
                        wall.castShadow = true;
                        this.worldGroup.add(wall);
                        this._registerCollider({ minX: cx - 22, maxX: cx + 22, minZ: cz - 22, maxZ: cz + 22, height: 6 });
                        this.landmarks.push({ id: 'penitentiary', name: 'Corona Penitentiary', sub: 'Central Maximum Security', x: cx, z: cz + 28, heading: 0, radius: 26 });
                    } else {
                        this._buildTBSIndependencePark(cx, cz, isDesert, isSnow);
                        this.landmarks.push({ id: 'tbs', name: 'TBS Independence Park', sub: 'Tafawa Balewa Square · Marina', x: cx, z: cz + 26, heading: 0, radius: 28 });
                    }
                    continue;
                }

                // National Theatre Nigeria (Block 1, 1)
                if (gx === 1 && gz === 1) {
                    this._generateNationalTheatre(cx, cz);
                    this.landmarks.push({ id: 'theatre', name: 'National Theatre', sub: 'Iganmu · Arts Complex', x: cx, z: cz + 28, heading: 0, radius: 26 });
                    continue;
                }

                // NECOM House Marina (Block 3, 2)
                if (gx === 3 && gz === 2) {
                    this._generateNecomHouse(cx, cz, sharedBldgThemes[0]);
                    this.landmarks.push({ id: 'necom', name: 'NECOM House', sub: 'Marina · Telecom Spire', x: cx, z: cz + 28, heading: 0, radius: 24 });
                    continue;
                }

                // National Mosque Golden Dome & Minarets (Block 0, 2)
                if (gx === 0 && gz === 2) {
                    this._buildNationalMosque(cx, cz);
                    this.landmarks.push({ id: 'mosque', name: 'National Mosque', sub: 'Golden Dome · Central', x: cx, z: cz + 28, heading: 0, radius: 24 });
                    continue;
                }

                // Civic Centre & Civic Towers Victoria Island (Block 4, 4)
                if (gx === 4 && gz === 4) {
                    this._generateCivicCentreTowers(cx, cz, sharedBldgThemes[1]);
                    this.landmarks.push({ id: 'civic', name: 'Civic Centre Towers', sub: 'Ozumba Mbadiwe · Victoria Island', x: cx, z: cz + 28, heading: 0, radius: 28 });
                    continue;
                }

                // Balogun / Oshodi Stylized Market Districts (Blocks (4,0), (0,1), (1,4), (3,0))
                if ((gx === 4 && gz === 0) || (gx === 0 && gz === 1) || (gx === 1 && gz === 4) || (gx === 3 && gz === 0)) {
                    const mNames = ['BALOGUN MARKET', 'OSHODI MARKET', 'YABA TECH HUB', 'MILE 12 PLAZA'];
                    const mIdx = (gx + gz) % mNames.length;
                    const label = mNames[mIdx];
                    this._generateStylizedMarket(cx, cz, label, gx === 4 && gz === 0);
                    this.landmarks.push({
                        id: `market_${gx}_${gz}`,
                        name: gx === 4 && gz === 0 ? 'Balogun Market & Zuma Rock' : label.replace(/\b\w+/g, w => w[0] + w.slice(1).toLowerCase()),
                        sub: gx === 4 && gz === 0 ? 'Lagos Island · Trade Hub' : 'Market District',
                        x: cx,
                        z: cz + 28,
                        heading: 0,
                        radius: 26
                    });
                    continue;
                }

                // Stunt Ramp Blocks
                if ((gx === 1 && gz === 3) || (gx === 3 && gz === 1)) {
                    this.createStuntRamp(cx, cz, 8, 4.2, 16);
                    this.landmarks.push({ id: `ramp_${gx}_${gz}`, name: 'Eko Blitz Stunt Park', sub: 'High-Air Launch Zone', x: cx, z: cz + 24, heading: 0, radius: 22 });
                    continue;
                }

                // Stylized District Architecture Generator (replaces generic plain boxes)
                this._populateDistrictBlock(cx, cz, gx, gz, sharedBldgThemes, slogans, isNeon, isDesert);
            }
        }

        if (cfg.water === 'river') {
            this.landmarks.push({ id: 'bridge', name: 'Third Mainland Bridge', sub: 'Lagos Lagoon · Cable Span', x: 0, z: 0, heading: Math.PI / 2, radius: 28 });
        }

        // Batch static dashes, crosswalks, lamp ground pools, and palm trees via InstancedMesh
        const dummy = new THREE.Object3D();
        if (dashTransforms.length > 0) {
            const dashInst = new THREE.InstancedMesh(this._shared.dashGeo, dashMat, dashTransforms.length);
            for (let i = 0; i < dashTransforms.length; i++) {
                dummy.position.set(dashTransforms[i].x, 0.03, dashTransforms[i].z);
                dummy.rotation.set(0, dashTransforms[i].rotY, 0);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                dashInst.setMatrixAt(i, dummy.matrix);
            }
            dashInst.instanceMatrix.needsUpdate = true;
            this.worldGroup.add(dashInst);
        }
        if (cwTransforms.length > 0) {
            const cwInst = new THREE.InstancedMesh(this._shared.crosswalkGeo, crosswalkMat, cwTransforms.length);
            for (let i = 0; i < cwTransforms.length; i++) {
                dummy.position.set(cwTransforms[i].x, 0.035, cwTransforms[i].z);
                dummy.rotation.set(0, 0, 0);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                cwInst.setMatrixAt(i, dummy.matrix);
            }
            cwInst.instanceMatrix.needsUpdate = true;
            this.worldGroup.add(cwInst);
        }
        if (lampGlowPositions.length > 0) {
            const glowInst = new THREE.InstancedMesh(this._shared.lampGlowGeo, this._shared.lampGlowMat, lampGlowPositions.length);
            for (let i = 0; i < lampGlowPositions.length; i++) {
                dummy.position.set(lampGlowPositions[i].x, 0.17, lampGlowPositions[i].z);
                dummy.rotation.set(0, 0, 0);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                glowInst.setMatrixAt(i, dummy.matrix);
            }
            glowInst.instanceMatrix.needsUpdate = true;
            this.worldGroup.add(glowInst);
        }
        if (palmPositions.length > 0) {
            const trunkInst = new THREE.InstancedMesh(this._shared.palmTrunkGeo, this._shared.palmTrunkMat, palmPositions.length);
            const crownInst = new THREE.InstancedMesh(this._shared.palmCrownGeo, this._shared.palmCrownMat, palmPositions.length);
            trunkInst.castShadow = true;
            crownInst.castShadow = true;
            for (let i = 0; i < palmPositions.length; i++) {
                const p = palmPositions[i];
                dummy.position.set(p.x, 2.86, p.z);
                dummy.rotation.set(0, i * 0.7, 0);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                trunkInst.setMatrixAt(i, dummy.matrix);

                dummy.position.set(p.x, 5.9, p.z);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                crownInst.setMatrixAt(i, dummy.matrix);
            }
            trunkInst.instanceMatrix.needsUpdate = true;
            crownInst.instanceMatrix.needsUpdate = true;
            this.worldGroup.add(trunkInst, crownInst);
        }

        // Snowfall Particle Field for Winter Maps
        if (isSnow) {
            const count = 1200;
            const geo = new THREE.BufferGeometry();
            const pos = new Float32Array(count * 3);
            for (let i = 0; i < count; i++) {
                pos[i * 3] = (Math.random() - 0.5) * 180;
                pos[i * 3 + 1] = Math.random() * 60;
                pos[i * 3 + 2] = (Math.random() - 0.5) * 180;
            }
            geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
            this.snowSystem = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.45 }));
            this.worldGroup.add(this.snowSystem);
        }

        this.applyEnvironment();
    }

    // ------------------------------------------------------------------------
    // PROCEDURAL LANDMARK & DISTRICT GEOMETRY GENERATORS
    // ------------------------------------------------------------------------
    _generateThirdMainlandBridge(bx, bz, spanWidth, isMainCableSpan) {
        // Elevated Concrete Viaduct Deck + Underwater Support Piers
        const deckMat = this._shared.concreteMat;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(spanWidth, 1.35, 16.4), deckMat);
        deck.position.set(bx, 0.72, bz);
        deck.receiveShadow = true;
        deck.castShadow = true;
        this.worldGroup.add(deck);

        // Submerged Lagoon Concrete Support Piers & Pile Caps
        [-10, 0, 10].forEach(px => {
            [-5.6, 5.6].forEach(pz => {
                const pier = new THREE.Mesh(this._shared.unitCylGeo, this._shared.whiteMat);
                pier.scale.set(1.1, 2.2, 1.1);
                pier.position.set(bx + px, -0.3, bz + pz);
                this.worldGroup.add(pier);
            });
        });

        // Concrete Jersey Barriers & Side Guardrails
        [-7.6, 7.6].forEach(rz => {
            const rail = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
            rail.scale.set(spanWidth, 0.95, 0.5);
            rail.position.set(bx, 1.75, bz + rz);
            this.worldGroup.add(rail);
        });

        // Viaduct Highway Streetlight Arches
        [-11, 11].forEach(lx => {
            const post = new THREE.Mesh(this._shared.unitCylGeo, this._shared.poleMat);
            post.scale.set(0.16, 7.5, 0.16);
            post.position.set(bx + lx, 4.8, bz - 7.3);
            this.worldGroup.add(post);

            const arm = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.poleMat);
            arm.scale.set(0.18, 0.18, 3.2);
            arm.position.set(bx + lx, 8.5, bz - 5.9);
            this.worldGroup.add(arm);

            const lamp = new THREE.Mesh(this._shared.lampBulbGeo, this._shared.bulbMat);
            lamp.position.set(bx + lx, 8.35, bz - 4.4);
            this.worldGroup.add(lamp);
        });

        if (!isMainCableSpan) return;

        // Sculpted A-Frame Cable-Stayed Pylon (Third Mainland / Lekki-Ikoyi Signature Span)
        const pylonMat = this._shared.whiteMat;
        const cableMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

        [-5.8, 5.8].forEach(pz => {
            const leg = new THREE.Mesh(this._shared.unitBoxGeo, pylonMat);
            leg.scale.set(1.75, 25.5, 1.75);
            leg.position.set(bx - 1.2, 13.0, bz + pz * 0.72);
            leg.rotation.x = pz > 0 ? 0.19 : -0.19;
            leg.castShadow = true;
            this.worldGroup.add(leg);
        });

        // Upper Pylon Apex Collar & Cross Beams
        [15.5, 22.8].forEach((cy, idx) => {
            const beam = new THREE.Mesh(this._shared.unitBoxGeo, pylonMat);
            beam.scale.set(1.9, 1.5, idx === 0 ? 7.8 : 4.2);
            beam.position.set(bx - 1.2, cy, bz);
            this.worldGroup.add(beam);
        });

        const apexFinial = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.goldMat);
        apexFinial.scale.set(1.6, 3.4, 2.2);
        apexFinial.position.set(bx - 1.2, 26.2, bz);
        this.worldGroup.add(apexFinial);

        // Fanned Tension Stay Cables anchored from Upper Mast to Deck
        [-14, -10.5, -7, 7, 10.5, 14].forEach(dx => {
            [-7.1, 7.1].forEach(pz => {
                const dy = 21.5;
                const dz = pz * 0.72;
                const len = Math.hypot(dx, dy, dz);
                const cable = new THREE.Mesh(this._shared.unitCylGeo, cableMat);
                cable.scale.set(0.08, len, 0.08);
                cable.position.set(bx - 0.6 + dx * 0.5, 1.4 + dy * 0.5, bz + pz * 0.65);
                cable.rotation.z = Math.atan2(dx, dy);
                this.worldGroup.add(cable);
            });
        });

        const signTex = TextureFactory.createBillboard('THIRD MAINLAND BRIDGE', '#008751', '#ffffff');
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 2.8), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
        sign.position.set(bx - 1.2, 20.0, bz);
        sign.rotation.y = Math.PI / 2;
        this.worldGroup.add(sign);
    }

    _generateNationalTheatre(cx, cz) {
        // Procedural LatheGeometry "Military Officer's Cap" National Theatre (Iganmu, Lagos)
        const baseStep1 = new THREE.Mesh(new THREE.CylinderGeometry(21.5, 22.5, 1.2, 24), this._shared.concreteMat);
        baseStep1.position.set(cx, 0.8, cz);
        baseStep1.receiveShadow = true;
        this.worldGroup.add(baseStep1);

        const baseDrum = new THREE.Mesh(new THREE.CylinderGeometry(16.8, 17.8, 7.0, 24), this._shared.darkGlassMat);
        baseDrum.position.set(cx, 4.6, cz);
        baseDrum.castShadow = true;
        this.worldGroup.add(baseDrum);

        // 32 Radial Structural Concrete Fluted Fins
        for (let i = 0; i < 32; i++) {
            const ang = (i / 32) * Math.PI * 2;
            const fin = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
            fin.scale.set(0.55, 8.2, 1.8);
            fin.position.set(cx + Math.sin(ang) * 17.4, 5.1, cz + Math.cos(ang) * 17.4);
            fin.rotation.y = ang;
            fin.castShadow = true;
            this.worldGroup.add(fin);
        }

        // LatheGeometry Profile for Iconic Flared Crown & Ribbed Cupola
        const capPoints = [
            new THREE.Vector2(14.5, 0),
            new THREE.Vector2(16.8, 2.8),
            new THREE.Vector2(21.8, 7.6),
            new THREE.Vector2(22.4, 9.2),
            new THREE.Vector2(18.5, 10.1),
            new THREE.Vector2(9.0, 10.6),
            new THREE.Vector2(0.0, 11.4)
        ];
        const capGeo = new THREE.LatheGeometry(capPoints, 28);
        const crown = new THREE.Mesh(capGeo, this._shared.whiteMat);
        crown.position.set(cx, 8.2, cz);
        crown.castShadow = true;
        this.worldGroup.add(crown);

        const goldBand = new THREE.Mesh(new THREE.CylinderGeometry(22.5, 22.1, 0.9, 28), this._shared.goldMat);
        goldBand.position.set(cx, 17.1, cz);
        this.worldGroup.add(goldBand);

        // Projecting Entrance Visor Peak Canopy & Ceremonial Foyer Steps
        const visor = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
        visor.scale.set(14, 1.1, 7.5);
        visor.position.set(cx, 8.4, cz + 18.5);
        visor.rotation.x = -0.14;
        visor.castShadow = true;
        this.worldGroup.add(visor);

        const steps = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.concreteMat);
        steps.scale.set(13, 1.4, 5.5);
        steps.position.set(cx, 0.9, cz + 19.5);
        this.worldGroup.add(steps);

        const signTex = TextureFactory.createBillboard('NATIONAL THEATRE', '#008751', '#facc15');
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(15.5, 3.6), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
        sign.position.set(cx, 19.2, cz + 18.5);
        this.worldGroup.add(sign);

        this._registerCollider({ minX: cx - 19, maxX: cx + 19, minZ: cz - 19, maxZ: cz + 21, height: 19 });
    }

    _generateNecomHouse(cx, cz, theme) {
        // Marina Lagos NECOM House: Colonnade Podium + Ribbed Cruciform Tower + Tapered Steel Lattice Spire
        const podium = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
        podium.scale.set(24, 7.5, 24);
        podium.position.set(cx, 4.0, cz);
        podium.castShadow = true;
        podium.receiveShadow = true;
        this.worldGroup.add(podium);

        // Street-level Colonnade Arcade Pillars
        for (let i = -2; i <= 2; i++) {
            [-12.6, 12.6].forEach(sideZ => {
                const col = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
                col.scale.set(1.2, 7.8, 1.2);
                col.position.set(cx + i * 5.2, 4.1, cz + sideZ);
                this.worldGroup.add(col);
            });
        }

        // Main Glazed Core Shaft
        const shaft = new THREE.Mesh(this._shared.unitBoxGeo, theme.mat);
        shaft.scale.set(17.5, 58, 17.5);
        shaft.position.set(cx, 36.5, cz);
        shaft.castShadow = true;
        this.worldGroup.add(shaft);

        // 8 Vertical Concrete Structural Ribs + Horizontal Brise-Soleil Ledges
        [[-5.5, 9.1], [5.5, 9.1], [-5.5, -9.1], [5.5, -9.1]].forEach(([rx, rz]) => {
            const rib = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
            rib.scale.set(1.5, 60, 0.9);
            rib.position.set(cx + rx, 37.5, cz + rz);
            this.worldGroup.add(rib);

            const ribSide = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
            ribSide.scale.set(0.9, 60, 1.5);
            ribSide.position.set(cx + rz, 37.5, cz + rx);
            this.worldGroup.add(ribSide);
        });

        for (let floorY = 14; floorY <= 62; floorY += 8) {
            const ledge = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.concreteMat);
            ledge.scale.set(18.8, 0.7, 18.8);
            ledge.position.set(cx, floorY, cz);
            this.worldGroup.add(ledge);
        }

        // Upper Telecom Crown Deck
        const crown = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
        crown.scale.set(19.0, 3.6, 19.0);
        crown.position.set(cx, 67.5, cz);
        this.worldGroup.add(crown);

        // Tapered 4-Leg Lattice Mast + Red/White Aviation Needle
        [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(([lx, lz]) => {
            const strut = new THREE.Mesh(this._shared.unitCylGeo, this._shared.poleMat);
            strut.scale.set(0.24, 14, 0.24);
            strut.position.set(cx + lx * 0.65, 76, cz + lz * 0.65);
            strut.rotation.z = lx > 0 ? 0.12 : -0.12;
            strut.rotation.x = lz > 0 ? -0.12 : 0.12;
            this.worldGroup.add(strut);
        });

        for (let s = 0; s < 5; s++) {
            const seg = new THREE.Mesh(
                this._shared.unitCylGeo,
                s % 2 === 0 ? this._shared.redPropMat : this._shared.whiteMat
            );
            const r = 0.85 - s * 0.13;
            seg.scale.set(r, 3.8, r);
            seg.position.set(cx, 83.5 + s * 3.8, cz);
            this.worldGroup.add(seg);
        }

        const beacon = new THREE.Mesh(this._shared.lampBulbGeo, this._shared.redPropMat);
        beacon.scale.setScalar(1.9);
        beacon.position.set(cx, 102.5, cz);
        this.worldGroup.add(beacon);

        const signTex = TextureFactory.createBillboard('NECOM HOUSE • MARINA', '#0f172a', '#38bdf8');
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.8), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
        sign.position.set(cx, 9.8, cz + 12.6);
        this.worldGroup.add(sign);

        this._registerCollider({ minX: cx - 12.2, maxX: cx + 12.2, minZ: cz - 12.2, maxZ: cz + 12.2, height: 70 });
    }

    _generateCivicCentreTowers(cx, cz, theme) {
        // Victoria Island Civic Centre Banquet Pavilion + Curved Sail Civic Towers
        // 1. Curved Sail / Stepped Cantilevered Glass Tower (North-East Quadrant)
        const tx = cx + 8;
        const tz = cz - 6;
        const tierCount = 7;
        for (let t = 0; t < tierCount; t++) {
            const h = 8.5;
            const w = 19 - t * 1.1;
            const d = 15 - t * 0.7;
            const offsetX = Math.sin(t * 0.42) * 2.2;
            const slice = new THREE.Mesh(this._shared.octTowerGeo, this._shared.cyanGlassMat);
            slice.scale.set(w * 0.56, h, d * 0.56);
            slice.position.set(tx + offsetX, 4.5 + t * h, tz);
            slice.castShadow = true;
            this.worldGroup.add(slice);

            const ring = new THREE.Mesh(this._shared.octTowerGeo, this._shared.goldMat);
            ring.scale.set(w * 0.58, 0.55, d * 0.58);
            ring.position.set(tx + offsetX, 8.8 + t * h, tz);
            this.worldGroup.add(ring);
        }

        // External Diagonal Exoskeleton Braces on Civic Tower
        [-6, 6].forEach(bx => {
            const brace = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
            brace.scale.set(0.65, 58, 0.65);
            brace.position.set(tx + bx, 30, tz + 7.2);
            brace.rotation.z = bx > 0 ? 0.11 : -0.11;
            this.worldGroup.add(brace);
        });

        // Rooftop Helipad Crown
        const helipad = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.2, 1.2, 12), this._shared.concreteMat);
        helipad.position.set(tx + 1.0, 64.2, tz);
        this.worldGroup.add(helipad);

        // 2. Waterfront Civic Centre Banquet Pavilion with Sculpted Wave Arch Roof
        const px = cx - 10;
        const pz = cz + 11;
        const pavBase = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
        pavBase.scale.set(22, 7.5, 16);
        pavBase.position.set(px, 4.1, pz);
        pavBase.castShadow = true;
        this.worldGroup.add(pavBase);

        const archShape = new THREE.Shape();
        archShape.moveTo(-12.5, 0);
        archShape.quadraticCurveTo(0, 6.2, 12.5, 0);
        archShape.lineTo(12.5, 1.2);
        archShape.quadraticCurveTo(0, 7.6, -12.5, 1.2);
        archShape.closePath();
        const waveGeo = new THREE.ExtrudeGeometry(archShape, { steps: 1, depth: 18, bevelEnabled: false });
        waveGeo.center();
        const waveRoof = new THREE.Mesh(waveGeo, this._shared.cyanGlassMat);
        waveRoof.position.set(px, 9.8, pz);
        waveRoof.castShadow = true;
        this.worldGroup.add(waveRoof);

        const signTex = TextureFactory.createBillboard('CIVIC CENTRE TOWERS • V.I.', '#0f172a', '#22d3ee');
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(15, 3.6), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
        sign.position.set(cx, 12.8, cz + 20);
        this.worldGroup.add(sign);

        this._registerCollider({ minX: tx - 10, maxX: tx + 11, minZ: tz - 9, maxZ: tz + 9, height: 65 });
        this._registerCollider({ minX: px - 11.5, maxX: px + 11.5, minZ: pz - 8.5, maxZ: pz + 8.5, height: 12 });
    }

    _generateStylizedMarket(cx, cz, marketName, includeZuma = false) {
        // Stylized Nigerian Market Complex: Walkable Alleys + Gable-Roofed Stalls + Umbrellas + Crates + Archway
        const stallPositions = [
            [-15, -14], [0, -14], [15, -14],
            [-15, 10],  [0, 10],  [15, 10]
        ];

        if (includeZuma) {
            // Pair Zuma Rock Monolith at back of block with bustling front market stalls!
            const rockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.92, metalness: 0.05 });
            const rockMain = new THREE.Mesh(new THREE.CylinderGeometry(11, 16, 40, 9), rockMat);
            rockMain.position.set(cx - 4, 20, cz - 8);
            rockMain.castShadow = true;
            this.worldGroup.add(rockMain);

            const rockShoulder = new THREE.Mesh(new THREE.CylinderGeometry(7, 11, 24, 7), this._shared.concreteMat);
            rockShoulder.position.set(cx + 9, 12, cz - 6);
            this.worldGroup.add(rockShoulder);
            this._registerCollider({ minX: cx - 19, maxX: cx + 17, minZ: cz - 21, maxZ: cz + 3, height: 40 });
        }

        const activeStalls = includeZuma ? stallPositions.slice(3) : stallPositions;

        activeStalls.forEach(([ox, oz], idx) => {
            const sx = cx + ox;
            const sz = cz + oz;
            const canopyMat = this._shared.marketCanopyMats[(idx + Math.abs(Math.round(cx))) % this._shared.marketCanopyMats.length];

            // Steel Corner Posts
            [[-3.6, -3.1], [3.6, -3.1], [-3.6, 3.1], [3.6, 3.1]].forEach(([px, pz]) => {
                const post = new THREE.Mesh(this._shared.unitCylGeo, this._shared.poleMat);
                post.scale.set(0.14, 3.6, 0.14);
                post.position.set(sx + px, 2.0, sz + pz);
                this.worldGroup.add(post);
            });

            // Pitched Extruded Corrugated Gable Roof
            const roof = new THREE.Mesh(this._shared.gableRoofGeo, canopyMat);
            roof.position.set(sx, 4.5, sz);
            roof.castShadow = true;
            this.worldGroup.add(roof);

            // Shop Counter & Stacked Market Crates inside Stall
            const counter = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.crateMat);
            counter.scale.set(5.4, 1.2, 2.4);
            counter.position.set(sx, 0.95, sz - 0.6);
            counter.castShadow = true;
            this.worldGroup.add(counter);

            const crate = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.goldMat);
            crate.scale.set(1.2, 1.0, 1.2);
            crate.position.set(sx + 1.8, 0.85, sz + 1.4);
            this.worldGroup.add(crate);

            // Bright Market Umbrella beside Stall
            const umb = new THREE.Mesh(this._shared.umbrellaGeo, canopyMat);
            umb.position.set(sx - 2.6, 3.0, sz + 2.6);
            this.worldGroup.add(umb);

            this._registerCollider({
                minX: sx - 3.6,
                maxX: sx + 3.6,
                minZ: sz - 2.8,
                maxZ: sz + 2.8,
                height: 4.5
            });
        });

        // Market Entrance Portal Arch & Glowing Neon Sign
        [-10, 10].forEach(px => {
            const pillar = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.greenMat);
            pillar.scale.set(1.5, 7.2, 1.5);
            pillar.position.set(cx + px, 3.8, cz + 21);
            this.worldGroup.add(pillar);
        });
        const signTex = TextureFactory.createBillboard(marketName, '#090d16', '#facc15');
        const archBanner = new THREE.Mesh(new THREE.PlaneGeometry(19, 3.2), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
        archBanner.position.set(cx, 6.8, cz + 21);
        this.worldGroup.add(archBanner);
    }

    _populateDistrictBlock(cx, cz, gx, gz, themes, slogans, isNeon, isDesert) {
        const pattern = (gx * 5 + gz) % 4;

        if (pattern === 0) {
            // Archetype A: Twin Skybridge-Connected Modernist Towers + Fuel Plaza
            const t1 = themes[(gx + gz) % themes.length];
            const t2 = themes[(gx + gz + 1) % themes.length];
            const h1 = isDesert ? 18 : 42;
            const h2 = isDesert ? 16 : 36;
            this._generateSetbackTower(cx - 12, cz - 11, 17, 17, h1, t1, isNeon);
            this._generateSetbackTower(cx + 12, cz - 11, 17, 17, h2, t2, isNeon);

            // Mid-air Illuminated Glass Skybridge linking the Twin Towers
            const bridgeY = isDesert ? 10 : 21;
            const bridge = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.cyanGlassMat);
            bridge.scale.set(14, 3.4, 5.2);
            bridge.position.set(cx, bridgeY, cz - 11);
            bridge.castShadow = true;
            this.worldGroup.add(bridge);

            // Front Half: Stylized Eko Fuel Station Canopy + Pumps
            this._generateFuelStation(cx, cz + 13);
            this._registerCollider({ minX: cx - 20.5, maxX: cx - 3.5, minZ: cz - 19.5, maxZ: cz - 2.5, height: h1 + 6 });
            this._registerCollider({ minX: cx + 3.5, maxX: cx + 20.5, minZ: cz - 19.5, maxZ: cz - 2.5, height: h2 + 6 });
        } else if (pattern === 1) {
            // Archetype B: Octagonal Chamfered Diagrid Towers + Setback Lofts
            const offsets = [[-12, -12], [12, -12], [-12, 12], [12, 12]];
            offsets.forEach(([ox, oz], idx) => {
                const bx = cx + ox;
                const bz = cz + oz;
                const theme = themes[(gx + gz + idx) % themes.length];
                const bh = isDesert ? (14 + idx * 3) : (26 + ((gx + idx) % 3) * 14);
                if (idx % 2 === 0) {
                    this._generateDiagridOctTower(bx, bz, 9.2, bh, theme);
                } else {
                    this._generateSetbackTower(bx, bz, 17.5, 17.5, bh, theme, isNeon);
                }
                this._registerCollider({ minX: bx - 9.2, maxX: bx + 9.2, minZ: bz - 9.2, maxZ: bz + 9.2, height: bh + 6 });
            });
        } else if (pattern === 2) {
            // Archetype C: Mixed Tropical Modernist Louver Towers + Corner Market Wing
            const themeA = themes[(gx + gz) % themes.length];
            const themeB = themes[(gx + gz + 2) % themes.length];
            const hA = isDesert ? 20 : 48;
            const hB = isDesert ? 15 : 32;
            this._generateSetbackTower(cx - 12, cz - 11, 18.5, 18.5, hA, themeA, isNeon);
            this._generateDiagridOctTower(cx + 12, cz - 11, 9.5, hB, themeB);
            this._generateSetbackTower(cx + 12, cz + 12, 17, 17, hB + 6, themeA, isNeon);

            // Front-left Corner Suya & Retail Kiosks
            const kioskRoof = new THREE.Mesh(this._shared.gableRoofGeo, this._shared.marketCanopyMats[0]);
            kioskRoof.position.set(cx - 12, 4.4, cz + 12);
            this.worldGroup.add(kioskRoof);
            const kioskBody = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
            kioskBody.scale.set(7.5, 3.2, 6.2);
            kioskBody.position.set(cx - 12, 1.9, cz + 12);
            this.worldGroup.add(kioskBody);

            this._registerCollider({ minX: cx - 21.2, maxX: cx - 2.8, minZ: cz - 20.2, maxZ: cz - 1.8, height: hA + 6 });
            this._registerCollider({ minX: cx + 2.5, maxX: cx + 21.5, minZ: cz - 20.5, maxZ: cz - 1.5, height: hB + 6 });
            this._registerCollider({ minX: cx + 3.5, maxX: cx + 20.5, minZ: cz + 3.5, maxZ: cz + 20.5, height: hB + 12 });
            this._registerCollider({ minX: cx - 16, maxX: cx - 8, minZ: cz + 8.5, maxZ: cz + 15.5, height: 5 });
        } else {
            // Archetype D: Multi-Tier Setback Commercial Skyline + Billboard
            const offsets = [[-12, -12], [12, -12], [-12, 12], [12, 12]];
            offsets.forEach(([ox, oz], idx) => {
                const bx = cx + ox;
                const bz = cz + oz;
                const bh = isDesert ? (12 + idx * 4) : (24 + ((gz + idx) % 4) * 11);
                const theme = themes[(gx + gz + idx) % themes.length];
                this._generateSetbackTower(bx, bz, 18, 18, bh, theme, isNeon);

                if (idx === 2) {
                    const bbTex = TextureFactory.createBillboard(slogans[(gx * 3 + gz) % slogans.length], '#090d16', theme.accent);
                    const bb = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.6), new THREE.MeshBasicMaterial({ map: bbTex, side: THREE.DoubleSide }));
                    bb.position.set(bx, Math.min(13, bh * 0.5), bz + 9.6);
                    this.worldGroup.add(bb);
                }
                this._registerCollider({ minX: bx - 9.2, maxX: bx + 9.2, minZ: bz - 9.2, maxZ: bz + 9.2, height: bh + 6 });
            });
        }
    }

    _generateSetbackTower(x, z, bw, bd, bh, theme, isNeon) {
        // Podium Colonnade Base
        const podiumH = Math.min(5.2, bh * 0.2);
        const podium = new THREE.Mesh(this._shared.unitBoxGeo, theme.podiumMat);
        podium.scale.set(bw + 1.2, podiumH, bd + 1.2);
        podium.position.set(x, podiumH / 2 + 0.3, z);
        podium.castShadow = true;
        podium.receiveShadow = true;
        this.worldGroup.add(podium);

        // Main Shaft
        const mainH = bh * 0.68;
        const shaft = new THREE.Mesh(this._shared.unitBoxGeo, theme.mat);
        shaft.scale.set(bw, mainH, bd);
        shaft.position.set(x, podiumH + mainH / 2 + 0.3, z);
        shaft.castShadow = true;
        shaft.receiveShadow = true;
        this.worldGroup.add(shaft);

        // External Horizontal Sun-Shade Brise-Soleil Belt
        const belt = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.concreteMat);
        belt.scale.set(bw + 0.9, 0.75, bd + 0.9);
        belt.position.set(x, podiumH + mainH * 0.55, z);
        this.worldGroup.add(belt);

        // Stepped Upper Setback Tier
        const upperH = bh * 0.32;
        const upper = new THREE.Mesh(this._shared.unitBoxGeo, theme.mat);
        upper.scale.set(bw * 0.72, upperH, bd * 0.72);
        upper.position.set(x, podiumH + mainH + upperH / 2 + 0.3, z);
        upper.castShadow = true;
        this.worldGroup.add(upper);

        // Illuminated Crown Band + Spire
        const trim = new THREE.Mesh(this._shared.unitBoxGeo, theme.trimMat);
        trim.scale.set(bw * 0.75, isNeon ? 0.9 : 0.45, bd * 0.75);
        trim.position.set(x, podiumH + mainH + upperH + 0.3, z);
        this.worldGroup.add(trim);

        const spire = new THREE.Mesh(this._shared.unitCylGeo, this._shared.poleMat);
        spire.scale.set(0.24, 5.5, 0.24);
        spire.position.set(x, podiumH + mainH + upperH + 3.0, z);
        this.worldGroup.add(spire);
    }

    _generateDiagridOctTower(x, z, radius, bh, theme) {
        const tower = new THREE.Mesh(this._shared.octTowerGeo, theme.mat);
        tower.scale.set(radius, bh, radius);
        tower.position.set(x, bh / 2 + 0.3, z);
        tower.castShadow = true;
        tower.receiveShadow = true;
        this.worldGroup.add(tower);

        // Twin Structural Gold/Concrete Sky-Rings
        [0.48, 0.99].forEach(frac => {
            const ring = new THREE.Mesh(this._shared.octTowerGeo, frac > 0.9 ? theme.trimMat : this._shared.whiteMat);
            ring.scale.set(radius + 0.45, 0.9, radius + 0.45);
            ring.position.set(x, bh * frac + 0.3, z);
            this.worldGroup.add(ring);
        });
    }

    _generateFuelStation(cx, cz) {
        // Stylized Eko Fuel Filling Station with Illuminated Canopy & Drive-Through Island
        const canopy = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.greenMat);
        canopy.scale.set(22, 1.1, 10);
        canopy.position.set(cx, 5.4, cz);
        canopy.castShadow = true;
        this.worldGroup.add(canopy);

        const fascia = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.yellowBasicMat);
        fascia.scale.set(22.4, 0.42, 10.4);
        fascia.position.set(cx, 6.0, cz);
        this.worldGroup.add(fascia);

        [-7.5, 7.5].forEach(px => {
            const col = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
            col.scale.set(0.9, 5.2, 0.9);
            col.position.set(cx + px, 2.8, cz);
            this.worldGroup.add(col);
            this._registerCollider({ minX: cx + px - 0.6, maxX: cx + px + 0.6, minZ: cz - 0.6, maxZ: cz + 0.6, height: 5.5 });
        });

        const signTex = TextureFactory.createBillboard('EKO FUEL • 24/7', '#008751', '#facc15');
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.2), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
        sign.position.set(cx, 5.45, cz + 5.3);
        this.worldGroup.add(sign);
    }

    _buildNationalMosque(cx, cz) {
        // Abuja National Mosque silhouette: white marble prayer hall + gleaming Golden Dome + 4 Minarets
        const hall = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
        hall.scale.set(28, 11, 28);
        hall.position.set(cx, 5.8, cz);
        hall.castShadow = true;
        hall.receiveShadow = true;
        this.worldGroup.add(hall);

        const drum = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10.2, 4, 20), this._shared.whiteMat);
        drum.position.set(cx, 13.2, cz);
        this.worldGroup.add(drum);

        const dome = new THREE.Mesh(new THREE.SphereGeometry(9.2, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), this._shared.goldMat);
        dome.position.set(cx, 15.0, cz);
        dome.castShadow = true;
        this.worldGroup.add(dome);

        const corners = [[-13, -13], [13, -13], [-13, 13], [13, 13]];
        corners.forEach(([ox, oz]) => {
            const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 28, 12), this._shared.whiteMat);
            tower.position.set(cx + ox, 14.3, cz + oz);
            tower.castShadow = true;
            this.worldGroup.add(tower);

            const cap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.8, 12), this._shared.goldMat);
            cap.position.set(cx + ox, 30.0, cz + oz);
            this.worldGroup.add(cap);
        });

        this._registerCollider({ minX: cx - 14.5, maxX: cx + 14.5, minZ: cz - 14.5, maxZ: cz + 14.5, height: 28 });
    }

    _buildTBSIndependencePark(cx, cz, isDesert, isSnow) {
        // Tafawa Balewa Square / Independence Park + Textured Lush Turf, Palms & Ceremonial Arches
        const turfTex = TextureFactory.createTurf(isDesert, isSnow);
        const lawnW = this.blockSize - 6;
        const lawn = new THREE.Mesh(
            this._shared.unitBoxGeo,
            new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.92 })
        );
        lawn.scale.set(lawnW, 0.18, lawnW);
        lawn.position.set(cx, 0.10, cz);
        lawn.receiveShadow = true;
        this.worldGroup.add(lawn);
        this.elevatedZones.push({ minX: cx - lawnW / 2, maxX: cx + lawnW / 2, minZ: cz - lawnW / 2, maxZ: cz + lawnW / 2, topY: 0.19 });

        [-6, 6].forEach(ox => {
            const pillar = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
            pillar.scale.set(2.4, 14, 2.8);
            pillar.position.set(cx + ox, 7.1, cz);
            pillar.castShadow = true;
            this.worldGroup.add(pillar);
            this._registerCollider({ minX: cx + ox - 1.3, maxX: cx + ox + 1.3, minZ: cz - 1.5, maxZ: cz + 1.5, height: 14 });
        });

        const archTop = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.whiteMat);
        archTop.scale.set(15.5, 2.4, 3.2);
        archTop.position.set(cx, 14.4, cz);
        this.worldGroup.add(archTop);

        const emblem = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.greenMat);
        emblem.scale.set(5, 1.4, 3.5);
        emblem.position.set(cx, 16.1, cz);
        this.worldGroup.add(emblem);

        [-14, 14].forEach(fx => {
            const pole = new THREE.Mesh(this._shared.unitCylGeo, this._shared.poleMat);
            pole.scale.set(0.18, 15, 0.18);
            pole.position.set(cx + fx, 7.7, cz - 10);
            this.worldGroup.add(pole);

            const flag = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 3.4), this._shared.flagMat);
            flag.position.set(cx + fx + 2.8, 13.4, cz - 10);
            this.worldGroup.add(flag);
        });
    }

    _createBusStop(x, z, sideSign, stopName) {
        const grp = new THREE.Group();
        grp.position.set(x, 0.16, z);

        // Shelter Canopy (Lagos BRT / Danfo Blue & Yellow)
        const roof = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.blueShelterMat);
        roof.scale.set(8.2, 0.28, 3.0);
        roof.position.y = 3.1;
        roof.castShadow = true;
        grp.add(roof);

        const trim = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.yellowBasicMat);
        trim.scale.set(8.4, 0.32, 3.1);
        trim.position.y = 3.32;
        grp.add(trim);

        [-3.4, 3.4].forEach(px => {
            const post = new THREE.Mesh(this._shared.unitCylGeo, this._shared.poleMat);
            post.scale.set(0.14, 3.0, 0.14);
            post.position.set(px, 1.5, -sideSign * 0.9);
            grp.add(post);
        });

        const bench = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.yellowBasicMat);
        bench.scale.set(5.6, 0.45, 0.9);
        bench.position.set(0, 0.55, -sideSign * 0.3);
        grp.add(bench);

        const signTex = TextureFactory.createBusStopSign(stopName);
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.8), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
        sign.position.set(0, 4.3, 0);
        grp.add(sign);

        this.worldGroup.add(grp);

        // Road-side stopping point on the asphalt right in front of the shelter
        const stopRoadZ = z + sideSign * 5.2;
        this.busStops.push({
            name: stopName,
            pos: new THREE.Vector3(x, 0, z),
            stopPos: new THREE.Vector3(x, 0, stopRoadZ),
            heading: sideSign > 0 ? Math.PI / 2 : -Math.PI / 2
        });
    }

    createStuntRamp(x, z, w, h, l) {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(l, 0);
        shape.lineTo(l, h);
        shape.closePath();

        const geo = new THREE.ExtrudeGeometry(shape, { steps: 1, depth: w, bevelEnabled: false });
        geo.center();
        const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 }));
        mesh.rotation.y = Math.PI / 2;
        mesh.position.set(x, h / 2, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.worldGroup.add(mesh);

        const strip = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.yellowBasicMat);
        strip.scale.set(w * 0.82, 0.2, l * 0.94);
        strip.position.set(x, h * 0.52, z);
        strip.rotation.x = Math.atan2(h, l);
        this.worldGroup.add(strip);

        this.ramps.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - l / 2, maxZ: z + l / 2, height: h, length: l });
    }

    spawnProp(type, x, z) {
        const group = new THREE.Group();
        group.position.set(x, 0.16, z);

        if (type === 'hydrant') {
            const body = new THREE.Mesh(this._shared.hydrantGeo, this._shared.redPropMat);
            body.position.y = 0.48;
            const cap = new THREE.Mesh(this._shared.hydrantCapGeo, this._shared.yellowBasicMat);
            cap.position.y = 0.95;
            group.add(body, cap);
        } else if (type === 'barrel') {
            const drum = new THREE.Mesh(this._shared.barrelGeo, this._shared.redPropMat);
            drum.position.y = 0.62;
            const band = new THREE.Mesh(this._shared.barrelBandGeo, this._shared.yellowBasicMat);
            band.position.y = 0.62;
            group.add(drum, band);
        } else {
            const pole = new THREE.Mesh(this._shared.lampPoleGeo, this._shared.poleMat);
            pole.position.y = 3.5;
            const bulb = new THREE.Mesh(this._shared.lampBulbGeo, this._shared.bulbMat);
            bulb.position.y = 7.0;
            group.add(pole, bulb);
        }

        this.worldGroup.add(group);
        this.props.push({
            type,
            mesh: group,
            pos: group.position,
            vel: new THREE.Vector3(),
            angVel: new THREE.Vector3(),
            intact: true,
            geyserTimer: 0
        });
    }

    setQuality(quality) {
        this.quality = quality;
        if (quality === 'low') {
            this.sunLight.castShadow = false;
        } else {
            this.sunLight.castShadow = true;
            const size = quality === 'high' ? 1024 : 512;
            if (this.sunLight.shadow.mapSize.width !== size) {
                this.sunLight.shadow.mapSize.width = size;
                this.sunLight.shadow.mapSize.height = size;
                if (this.sunLight.shadow.map) {
                    this.sunLight.shadow.map.dispose();
                    this.sunLight.shadow.map = null;
                }
            }
        }
    }

    getLocationInfo(x, z) {
        let nearestNS = null;
        let minNS = Infinity;
        let nearestEW = null;
        let minEW = Infinity;
        for (let i = 0; i < this.streets.length; i++) {
            const st = this.streets[i];
            if (st.axis === 'ns') {
                const d = Math.abs(x - st.coord);
                if (d < minNS) { minNS = d; nearestNS = st.name; }
            } else {
                const d = Math.abs(z - st.coord);
                if (d < minEW) { minEW = d; nearestEW = st.name; }
            }
        }

        let place = CITIES[this.currentCityKey]?.name || 'Lagos (Eko)';
        let bestDist = Infinity;
        for (let i = 0; i < this.landmarks.length; i++) {
            const lm = this.landmarks[i];
            const d = Math.hypot(x - lm.x, z - lm.z);
            if (d < (lm.radius || 32) && d < bestDist) {
                bestDist = d;
                place = lm.name;
            }
        }
        return {
            place,
            streetA: nearestNS || 'Marina Rd',
            streetB: nearestEW || 'Broad St'
        };
    }

    applyEnvironment() {
        const skyMain = this.themePreset.isSnow ? 0xbae6fd : (this.themePreset.isDesert ? 0x60a5fa : 0x38bdf8);
        const fogMain = this.themePreset.isSnow ? 0xe0f2fe : (this.themePreset.isDesert ? 0xfef3c7 : 0xc6dcf2);
        const gndMain = this.themePreset.isSnow ? 0xe2e8f0 : (this.themePreset.isDesert ? 0xd97706 : 0x94a3b8);
        const glowMain = this.themePreset.glow || 0.14;
        const frames = [
            { t: 0.00, sky: skyMain, fog: fogMain, sun: 0xfff3df, sunInt: 1.42, hSky: 0xaad2ff, hGnd: gndMain, hInt: 1.02, glow: glowMain },
            { t: 0.28, sky: skyMain, fog: fogMain, sun: 0xfff9ee, sunInt: 1.54, hSky: 0xc2e2ff, hGnd: gndMain, hInt: 1.08, glow: glowMain },
            { t: 0.56, sky: 0x4caef5, fog: fogMain, sun: 0xffe8c8, sunInt: 1.44, hSky: 0xb2d8ff, hGnd: gndMain, hInt: 1.02, glow: glowMain },
            { t: 0.80, sky: 0x60a5fa, fog: fogMain, sun: 0xfff1d6, sunInt: 1.38, hSky: 0xa8d0ff, hGnd: gndMain, hInt: 1.00, glow: glowMain }
        ];

        const p = ((this.dayProgress % 1) + 1) % 1;
        let a = frames[frames.length - 1];
        let b = frames[0];
        let alpha = 0;
        for (let i = 0; i < frames.length; i++) {
            const cur = frames[i];
            const nxt = frames[(i + 1) % frames.length];
            const span = nxt.t > cur.t ? (nxt.t - cur.t) : (1 - cur.t + nxt.t);
            const dist = p >= cur.t ? (p - cur.t) : (1 - cur.t + p);
            if (dist <= span) {
                a = cur;
                b = nxt;
                alpha = span > 0 ? dist / span : 0;
                break;
            }
        }

        const c = this._envColors;
        c.skyA.setHex(a.sky); c.skyB.setHex(b.sky); c.skyA.lerp(c.skyB, alpha);
        c.fogA.setHex(a.fog); c.fogB.setHex(b.fog); c.fogA.lerp(c.fogB, alpha);
        c.sunA.setHex(a.sun); c.sunB.setHex(b.sun); c.sunA.lerp(c.sunB, alpha);
        c.hSkyA.setHex(a.hSky); c.hSkyB.setHex(b.hSky); c.hSkyA.lerp(c.hSkyB, alpha);
        c.hGndA.setHex(a.hGnd); c.hGndB.setHex(b.hGnd); c.hGndA.lerp(c.hGndB, alpha);

        const sunInt = THREE.MathUtils.lerp(a.sunInt, b.sunInt, alpha) * (1 - this.rainBlend * 0.22);
        const hemiInt = THREE.MathUtils.lerp(a.hInt, b.hInt, alpha);
        const windowGlow = THREE.MathUtils.lerp(a.glow, b.glow, alpha);

        if (this.rainBlend > 0.01) {
            c.skyA.lerp(c.rainSky, this.rainBlend * 0.45);
            c.fogA.lerp(c.rainFog, this.rainBlend * 0.45);
        }

        const fogDensity = 0.0018 + this.rainBlend * 0.0019;
        if (this.rainSystem) {
            this.rainSystem.visible = this.rainBlend > 0.15;
            this.rainSystem.material.opacity = 0.65 * this.rainBlend;
        }
        if (this.groundMat) {
            const baseRough = this.themePreset.isSnow ? 0.35 : 0.82;
            this.groundMat.roughness = THREE.MathUtils.lerp(baseRough, 0.22, this.rainBlend);
            this.groundMat.metalness = THREE.MathUtils.lerp(0.08, 0.45, this.rainBlend);
        }

        if (!(this.scene.background instanceof THREE.Color)) {
            this.scene.background = new THREE.Color();
        }
        this.scene.background.copy(c.skyA);
        if (this.skyDomeMat) {
            this.skyDomeMat.uniforms.uTopColor.value.copy(c.skyA);
            this.skyDomeMat.uniforms.uBottomColor.value.copy(c.fogA);
        }
        if (!(this.scene.fog instanceof THREE.FogExp2)) {
            this.scene.fog = new THREE.FogExp2(c.fogA.getHex(), fogDensity);
        } else {
            this.scene.fog.color.copy(c.fogA);
            this.scene.fog.density = fogDensity;
        }

        this.sunLight.color.copy(c.sunA);
        this.sunLight.intensity = sunInt;
        this.hemiLight.color.copy(c.hSkyA);
        this.hemiLight.groundColor.copy(c.hGndA);
        this.hemiLight.intensity = hemiInt;

        if (Math.abs(windowGlow - this._lastEnvGlow) > 0.005) {
            this._lastEnvGlow = windowGlow;
            for (let i = 0; i < this.buildingMaterials.length; i++) {
                this.buildingMaterials[i].emissiveIntensity = windowGlow;
            }
        }
    }

    updateWeather(dt, centerPos) {
        // Gentle daylight sun drift (no night cycle) + selective periodic sun/rain showers
        this.dayProgress = (this.dayProgress + dt / this.dayCycleDuration) % 1;

        if (this.themePreset.allowRain) {
            this.weatherTimer -= dt;
            if (this.weatherTimer <= 0) {
                this.autoWeatherRain = !this.autoWeatherRain;
                this.weatherTimer = this.autoWeatherRain
                    ? (18 + Math.random() * 12)
                    : (38 + Math.random() * 22);
            }
        } else {
            this.autoWeatherRain = false;
            this.rainBlend = 0;
        }

        const targetRain = (this.themePreset.allowRain && this.autoWeatherRain) ? 1 : 0;
        this.rainBlend += (targetRain - this.rainBlend) * Math.min(1, dt * 0.55);
        this.applyEnvironment();

        // Keep sky dome & shadow frustum centered near player
        if (this.skyDome) {
            this.skyDome.position.set(centerPos.x, 0, centerPos.z);
        }
        if (this.sunLight.castShadow) {
            const sunAngle = this.dayProgress * Math.PI * 2;
            this.sunLight.position.set(
                centerPos.x + Math.cos(sunAngle) * 110,
                135 + Math.sin(sunAngle) * 45,
                centerPos.z + 85
            );
            this.sunLight.target.position.set(centerPos.x, 0, centerPos.z);
        }

        const step = this.quality === 'low' ? 3 : 1;

        if (this.rainSystem && this.rainSystem.visible) {
            this.rainSystem.position.set(centerPos.x, 0, centerPos.z);
            const posAttr = this.rainSystem.geometry.attributes.position;
            for (let i = 0; i < posAttr.count; i += step) {
                let y = posAttr.getY(i) - 46 * dt;
                if (y < 0) y = 60;
                posAttr.setY(i, y);
            }
            posAttr.needsUpdate = true;
        }

        if (this.snowSystem) {
            this.snowSystem.position.set(centerPos.x, 0, centerPos.z);
            const posAttr = this.snowSystem.geometry.attributes.position;
            for (let i = 0; i < posAttr.count; i += step) {
                let y = posAttr.getY(i) - 14 * dt;
                if (y < 0) y = 60;
                posAttr.setY(i, y);
            }
            posAttr.needsUpdate = true;
        }
    }
}
