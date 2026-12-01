import * as THREE from 'https://esm.sh/three@0.160.0';

export const RIVAL_NAMES = [
    'Viper', 'Jax Mercer', 'Dante Cole', 'Blade Vance', 'Kieran Fox', 'Rex Sterling',
    'Ghost Miller', 'Tank Brooks', 'Nico Black', 'Rico Mason', 'Ace Carter', 'Shadow Reed',
    'Knox Harper', 'Brick Walsh', 'Raven Cross', 'Zack Thorne'
];

export const WEAPON_SPECS = [
    { id: 0, key: '1', shortName: 'Knife',   name: 'COMBAT KNIFE',       icon: '🗡️', dmg: 55,  cd: 0.30,  range: 3.8, speed: 0,   auto: false, type: 'melee',   spread: 0,     recoil: 0.01, knock: 12 },
    { id: 1, key: '2', shortName: 'Pistol',  name: '9MM PISTOL',         icon: '🔫', dmg: 34,  cd: 0.20,  range: 96,  speed: 155, auto: false, type: 'bullet',  spread: 0.008, recoil: 0.02, knock: 5.5 },
    { id: 2, key: '3', shortName: 'Shotgun', name: 'COMBAT SHOTGUN',     icon: '💥', dmg: 22,  cd: 0.60,  range: 56,  speed: 130, auto: false, type: 'shotgun', spread: 0.13,  recoil: 0.06, knock: 9.0 },
    { id: 3, key: '4', shortName: 'Minigun', name: 'M134 MINIGUN',       icon: '⚡', dmg: 24,  cd: 0.055, range: 118, speed: 185, auto: true,  type: 'bullet',  spread: 0.024, recoil: 0.012,knock: 4.5 },
    { id: 4, key: '5', shortName: 'Flamer',  name: 'FLAMETHROWER',       icon: '🔥', dmg: 16,  cd: 0.045, range: 26,  speed: 46,  auto: true,  type: 'flame',   spread: 0.12,  recoil: 0.005,knock: 1.5 },
    { id: 5, key: '6', shortName: 'Laser',   name: 'PLASMA LASER',       icon: '💠', dmg: 52,  cd: 0.16,  range: 145, speed: 260, auto: true,  type: 'laser',   spread: 0.004, recoil: 0.018,knock: 6.5 },
    { id: 6, key: '7', shortName: 'Grenade', name: 'FRAG GRENADES',      icon: '💣', dmg: 185, cd: 0.65,  range: 60,  speed: 38,  auto: false, type: 'grenade', spread: 0.015, recoil: 0.03, knock: 18 },
    { id: 7, key: '8', shortName: 'Rocket',  name: 'ROCKET LAUNCHER',    icon: '🚀', dmg: 230, cd: 0.85,  range: 160, speed: 92,  auto: false, type: 'rocket',  spread: 0.006, recoil: 0.07, knock: 24 },
    { id: 8, key: '9', shortName: 'C4',      name: 'REMOTE C4 BOMB',     icon: '🧨', dmg: 270, cd: 0.55,  range: 38,  speed: 26,  auto: false, type: 'c4',      spread: 0.01,  recoil: 0.02, knock: 20 },
    { id: 9, key: '0', shortName: 'Turret',  name: 'AUTO SENTRY TURRET', icon: '🤖', dmg: 26,  cd: 1.20,  range: 48,  speed: 0,   auto: false, type: 'turret',  spread: 0.01,  recoil: 0.01, knock: 4 }
];

function distSqPointToSegment(px, py, pz, ax, ay, az, bx, by, bz) {
    const abx = bx - ax;
    const aby = by - ay;
    const abz = bz - az;
    const lenSq = abx * abx + aby * aby + abz * abz;
    let t = 0;
    if (lenSq > 0.00001) {
        t = ((px - ax) * abx + (py - ay) * aby + (pz - az) * abz) / lenSq;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
    }
    const cx = ax + abx * t - px;
    const cy = ay + aby * t - py;
    const cz = az + abz * t - pz;
    return cx * cx + cy * cy + cz * cz;
}

export class CombatAndAI {
    constructor(scene, world, vehicleMgr, audio, callbacks = {}) {
        this.scene = scene;
        this.world = world;
        this.vehicleMgr = vehicleMgr;
        this.audio = audio;
        this.callbacks = callbacks;

        this.peds = [];
        this.c4Bombs = [];
        this.turrets = [];
        this.copSpawnTimer = 0;
        this.roadblockSpawnedStar = 0;
        this._nextPedId = 1;

        this._shared = {};
        this.bulletPool = [];
        this.laserPool = [];
        this.flamePool = [];
        this.rocketPool = [];
        this.grenadePool = [];
        this.particlePool = [];
        this.spherePool = [];
        this.ringPool = [];
        this.muzzleFlashPool = [];

        this._hitNormal = new THREE.Vector3();
        this._tmpVec = new THREE.Vector3();
        this._tmpA = new THREE.Vector3();
        this._tmpB = new THREE.Vector3();
        this._tmpC = new THREE.Vector3();

        this._initSharedResources();
        this._initObjectPools();
    }

    getWeaponSpec(id) {
        return WEAPON_SPECS[id] || WEAPON_SPECS[1];
    }

    _initSharedResources() {
        this._shared.skinMats = [
            new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.6 }),
            new THREE.MeshStandardMaterial({ color: 0xc68642, roughness: 0.6 }),
            new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.6 })
        ];
        this._shared.pantsDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
        this._shared.pantsJeansMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.82 });
        this._shared.shoeMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.65 });
        this._shared.hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
        this._shared.visorMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.15, metalness: 0.85 });
        this._shared.beltMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 });
        this._shared.hatMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 });
        this._shared.gunMetalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 });
        this._shared.shadowMat = new THREE.MeshBasicMaterial({
            color: 0x020617,
            transparent: true,
            opacity: 0.34,
            depthWrite: false
        });

        this._shared.shirtMats = {
            player: new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.58 }),
            police: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65 }),
            swat: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 }),
            red_gang: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 }),
            blue_gang: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.65 }),
            civ: [0x10b981, 0x8b5cf6, 0xec4899, 0x06b6d4, 0xf59e0b, 0xf8fafc].map(
                c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.68 })
            )
        };

        // Articulated Humanoid Geometries
        this._shared.torsoGeo = new THREE.CylinderGeometry(0.34, 0.25, 0.74, 12);
        this._shared.torsoGeo.scale(1.14, 1, 0.74);
        this._shared.beltGeo = new THREE.BoxGeometry(0.56, 0.10, 0.38);
        this._shared.headGeo = new THREE.SphereGeometry(0.24, 14, 12);
        this._shared.hairGeo = new THREE.SphereGeometry(0.256, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58);
        this._shared.visorGeo = new THREE.BoxGeometry(0.34, 0.08, 0.14);
        this._shared.hatGeo = new THREE.CylinderGeometry(0.26, 0.28, 0.16, 10);
        this._shared.hatBrimGeo = new THREE.BoxGeometry(0.36, 0.04, 0.22);
        this._shared.legGeo = new THREE.CylinderGeometry(0.118, 0.095, 0.66, 8);
        this._shared.shoeGeo = new THREE.BoxGeometry(0.19, 0.12, 0.29);
        this._shared.armGeo = new THREE.CylinderGeometry(0.098, 0.08, 0.56, 8);
        this._shared.handGeo = new THREE.SphereGeometry(0.088, 8, 8);
        this._shared.shadowDiscGeo = new THREE.CircleGeometry(0.45, 14);
        this._shared.shadowDiscGeo.rotateX(-Math.PI / 2);

        // Per-Weapon 3D Prop Geometries & Materials
        this._shared.wepWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
        this._shared.wepSteelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.22 });
        this._shared.wepCyanGlowMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.85, metalness: 0.5 });
        this._shared.wepOliveMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.55, metalness: 0.35 });
        this._shared.wepOrangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45, metalness: 0.3 });

        this._shared.c4Geo = new THREE.BoxGeometry(0.45, 0.25, 0.55);
        this._shared.c4Mat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b });
        this._shared.turretBaseGeo = new THREE.CylinderGeometry(0.55, 0.75, 0.6, 10);
        this._shared.turretBaseMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
        this._shared.turretHeadGeo = new THREE.BoxGeometry(0.65, 0.45, 0.9);
        this._shared.turretHeadMat = new THREE.MeshStandardMaterial({ color: 0x84cc16 });
    }

    _initObjectPools() {
        const bulletGeo = new THREE.BoxGeometry(0.14, 0.14, 2.35);
        this._shared.playerBulletMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        this._shared.enemyBulletMat = new THREE.MeshBasicMaterial({ color: 0xf87171 });

        for (let i = 0; i < 80; i++) {
            const mesh = new THREE.Mesh(bulletGeo, this._shared.playerBulletMat);
            mesh.visible = false;
            this.scene.add(mesh);
            this.bulletPool.push({ active: false, type: 'bullet', mesh, pos: mesh.position, vel: new THREE.Vector3(), life: 0, dmg: 0, owner: 'player' });
        }

        const laserGeo = new THREE.BoxGeometry(0.18, 0.18, 3.6);
        const laserMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
        for (let i = 0; i < 30; i++) {
            const mesh = new THREE.Mesh(laserGeo, laserMat);
            mesh.visible = false;
            this.scene.add(mesh);
            this.laserPool.push({ active: false, type: 'laser', mesh, pos: mesh.position, vel: new THREE.Vector3(), life: 0, dmg: 0, owner: 'player' });
        }

        const flameGeo = new THREE.SphereGeometry(0.48, 8, 8);
        for (let i = 0; i < 50; i++) {
            const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf97316 : 0xfacc15, transparent: true, opacity: 0.85 });
            const mesh = new THREE.Mesh(flameGeo, mat);
            mesh.visible = false;
            this.scene.add(mesh);
            this.flamePool.push({ active: false, type: 'flame', mesh, pos: mesh.position, vel: new THREE.Vector3(), life: 0, dmg: 0, owner: 'player' });
        }

        const rocketGeo = new THREE.CylinderGeometry(0.15, 0.19, 1.25, 8);
        const rocketMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
        for (let i = 0; i < 20; i++) {
            const mesh = new THREE.Mesh(rocketGeo, rocketMat);
            mesh.visible = false;
            this.scene.add(mesh);
            this.rocketPool.push({ active: false, type: 'rocket', mesh, pos: mesh.position, vel: new THREE.Vector3(), life: 0, dmg: 0, owner: 'player' });
        }

        const grenadeGeo = new THREE.SphereGeometry(0.25, 8, 8);
        const grenadeMat = new THREE.MeshStandardMaterial({ color: 0x22c55e });
        for (let i = 0; i < 16; i++) {
            const mesh = new THREE.Mesh(grenadeGeo, grenadeMat);
            mesh.visible = false;
            this.scene.add(mesh);
            this.grenadePool.push({ active: false, type: 'grenade', mesh, pos: mesh.position, vel: new THREE.Vector3(), life: 0, dmg: 0, owner: 'player' });
        }

        const partGeo = new THREE.BoxGeometry(0.36, 0.36, 0.36);
        for (let i = 0; i < 180; i++) {
            const mat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 1 });
            const mesh = new THREE.Mesh(partGeo, mat);
            mesh.visible = false;
            this.scene.add(mesh);
            this.particlePool.push({ active: false, mesh, vel: new THREE.Vector3(), life: 0, maxLife: 1, gravity: 0 });
        }

        const sphereGeo = new THREE.SphereGeometry(1, 12, 12);
        for (let i = 0; i < 8; i++) {
            const mat = new THREE.MeshBasicMaterial({ color: 0xff6b00, transparent: true, opacity: 0.9 });
            const mesh = new THREE.Mesh(sphereGeo, mat);
            mesh.visible = false;
            this.scene.add(mesh);
            this.spherePool.push({ active: false, mesh, life: 0, maxLife: 0.42, expandRate: 28 });
        }

        const ringGeo = new THREE.RingGeometry(0.5, 1.35, 24);
        for (let i = 0; i < 8; i++) {
            const mat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
            const mesh = new THREE.Mesh(ringGeo, mat);
            mesh.rotation.x = -Math.PI / 2;
            mesh.visible = false;
            this.scene.add(mesh);
            this.ringPool.push({ active: false, mesh, life: 0, maxLife: 0.44, expandRate: 30 });
        }

        const flashGeo = new THREE.OctahedronGeometry(0.32, 0);
        for (let i = 0; i < 10; i++) {
            const mat = new THREE.MeshBasicMaterial({
                color: 0xfef08a,
                transparent: true,
                opacity: 0.95,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            const mesh = new THREE.Mesh(flashGeo, mat);
            mesh.visible = false;
            this.scene.add(mesh);
            this.muzzleFlashPool.push({ active: false, mesh, life: 0 });
        }
    }

    clear() {
        for (let i = 0; i < this.peds.length; i++) this.scene.remove(this.peds[i].mesh);
        this.peds.length = 0;

        for (let i = 0; i < this.c4Bombs.length; i++) this.scene.remove(this.c4Bombs[i].mesh);
        this.c4Bombs.length = 0;

        for (let i = 0; i < this.turrets.length; i++) this.scene.remove(this.turrets[i].mesh);
        this.turrets.length = 0;

        this.roadblockSpawnedStar = 0;
        this.copSpawnTimer = 0;

        const deactivate = pool => {
            for (let i = 0; i < pool.length; i++) {
                pool[i].active = false;
                pool[i].mesh.visible = false;
            }
        };
        deactivate(this.bulletPool);
        deactivate(this.laserPool);
        deactivate(this.flamePool);
        deactivate(this.rocketPool);
        deactivate(this.grenadePool);
        deactivate(this.particlePool);
        deactivate(this.spherePool);
        deactivate(this.ringPool);
        deactivate(this.muzzleFlashPool);
    }

    hasActiveC4() {
        return this.c4Bombs.length > 0;
    }

    createHumanoidMesh(role = 'civilian') {
        const group = new THREE.Group();
        let shirtMat = this._shared.shirtMats.civ[Math.floor(Math.random() * this._shared.shirtMats.civ.length)];
        let hasHat = false;
        let isArmed = role !== 'civilian';
        const skinMat = role === 'player'
            ? this._shared.skinMats[0]
            : this._shared.skinMats[Math.floor(Math.random() * this._shared.skinMats.length)];
        const pantsMat = (role === 'police' || role === 'swat') ? this._shared.pantsDarkMat : this._shared.pantsJeansMat;

        if (role === 'player') {
            shirtMat = this._shared.shirtMats.player;
        } else if (role === 'police') {
            shirtMat = this._shared.shirtMats.police;
            hasHat = true;
        } else if (role === 'swat') {
            shirtMat = this._shared.shirtMats.swat;
            hasHat = true;
        } else if (role === 'red_gang' || role === 'rival' || role === 'gang') {
            shirtMat = this._shared.shirtMats.red_gang;
        } else if (role === 'blue_gang' || role === 'ally') {
            shirtMat = this._shared.shirtMats.blue_gang;
        }

        // Ground contact shadow
        const shadow = new THREE.Mesh(this._shared.shadowDiscGeo, this._shared.shadowMat);
        shadow.position.y = 0.03;
        group.add(shadow);

        // Tapered Torso & Waist Belt
        const torso = new THREE.Mesh(this._shared.torsoGeo, shirtMat);
        torso.position.y = 1.18;
        torso.castShadow = true;
        group.add(torso);

        const belt = new THREE.Mesh(this._shared.beltGeo, this._shared.beltMat);
        belt.position.y = 0.81;
        group.add(belt);

        // Rounded Head + Visor/Sunglasses + Hair/Police Cap
        const head = new THREE.Mesh(this._shared.headGeo, skinMat);
        head.position.y = 1.80;
        head.castShadow = true;
        group.add(head);

        const visor = new THREE.Mesh(this._shared.visorGeo, this._shared.visorMat);
        visor.position.set(0, 1.82, 0.18);
        group.add(visor);

        if (hasHat) {
            const hat = new THREE.Mesh(this._shared.hatGeo, this._shared.hatMat);
            hat.position.y = 2.02;
            const brim = new THREE.Mesh(this._shared.hatBrimGeo, this._shared.visorMat);
            brim.position.set(0, 1.95, 0.16);
            group.add(hat, brim);
        } else {
            const hair = new THREE.Mesh(this._shared.hairGeo, this._shared.hairMat);
            hair.position.y = 1.83;
            group.add(hair);
        }

        // Articulated Legs with Shoes (pivoted cleanly around hip)
        const legL = new THREE.Group();
        legL.position.set(-0.17, 0.78, 0);
        const legLMesh = new THREE.Mesh(this._shared.legGeo, pantsMat);
        legLMesh.position.y = -0.34;
        legLMesh.castShadow = true;
        const shoeL = new THREE.Mesh(this._shared.shoeGeo, this._shared.shoeMat);
        shoeL.position.set(0, -0.71, 0.04);
        legL.add(legLMesh, shoeL);

        const legR = new THREE.Group();
        legR.position.set(0.17, 0.78, 0);
        const legRMesh = new THREE.Mesh(this._shared.legGeo, pantsMat);
        legRMesh.position.y = -0.34;
        legRMesh.castShadow = true;
        const shoeR = new THREE.Mesh(this._shared.shoeGeo, this._shared.shoeMat);
        shoeR.position.set(0, -0.71, 0.04);
        legR.add(legRMesh, shoeR);

        // Articulated Arms with Skin Hands + Properly Aligned Weapon Mount
        const armL = new THREE.Group();
        armL.position.set(-0.44, 1.46, 0);
        const armLMesh = new THREE.Mesh(this._shared.armGeo, shirtMat);
        armLMesh.position.y = -0.26;
        armLMesh.castShadow = true;
        const handL = new THREE.Mesh(this._shared.handGeo, skinMat);
        handL.position.y = -0.56;
        armL.add(armLMesh, handL);

        const armR = new THREE.Group();
        armR.position.set(0.44, 1.46, 0);
        const armRMesh = new THREE.Mesh(this._shared.armGeo, shirtMat);
        armRMesh.position.y = -0.26;
        armRMesh.castShadow = true;
        const handR = new THREE.Mesh(this._shared.handGeo, skinMat);
        handR.position.y = -0.56;

        // Weapon mount rotated +90 deg X so when armR aims forward (-90 deg X), weapon points +Z upright!
        const weaponMount = new THREE.Group();
        weaponMount.position.set(0, -0.56, 0.04);
        weaponMount.rotation.x = Math.PI / 2;
        armR.add(armRMesh, handR, weaponMount);

        const limbs = { group, legL, legR, armL, armR, weaponMount };
        if (isArmed) {
            this.setCharacterWeapon(limbs, role === 'swat' ? 2 : 1);
            if (role !== 'player') {
                armR.rotation.x = -1.35;
            }
        }

        group.add(legL, legR, armL, armR);
        return limbs;
    }

    setCharacterWeapon(limbs, wepIdx) {
        if (!limbs?.weaponMount) return;
        const mount = limbs.weaponMount;
        while (mount.children.length > 0) {
            const c = mount.children.pop();
            mount.remove(c);
            c.geometry?.dispose?.();
        }
        const addBox = (w, h, d, mat, x = 0, y = 0, z = 0) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
            m.position.set(x, y, z);
            mount.add(m);
            return m;
        };
        if (wepIdx === 0) { // Knife
            addBox(0.05, 0.14, 0.06, this._shared.wepWoodMat, 0, 0, 0.04);
            addBox(0.03, 0.06, 0.34, this._shared.wepSteelMat, 0, 0.06, 0.22);
        } else if (wepIdx === 1) { // Pistol
            addBox(0.06, 0.12, 0.08, this._shared.gunMetalMat, 0, -0.02, 0.04);
            addBox(0.07, 0.08, 0.32, this._shared.wepSteelMat, 0, 0.06, 0.14);
        } else if (wepIdx === 2) { // Shotgun
            addBox(0.08, 0.11, 0.24, this._shared.wepWoodMat, 0, 0.02, 0.02);
            addBox(0.07, 0.09, 0.56, this._shared.gunMetalMat, 0, 0.06, 0.28);
            addBox(0.08, 0.07, 0.22, this._shared.wepWoodMat, 0, 0.01, 0.30);
        } else if (wepIdx === 3) { // Minigun
            addBox(0.20, 0.20, 0.42, this._shared.gunMetalMat, 0, 0.0, 0.12);
            addBox(0.14, 0.14, 0.56, this._shared.wepSteelMat, 0, 0.02, 0.46);
        } else if (wepIdx === 4) { // Flamer
            addBox(0.11, 0.14, 0.48, this._shared.wepOrangeMat, 0, 0.03, 0.22);
            addBox(0.06, 0.06, 0.24, this._shared.wepSteelMat, 0, 0.05, 0.50);
        } else if (wepIdx === 5) { // Laser
            addBox(0.09, 0.13, 0.54, this._shared.gunMetalMat, 0, 0.04, 0.22);
            addBox(0.10, 0.05, 0.44, this._shared.wepCyanGlowMat, 0, 0.11, 0.28);
        } else if (wepIdx === 6) { // Grenade
            const g = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), this._shared.wepOliveMat);
            g.position.set(0, 0.04, 0.08);
            mount.add(g);
        } else if (wepIdx === 7) { // Rocket Launcher
            addBox(0.16, 0.16, 0.92, this._shared.wepOliveMat, 0, 0.08, 0.22);
            addBox(0.18, 0.18, 0.14, this._shared.wepOrangeMat, 0, 0.08, 0.68);
        } else if (wepIdx === 8) { // C4
            addBox(0.16, 0.09, 0.22, this._shared.c4Mat, 0, 0.03, 0.10);
        } else { // Turret kit
            addBox(0.20, 0.16, 0.20, this._shared.turretHeadMat, 0, 0.04, 0.12);
        }
    }

    spawnPed(x, z, role = 'civilian', forcedName = null) {
        const c = this.createHumanoidMesh(role);
        const y = this.world.getSurfaceElevation(x, z);
        c.group.position.set(x, y, z);
        this.scene.add(c.group);

        let hp = 55;
        if (role === 'police') hp = 85;
        else if (role === 'swat') hp = 150;
        else if (role === 'red_gang' || role === 'rival' || role === 'blue_gang') hp = 95;

        let name = forcedName;
        if (!name) {
            if (role === 'police') name = 'Officer';
            else if (role === 'swat') name = 'SWAT';
            else if (role === 'civilian') name = 'Civilian';
            else {
                const used = new Set(this.peds.filter(p => !p.dead).map(p => p.name));
                name = RIVAL_NAMES.find(n => !used.has(n)) || RIVAL_NAMES[this.peds.length % RIVAL_NAMES.length];
            }
        }

        const ped = {
            id: this._nextPedId++,
            mesh: c.group,
            limbs: c,
            pos: c.group.position,
            vel: new THREE.Vector3(),
            heading: Math.random() * Math.PI * 2,
            role,
            name,
            hp,
            maxHp: hp,
            goalPos: null,
            fireCd: 0.4 + Math.random() * 0.9,
            walkCycle: Math.random() * 5,
            dead: false,
            deadTimer: 0,
            onFire: 0,
            coverTimer: 0,
            strafeDir: Math.random() < 0.5 ? 1 : -1,
            strafeTimer: 0.7 + Math.random() * 1.4,
            targetPed: null,
            retargetTimer: 0
        };
        this.peds.push(ped);
        return ped;
    }

    spawnParticle(x, y, z, vx, vy, vz, colorHex, scale = 1, life = 0.45, gravity = 0) {
        for (let i = 0; i < this.particlePool.length; i++) {
            const p = this.particlePool[i];
            if (!p.active) {
                p.active = true;
                p.mesh.visible = true;
                p.mesh.position.set(x, y, z);
                p.mesh.scale.setScalar(scale);
                p.mesh.material.color.setHex(colorHex);
                p.mesh.material.opacity = 0.92;
                p.vel.set(vx, vy, vz);
                p.life = life;
                p.maxLife = life;
                p.gravity = gravity;
                return;
            }
        }
    }

    spawnSmoke(x, y, z, colorHex) {
        this.spawnParticle(x, y, z, (Math.random() - 0.5) * 1.2, 3.2, (Math.random() - 0.5) * 1.2, colorHex, 1.5, 0.65, 0);
    }

    _acquireFromPool(pool) {
        for (let i = 0; i < pool.length; i++) {
            if (!pool[i].active) return pool[i];
        }
        return null;
    }

    spawnMuzzleFlash(pos, colorHex = 0xfef08a, scale = 1.0) {
        const fl = this._acquireFromPool(this.muzzleFlashPool);
        if (!fl) return;
        fl.active = true;
        fl.mesh.visible = true;
        fl.mesh.position.copy(pos);
        fl.mesh.scale.setScalar(scale);
        fl.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        fl.mesh.material.color.setHex(colorHex);
        fl.mesh.material.opacity = 0.95;
        fl.life = 0.06;
    }

    fireWeapon(origin, dir, wep, owner = 'player', killerName = null, killerId = null, attackerRole = null) {
        const norm = this._tmpA.copy(dir).normalize();
        this.audio.playWeapon(wep.id);
        const wIcon = wep.icon || '🔫';
        if (wep.type !== 'melee' && wep.type !== 'c4' && wep.type !== 'turret' && wep.type !== 'grenade') {
            this.spawnMuzzleFlash(
                origin,
                wep.type === 'laser' ? 0x22d3ee : (wep.type === 'rocket' ? 0xf97316 : 0xfef08a),
                wep.type === 'shotgun' || wep.type === 'rocket' ? 1.45 : 0.95
            );
        }

        if (wep.type === 'melee') {
            const hit = this._tmpB.copy(origin).addScaledVector(norm, 2.2);
            for (let i = 0; i < this.peds.length; i++) {
                const p = this.peds[i];
                if (!p.dead && p.id !== killerId && p.pos.distanceTo(hit) < 2.9) {
                    this.damagePed(p, wep.dmg, owner, norm.clone().multiplyScalar(10), killerName, wIcon);
                    if (owner === 'player') this.callbacks.onPlayerHitTarget?.(p.dead);
                }
            }
            for (let i = 0; i < this.vehicleMgr.vehicles.length; i++) {
                const v = this.vehicleMgr.vehicles[i];
                if (!v.destroyed && v.pos.distanceTo(hit) < 4.0) {
                    this.damageVehicle(v, wep.dmg * 0.6, owner);
                    if (owner === 'player') this.callbacks.onPlayerHitTarget?.(v.destroyed);
                }
            }
            return;
        }

        if (wep.type === 'shotgun') {
            this.spawnParticle(origin.x, origin.y, origin.z, norm.x * 6, 1, norm.z * 6, 0xfef08a, 1.3, 0.08, 0);
            for (let s = 0; s < 8; s++) {
                const sp = this._tmpC.copy(norm);
                sp.x += (Math.random() - 0.5) * (wep.spread || 0.13);
                sp.y += (Math.random() - 0.5) * 0.07;
                sp.z += (Math.random() - 0.5) * (wep.spread || 0.13);
                sp.normalize().multiplyScalar(wep.speed);
                this._spawnBullet(origin, sp, wep.range / wep.speed, wep.dmg, owner, wep.knock || 7, killerName, wIcon, killerId, attackerRole);
            }
            return;
        }

        if (wep.type === 'flame') {
            const f = this._acquireFromPool(this.flamePool);
            if (!f) return;
            const sp = this._tmpC.copy(norm);
            sp.x += (Math.random() - 0.5) * 0.16;
            sp.y += (Math.random() - 0.5) * 0.10;
            sp.z += (Math.random() - 0.5) * 0.16;
            sp.normalize();
            f.active = true;
            f.mesh.visible = true;
            f.pos.copy(origin);
            f.vel.copy(sp).multiplyScalar(wep.speed);
            f.life = 0.55;
            f.dmg = wep.dmg;
            f.owner = owner;
            f.killerName = killerName;
            f.killerId = killerId;
            f.attackerRole = attackerRole;
            f.wepIcon = wIcon;
            return;
        }

        if (wep.type === 'laser') {
            const l = this._acquireFromPool(this.laserPool);
            if (!l) return;
            l.active = true;
            l.mesh.visible = true;
            l.pos.copy(origin);
            l.vel.copy(norm).multiplyScalar(wep.speed);
            l.mesh.lookAt(origin.x + l.vel.x, origin.y + l.vel.y, origin.z + l.vel.z);
            l.life = wep.range / wep.speed;
            l.dmg = wep.dmg;
            l.owner = owner;
            l.killerName = killerName;
            l.killerId = killerId;
            l.attackerRole = attackerRole;
            l.wepIcon = wIcon;
            return;
        }

        if (wep.type === 'rocket') {
            const r = this._acquireFromPool(this.rocketPool);
            if (!r) return;
            r.active = true;
            r.mesh.visible = true;
            r.pos.copy(origin);
            r.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), norm);
            r.vel.copy(norm).multiplyScalar(wep.speed);
            r.life = 2.4;
            r.dmg = wep.dmg;
            r.owner = owner;
            r.killerName = killerName;
            r.killerId = killerId;
            r.attackerRole = attackerRole;
            r.wepIcon = wIcon;
            return;
        }

        if (wep.type === 'grenade') {
            const g = this._acquireFromPool(this.grenadePool);
            if (!g) return;
            g.active = true;
            g.mesh.visible = true;
            g.pos.copy(origin);
            g.vel.copy(norm).multiplyScalar(wep.speed);
            g.vel.y += 10;
            g.life = 2.1;
            g.dmg = wep.dmg;
            g.owner = owner;
            g.killerName = killerName;
            g.killerId = killerId;
            g.attackerRole = attackerRole;
            g.wepIcon = wIcon;
            return;
        }

        if (wep.type === 'c4') {
            const mesh = new THREE.Mesh(this._shared.c4Geo, this._shared.c4Mat);
            mesh.position.copy(origin);
            this.scene.add(mesh);
            const vel = norm.clone().multiplyScalar(wep.speed);
            vel.y += 6;
            this.c4Bombs.push({ mesh, pos: mesh.position, vel, stuckVeh: null, stuckOffset: new THREE.Vector3(), dmg: wep.dmg });
            this.callbacks.onToast?.('C4 PLANTED! TAP DET OR PRESS [G]', 'text-amber');
            return;
        }

        if (wep.type === 'turret') {
            const grp = new THREE.Group();
            const base = new THREE.Mesh(this._shared.turretBaseGeo, this._shared.turretBaseMat);
            base.position.y = 0.3;
            const head = new THREE.Mesh(this._shared.turretHeadGeo, this._shared.turretHeadMat);
            head.position.y = 0.85;
            grp.add(base, head);
            const sy = this.world.getSurfaceElevation(origin.x, origin.z);
            grp.position.set(origin.x, sy, origin.z);
            this.scene.add(grp);
            this.turrets.push({ mesh: grp, head, pos: grp.position, life: 35, fireCd: 0 });
            this.callbacks.onToast?.('AUTO SENTRY TURRET DEPLOYED!', 'text-emerald');
            return;
        }

        const spread = wep.spread || 0.008;
        const shotDir = this._tmpC.copy(norm);
        shotDir.x += (Math.random() - 0.5) * spread;
        shotDir.y += (Math.random() - 0.5) * spread * 0.55;
        shotDir.z += (Math.random() - 0.5) * spread;
        shotDir.normalize();
        this.spawnParticle(origin.x, origin.y, origin.z, shotDir.x * 5, 1, shotDir.z * 5, 0xfbbf24, 0.95, 0.06, 0);
        this._spawnBullet(origin, shotDir.multiplyScalar(wep.speed), wep.range / wep.speed, wep.dmg, owner, wep.knock || 5, killerName, wIcon, killerId, attackerRole);
    }

    detonateC4() {
        if (this.c4Bombs.length === 0) return false;
        for (let i = 0; i < this.c4Bombs.length; i++) {
            const b = this.c4Bombs[i];
            this.explode(b.pos.clone(), 13, b.dmg, 'player', '🧨');
            this.scene.remove(b.mesh);
        }
        this.c4Bombs.length = 0;
        return true;
    }

    detonatePlayerTurrets() {
        if (this.turrets.length === 0) return false;
        for (let i = 0; i < this.turrets.length; i++) {
            const t = this.turrets[i];
            this.explode(t.pos.clone().add(new THREE.Vector3(0, 0.5, 0)), 8.5, 95, 'world');
            this.scene.remove(t.mesh);
        }
        this.turrets.length = 0;
        return true;
    }

    _spawnBullet(origin, vel, life, dmg, owner, knock = 5, killerName = null, wepIcon = '🔫', killerId = null, attackerRole = null) {
        const b = this._acquireFromPool(this.bulletPool);
        if (!b) return;
        b.active = true;
        b.mesh.visible = true;
        b.mesh.material = owner === 'player' ? this._shared.playerBulletMat : this._shared.enemyBulletMat;
        b.pos.copy(origin);
        b.mesh.lookAt(origin.x + vel.x, origin.y + vel.y, origin.z + vel.z);
        b.vel.copy(vel);
        b.life = life;
        b.dmg = dmg;
        b.owner = owner;
        b.knock = knock;
        b.killerName = killerName;
        b.killerId = killerId;
        b.attackerRole = attackerRole;
        b.wepIcon = wepIcon;
    }

    explode(pos, radius = 12, maxDmg = 175, owner = 'player', wepIcon = '💥', killerName = null) {
        this.audio.playExplosion();

        const sph = this._acquireFromPool(this.spherePool);
        if (sph) {
            sph.active = true;
            sph.mesh.visible = true;
            sph.mesh.position.copy(pos);
            sph.mesh.scale.setScalar(1);
            sph.mesh.material.opacity = 0.9;
            sph.life = 0.42;
            sph.maxLife = 0.42;
            sph.expandRate = radius * 2.6;
        }

        const ring = this._acquireFromPool(this.ringPool);
        if (ring) {
            ring.active = true;
            ring.mesh.visible = true;
            ring.mesh.position.set(pos.x, Math.max(0.22, pos.y), pos.z);
            ring.mesh.scale.setScalar(1);
            ring.mesh.material.opacity = 0.88;
            ring.life = 0.44;
            ring.maxLife = 0.44;
            ring.expandRate = radius * 2.7;
        }

        for (let i = 0; i < 20; i++) {
            const col = i % 2 === 0 ? 0xfacc15 : 0xf97316;
            this.spawnParticle(
                pos.x, pos.y, pos.z,
                (Math.random() - 0.5) * 28,
                5 + Math.random() * 20,
                (Math.random() - 0.5) * 28,
                col,
                1.2 + Math.random() * 0.9,
                0.55,
                22
            );
        }

        const vehicles = this.vehicleMgr.vehicles;
        for (let i = 0; i < vehicles.length; i++) {
            const v = vehicles[i];
            if (v.destroyed) continue;
            const d = v.pos.distanceTo(pos);
            if (d < radius) {
                const f = 1 - d / radius;
                this.damageVehicle(v, maxDmg * f, owner);
                v.vel.add(v.pos.clone().sub(pos).normalize().multiplyScalar(22 * f));
                v.vy += 8 * f;
            }
        }

        for (let i = 0; i < this.peds.length; i++) {
            const p = this.peds[i];
            if (p.dead) continue;
            const d = p.pos.distanceTo(pos);
            if (d < radius) {
                const f = 1 - d / radius;
                const push = p.pos.clone().sub(pos).normalize().multiplyScalar(18 * f);
                push.y = 8 * f;
                this.damagePed(p, maxDmg * f, owner, push, killerName, wepIcon);
            }
        }

        for (let i = 0; i < this.world.props.length; i++) {
            const pr = this.world.props[i];
            if (pr.intact && pr.pos.distanceTo(pos) < radius) {
                this.breakProp(pr, pr.pos.clone().sub(pos).normalize().multiplyScalar(18), owner);
            }
        }

        this.callbacks.onExplosionShake?.(pos, radius);
        this.callbacks.onPlayerExplosionCheck?.(pos, radius, maxDmg);
    }

    breakProp(prop, impulseVec, attacker = 'world') {
        if (!prop.intact) return;
        prop.intact = false;
        prop.vel.copy(impulseVec).add(new THREE.Vector3(0, 8, 0));
        prop.angVel.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);

        if (prop.type === 'barrel') {
            this.explode(prop.pos.clone(), 10.5, 145, attacker);
        } else if (prop.type === 'hydrant') {
            prop.geyserTimer = 5.0;
            this.audio.playCrash(0.4);
        } else {
            for (let i = 0; i < 8; i++) {
                this.spawnParticle(
                    prop.pos.x, prop.pos.y + 2, prop.pos.z,
                    (Math.random() - 0.5) * 10, Math.random() * 9, (Math.random() - 0.5) * 10,
                    0xfef08a, 0.7, 0.35, 18
                );
            }
        }
    }

    damageVehicle(veh, dmg, attacker = 'player') {
        if (veh.destroyed) return;
        veh.hp -= dmg;
        if (veh.hp <= 0) {
            veh.hp = 0;
            veh.destroyed = true;
            veh.bodyMat.color.setHex(0x18181b);
            this.explode(veh.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), 13, 150, attacker);

            this.callbacks.onVehicleWrecked?.(veh, attacker);
            if (attacker === 'player') {
                this.callbacks.onChaosReward?.(125000, 75, 'VEHICLE WRECKED', veh.pos);
            }
            if (veh.driver === 'player') {
                this.callbacks.onPlayerVehicleDestroyed?.();
            }
        }
    }

    damagePed(ped, dmg, attacker = 'player', knockback = null, killerName = null, wepIcon = '🔫') {
        if (ped.dead) return;
        ped.hp -= dmg;
        if (ped.hp > 0 && (ped.role === 'rival' || ped.role === 'red_gang' || ped.role === 'blue_gang')) {
            ped.coverTimer = Math.max(ped.coverTimer || 0, 1.35);
        }
        this.spawnParticle(ped.pos.x, ped.pos.y + 1.3, ped.pos.z, 0, 3, 0, 0xef4444, 0.7, 0.22, 10);

        if (knockback) {
            ped.vel.add(knockback);
        }

        if (ped.hp <= 0) {
            ped.dead = true;
            ped.deadTimer = 3.0;
            ped.mesh.scale.y = 1.0;
            ped.mesh.rotation.x = Math.PI / 2;
            const floorY = this.world.getSurfaceElevation(ped.pos.x, ped.pos.z);
            if (!knockback) ped.pos.y = floorY + 0.24;

            if (attacker === 'player') {
                this.callbacks.onKill?.(ped, wepIcon);
                if (ped.role === 'police' || ped.role === 'swat') {
                    this.callbacks.onChaosReward?.(50000, 60, 'LAW TAKEDOWN', ped.pos);
                } else if (ped.role === 'red_gang' || ped.role === 'rival') {
                    this.callbacks.onChaosReward?.(85000, 25, 'RIVAL ELIMINATED', ped.pos);
                    this.callbacks.onGangKill?.(ped.role);
                } else {
                    this.callbacks.onChaosReward?.(15000, 35, null, ped.pos);
                }
            } else {
                if (ped.role === 'blue_gang') {
                    this.callbacks.onGangKill?.('blue_gang');
                }
                if (killerName && ped.role !== 'civilian') {
                    this.callbacks.onAIKill?.(killerName, ped.name || 'Rival', wepIcon);
                }
            }
        }
    }

    handleVehiclePedHits(veh, speed, playerPos = null, playerHasVehicle = true) {
        const radius = veh.spec.width * 0.78;
        const dmg = veh.spec.hasRam ? 999 : speed * 4.5;
        for (let i = 0; i < this.peds.length; i++) {
            const p = this.peds[i];
            if (p.dead) continue;
            if (veh.aiRole === 'swag_hunter_red' && p.role === 'red_gang') continue;
            if (veh.aiRole === 'swag_hunter_blue' && p.role === 'blue_gang') continue;
            if (p.pos.distanceTo(veh.pos) < radius) {
                const knock = this._tmpA.copy(veh.vel).multiplyScalar(0.5);
                knock.y = 7.5;
                this.damagePed(p, dmg, veh.driver === 'player' ? 'player' : 'ai', knock.clone(), veh.racerName || null, '🚗');
            }
        }

        if (!playerHasVehicle && playerPos && veh.driver !== 'player' && (veh._ramHitCd || 0) <= 0) {
            const pRadius = veh.spec.width * 0.82 + 0.55;
            if (veh.pos.distanceTo(playerPos) < pRadius && Math.abs(veh.pos.y - playerPos.y) < 2.2) {
                veh._ramHitCd = 0.7;
                const ramDmg = Math.min(48, Math.max(16, speed * 1.4));
                this.audio.playCrash(Math.min(1, speed / 38));
                this.callbacks.onPlayerHit?.(ramDmg, veh.racerName || 'Syndicate Driver', '🚗');
            }
        }
    }

    updatePoliceEscalation(dt, wantedLevel, activePos, activeHeading) {
        if (wantedLevel <= 0) {
            this.roadblockSpawnedStar = 0;
            return;
        }

        if ((wantedLevel === 3 || wantedLevel === 5) && this.roadblockSpawnedStar < wantedLevel) {
            this.roadblockSpawnedStar = wantedLevel;
            const fwdX = Math.sin(activeHeading);
            const fwdZ = Math.cos(activeHeading);
            const rx = Math.max(-this.world.halfWorld + 10, Math.min(this.world.halfWorld - 10, activePos.x + fwdX * 50));
            const rz = Math.max(-this.world.halfWorld + 10, Math.min(this.world.halfWorld - 10, activePos.z + fwdZ * 50));
            if (!this.world.isInWater(rx, rz)) {
                this.vehicleMgr.spawn('swat', rx - fwdZ * 4, rz + fwdX * 4, activeHeading + Math.PI / 2, 'roadblock');
                this.vehicleMgr.spawn('swat', rx + fwdZ * 4, rz - fwdX * 4, activeHeading + Math.PI / 2, 'roadblock');
                this.spawnPed(rx, rz, 'swat');
                this.callbacks.onToast?.('SWAT ROADBLOCK AHEAD!', 'text-amber');
            }
        }

        this.copSpawnTimer -= dt;
        let activeCops = 0;
        for (let i = 0; i < this.vehicleMgr.vehicles.length; i++) {
            const v = this.vehicleMgr.vehicles[i];
            if (!v.destroyed && v.aiRole === 'police') activeCops++;
        }

        if (this.copSpawnTimer <= 0 && activeCops < Math.min(6, wantedLevel + 1)) {
            this.copSpawnTimer = 4.0;
            const a = Math.random() * Math.PI * 2;
            const sx = Math.max(-this.world.halfWorld, Math.min(this.world.halfWorld, activePos.x + Math.cos(a) * 58));
            const sz = Math.max(-this.world.halfWorld, Math.min(this.world.halfWorld, activePos.z + Math.sin(a) * 58));
            if (!this.world.isInWater(sx, sz)) {
                let unit = 'cop';
                if (wantedLevel >= 5) unit = 'tank';
                else if (wantedLevel >= 3) unit = 'swat';
                this.vehicleMgr.spawn(unit, sx, sz, a + Math.PI, 'police');
                this.spawnPed(sx + 2, sz, wantedLevel >= 3 ? 'swat' : 'police');
            }
        }
    }

    updateAll(dt, playerPos, hasVehicleOrRC, isPlayerFiring, wantedLevel) {
        this._updatePeds(dt, playerPos, isPlayerFiring, wantedLevel);
        this._updateTurrets(dt);
        this._updateC4(dt);
        this._updateProps(dt);
        this._updateProjectilePool(this.bulletPool, dt, playerPos, hasVehicleOrRC);
        this._updateProjectilePool(this.laserPool, dt, playerPos, hasVehicleOrRC);
        this._updateProjectilePool(this.flamePool, dt, playerPos, hasVehicleOrRC);
        this._updateProjectilePool(this.rocketPool, dt, playerPos, hasVehicleOrRC);
        this._updateProjectilePool(this.grenadePool, dt, playerPos, hasVehicleOrRC);
        this._updateParticles(dt);
    }

    _updatePeds(dt, playerPos, isPlayerFiring, wantedLevel) {
        for (let i = this.peds.length - 1; i >= 0; i--) {
            const p = this.peds[i];
            const surfY = this.world.getSurfaceElevation(p.pos.x, p.pos.z);

            if (p.dead) {
                p.deadTimer -= dt;
                if (p.pos.y > surfY + 0.24 || p.vel.lengthSq() > 0.2) {
                    p.vel.y -= 24 * dt;
                    p.pos.addScaledVector(p.vel, dt);
                    if (p.pos.y <= surfY + 0.24) {
                        p.pos.y = surfY + 0.24;
                        p.vel.multiplyScalar(0.55);
                        p.vel.y = 0;
                    }
                }
                if (p.deadTimer <= 0) {
                    this.scene.remove(p.mesh);
                    this.peds.splice(i, 1);
                }
                continue;
            }

            if (p.onFire > 0) {
                p.onFire -= dt;
                this.damagePed(p, 22 * dt, 'player');
                this.spawnParticle(p.pos.x, p.pos.y + 1.2, p.pos.z, 0, 3, 0, 0xf97316, 0.75, 0.25, 0);
            }

            const dP = p.pos.distanceTo(playerPos);
            if (p.role === 'police' || p.role === 'swat' || p.role === 'rival' || p.role === 'red_gang') {
                p.retargetTimer = (p.retargetTimer || 0) - dt;
                p.coverTimer = Math.max(0, (p.coverTimer || 0) - dt);
                p.strafeTimer = (p.strafeTimer || 0) - dt;
                if (p.strafeTimer <= 0) {
                    p.strafeTimer = 0.8 + Math.random() * 1.4;
                    p.strafeDir = Math.random() < 0.5 ? 1 : -1;
                }

                let targetPos = playerPos;
                let targetDist = dP;
                let targetKind = 'player';

                if (p.role === 'rival') {
                    // Autonomous Brawl contender: picks the closest live opponent (rival OR player) across the city!
                    if (p.targetPed && !p.targetPed.dead && p.retargetTimer > 0) {
                        const td = p.pos.distanceTo(p.targetPed.pos);
                        if (td < dP * 1.15 && td < 95) {
                            targetDist = td;
                            targetPos = p.targetPed.pos;
                            targetKind = 'rival';
                        }
                    }
                    if (targetKind === 'player' || p.retargetTimer <= 0) {
                        p.retargetTimer = 1.6 + Math.random() * 1.4;
                        let bestRival = null;
                        let bestDist = dP;
                        for (let e = 0; e < this.peds.length; e++) {
                            const o = this.peds[e];
                            if (o === p || o.dead || o.role !== 'rival') continue;
                            const d = p.pos.distanceTo(o.pos);
                            if (d < bestDist) {
                                bestDist = d;
                                bestRival = o;
                            }
                        }
                        if (bestRival && bestDist < dP * 1.05) {
                            p.targetPed = bestRival;
                            targetDist = bestDist;
                            targetPos = bestRival.pos;
                            targetKind = 'rival';
                        } else {
                            p.targetPed = null;
                        }
                    }
                } else if (p.role === 'red_gang') {
                    for (let e = 0; e < this.peds.length; e++) {
                        const o = this.peds[e];
                        if (o.dead || o.role !== 'blue_gang') continue;
                        const d = p.pos.distanceTo(o.pos);
                        if (d < 38 && d < targetDist) {
                            targetDist = d;
                            targetPos = o.pos;
                            targetKind = 'blue_gang';
                        }
                    }
                }

                // Cover crouch visual when hurt or hugging cover
                const inCoverNow = p.coverTimer > 0 || (p.hp < (p.maxHp || 95) * 0.55 && this.world.isNearCover(p.pos, 2.2));
                p.mesh.scale.y = inCoverNow ? 0.80 : 1.0;

                // If AI has a priority objective (e.g. carrying Swag back to base) or tactical mode objective
                let moveTarget = targetPos;
                let moveDist = targetDist;
                let stopDist = 11.5;
                if (p.priorityGoal && p.goalPos) {
                    moveTarget = p.goalPos;
                    moveDist = p.pos.distanceTo(p.goalPos);
                    stopDist = 1.5;
                } else if (p.goalPos && targetDist > 24) {
                    moveTarget = p.goalPos;
                    moveDist = p.pos.distanceTo(p.goalPos);
                    stopDist = 3.0;
                }

                const navTarget = this.world.getNavTarget ? this.world.getNavTarget(p.pos, moveTarget) : moveTarget;
                this._tmpB.copy(navTarget).sub(p.pos);
                this._tmpB.y = 0;
                if (this._tmpB.lengthSq() > 0.01) {
                    p.heading = Math.atan2(this._tmpB.x, this._tmpB.z);
                }

                const prevPedX = p.pos.x;
                const prevPedZ = p.pos.z;
                if (moveDist > stopDist && moveDist < 480) {
                    const moveSpd = p.swagPursuit ? 9.3 : (p.priorityGoal ? 8.3 : 7.8);
                    const fwd = this._tmpB.normalize();
                    p.pos.addScaledVector(fwd, moveSpd * dt);
                    if (!p.priorityGoal && targetDist < 34) {
                        // Lateral weave / peek around cover
                        const latX = -fwd.z * p.strafeDir;
                        const latZ = fwd.x * p.strafeDir;
                        p.pos.x += latX * (inCoverNow ? 5.2 : 3.2) * dt;
                        p.pos.z += latZ * (inCoverNow ? 5.2 : 3.2) * dt;
                    }
                    p.walkCycle += dt * 10;
                    p.limbs.legL.rotation.x = Math.sin(p.walkCycle) * 0.6;
                    p.limbs.legR.rotation.x = -Math.sin(p.walkCycle) * 0.6;
                } else if (!p.priorityGoal && targetDist <= stopDist && targetDist > 2.5) {
                    // Strafe / peek laterally even when at firing range so fighters take cover & dodge!
                    const fwd = this._tmpB.normalize();
                    const latX = -fwd.z * p.strafeDir;
                    const latZ = fwd.x * p.strafeDir;
                    p.pos.x += latX * (inCoverNow ? 5.4 : 3.5) * dt;
                    p.pos.z += latZ * (inCoverNow ? 5.4 : 3.5) * dt;
                    p.walkCycle += dt * 7;
                    p.limbs.legL.rotation.x = Math.sin(p.walkCycle) * 0.4;
                    p.limbs.legR.rotation.x = -Math.sin(p.walkCycle) * 0.4;
                }
                if (this.world.isInWater(p.pos.x, p.pos.z)) {
                    p.pos.x = prevPedX;
                    p.pos.z = prevPedZ;
                }

                p.fireCd -= dt;
                const engage = (p.role === 'police' || p.role === 'swat') ? wantedLevel > 0 : true;
                if (engage && targetDist < 48 && p.fireCd <= 0) {
                    const hasLOS = this.world.hasLineOfSight(
                        p.pos.x, p.pos.y + 1.35, p.pos.z,
                        targetPos.x, targetPos.y + 1.25, targetPos.z
                    );
                    if (hasLOS) {
                        p.fireCd = p.role === 'swat' ? 0.82 : (p.role === 'rival' ? 0.95 : 1.05);
                        if (!p.priorityGoal) {
                            this._tmpB.copy(targetPos).sub(p.pos);
                            this._tmpB.y = 0;
                            if (this._tmpB.lengthSq() > 0.01) p.heading = Math.atan2(this._tmpB.x, this._tmpB.z);
                        }

                        this._tmpA.set(targetPos.x, targetPos.y + 1.15, targetPos.z)
                            .sub(this._tmpC.set(p.pos.x, p.pos.y + 1.35, p.pos.z)).normalize();
                        this._tmpC.set(p.pos.x, p.pos.y + 1.35, p.pos.z).addScaledVector(this._tmpA, 0.8);
                        this.fireWeapon(
                            this._tmpC,
                            this._tmpA,
                            p.role === 'swat' ? WEAPON_SPECS[2] : WEAPON_SPECS[1],
                            'enemy',
                            p.name,
                            p.id,
                            p.role
                        );
                    } else {
                        // Flank around obstacle if blocked by cover
                        p.fireCd = 0.25;
                        p.strafeDir = (p.id % 2 === 0 ? 1 : -1);
                    }
                }
            } else if (p.role === 'blue_gang') {
                let targetE = null;
                let bestD = p.priorityGoal ? 22 : 48;
                for (let e = 0; e < this.peds.length; e++) {
                    const o = this.peds[e];
                    if (!o.dead && (o.role === 'red_gang' || o.role === 'rival')) {
                        const d = p.pos.distanceTo(o.pos);
                        if (d < bestD) { bestD = d; targetE = o; }
                    }
                }
                const prevBlueX = p.pos.x;
                const prevBlueZ = p.pos.z;
                if (p.priorityGoal && p.goalPos) {
                    const navB = this.world.getNavTarget ? this.world.getNavTarget(p.pos, p.goalPos) : p.goalPos;
                    this._tmpA.copy(navB).sub(p.pos);
                    this._tmpA.y = 0;
                    if (this._tmpA.lengthSq() > 0.01) {
                        p.heading = Math.atan2(this._tmpA.x, this._tmpA.z);
                        p.pos.addScaledVector(this._tmpA.normalize(), 8.3 * dt);
                        p.walkCycle += dt * 10;
                        p.limbs.legL.rotation.x = Math.sin(p.walkCycle) * 0.6;
                        p.limbs.legR.rotation.x = -Math.sin(p.walkCycle) * 0.6;
                    }
                    if (targetE) {
                        p.fireCd -= dt;
                        if (p.fireCd <= 0) {
                            p.fireCd = 0.72;
                            this._tmpB.set(p.pos.x, p.pos.y + 1.4, p.pos.z);
                            this._tmpC.set(targetE.pos.x, targetE.pos.y + 1.15, targetE.pos.z).sub(this._tmpB).normalize();
                            this.fireWeapon(this._tmpB, this._tmpC, WEAPON_SPECS[1], 'ai_ally', p.name);
                        }
                    }
                } else if (targetE) {
                    this._tmpA.copy(targetE.pos).sub(p.pos);
                    this._tmpA.y = 0;
                    p.heading = Math.atan2(this._tmpA.x, this._tmpA.z);
                    if (bestD > 16) {
                        p.pos.addScaledVector(this._tmpA.normalize(), 7.4 * dt);
                        p.walkCycle += dt * 10;
                        p.limbs.legL.rotation.x = Math.sin(p.walkCycle) * 0.6;
                        p.limbs.legR.rotation.x = -Math.sin(p.walkCycle) * 0.6;
                    }
                    p.fireCd -= dt;
                    if (p.fireCd <= 0) {
                        p.fireCd = 0.72;
                        this._tmpB.set(p.pos.x, p.pos.y + 1.4, p.pos.z);
                        this._tmpC.set(targetE.pos.x, targetE.pos.y + 1.15, targetE.pos.z).sub(this._tmpB).normalize();
                        this.fireWeapon(this._tmpB, this._tmpC, WEAPON_SPECS[1], 'ai_ally', p.name);
                    }
                } else if (p.goalPos && p.pos.distanceTo(p.goalPos) > 4) {
                    const navB = this.world.getNavTarget ? this.world.getNavTarget(p.pos, p.goalPos) : p.goalPos;
                    this._tmpA.copy(navB).sub(p.pos);
                    this._tmpA.y = 0;
                    p.heading = Math.atan2(this._tmpA.x, this._tmpA.z);
                    p.pos.addScaledVector(this._tmpA.normalize(), 7.6 * dt);
                    p.walkCycle += dt * 10;
                    p.limbs.legL.rotation.x = Math.sin(p.walkCycle) * 0.6;
                    p.limbs.legR.rotation.x = -Math.sin(p.walkCycle) * 0.6;
                }
                if (this.world.isInWater(p.pos.x, p.pos.z)) {
                    p.pos.x = prevBlueX;
                    p.pos.z = prevBlueZ;
                }
            } else {
                let spd = 3.2;
                if (dP < 18 && (isPlayerFiring || wantedLevel > 0)) {
                    this._tmpA.copy(p.pos).sub(playerPos);
                    this._tmpA.y = 0;
                    p.heading = Math.atan2(this._tmpA.x, this._tmpA.z);
                    spd = 8.4;
                } else if (Math.random() < 0.02) {
                    p.heading += (Math.random() - 0.5) * 2;
                }
                const prevCivX = p.pos.x;
                const prevCivZ = p.pos.z;
                p.pos.x += Math.sin(p.heading) * spd * dt;
                p.pos.z += Math.cos(p.heading) * spd * dt;
                if (this.world.isInWater(p.pos.x, p.pos.z)) {
                    p.pos.x = prevCivX;
                    p.pos.z = prevCivZ;
                    p.heading += Math.PI * 0.75;
                }
                p.walkCycle += dt * spd * 2.1;
                p.limbs.legL.rotation.x = Math.sin(p.walkCycle) * 0.55;
                p.limbs.legR.rotation.x = -Math.sin(p.walkCycle) * 0.55;
            }

            this.world.resolveCircleCollision(p.pos, 0.55);
            p.pos.y = this.world.getSurfaceElevation(p.pos.x, p.pos.z);
            p.mesh.position.copy(p.pos);
            p.mesh.rotation.y = p.heading;
        }
    }

    _updateTurrets(dt) {
        for (let i = this.turrets.length - 1; i >= 0; i--) {
            const t = this.turrets[i];
            t.life -= dt;
            if (t.life <= 0) {
                this.scene.remove(t.mesh);
                this.turrets.splice(i, 1);
                continue;
            }
            let target = null;
            let bestD = 48;
            for (let j = 0; j < this.peds.length; j++) {
                const p = this.peds[j];
                if (!p.dead && (p.role === 'police' || p.role === 'swat' || p.role === 'rival' || p.role === 'red_gang')) {
                    const d = t.pos.distanceTo(p.pos);
                    if (d < bestD) { bestD = d; target = p.pos; }
                }
            }
            if (target) {
                this._tmpA.copy(target).sub(t.pos);
                this._tmpA.y = 0;
                t.head.rotation.y = Math.atan2(this._tmpA.x, this._tmpA.z);
                t.fireCd -= dt;
                if (t.fireCd <= 0) {
                    t.fireCd = 0.25;
                    this._tmpB.set(t.pos.x, t.pos.y + 1.0, t.pos.z);
                    this._tmpC.set(target.x, target.y + 1.2, target.z).sub(this._tmpB).normalize();
                    this.fireWeapon(this._tmpB, this._tmpC, WEAPON_SPECS[1], 'player');
                }
            }
        }
    }

    _updateC4(dt) {
        const vehicles = this.vehicleMgr.vehicles;
        for (let i = 0; i < this.c4Bombs.length; i++) {
            const b = this.c4Bombs[i];
            if (!b.stuckVeh) {
                b.vel.y -= 24 * dt;
                b.pos.addScaledVector(b.vel, dt);
                if (this.world.resolveCircleCollision(b.pos, 0.25)) {
                    b.vel.x = 0;
                    b.vel.z = 0;
                }
                const sy = this.world.getSurfaceElevation(b.pos.x, b.pos.z) + 0.15;
                if (b.pos.y <= sy) {
                    b.pos.y = sy;
                    b.vel.set(0, 0, 0);
                }
                for (let j = 0; j < vehicles.length; j++) {
                    const v = vehicles[j];
                    if (!v.destroyed && v.pos.distanceTo(b.pos) < v.spec.width * 0.95) {
                        b.stuckVeh = v;
                        b.stuckOffset.copy(b.pos).sub(v.pos);
                        break;
                    }
                }
            } else if (!b.stuckVeh.destroyed) {
                b.pos.copy(b.stuckVeh.pos).add(b.stuckOffset);
            }
        }
    }

    _updateProps(dt) {
        for (let i = 0; i < this.world.props.length; i++) {
            const pr = this.world.props[i];
            if (!pr.intact) {
                if (pr.pos.y > 0.25 || pr.vel.lengthSq() > 0.1) {
                    pr.vel.y -= 24 * dt;
                    pr.pos.addScaledVector(pr.vel, dt);
                    pr.mesh.rotation.x += pr.angVel.x * dt;
                    pr.mesh.rotation.z += pr.angVel.z * dt;
                    if (pr.pos.y <= 0.25) {
                        pr.pos.y = 0.25;
                        pr.vel.multiplyScalar(0.3);
                        pr.angVel.multiplyScalar(0.3);
                    }
                }
                if (pr.geyserTimer > 0) {
                    pr.geyserTimer -= dt;
                    this.spawnParticle(
                        pr.pos.x, pr.pos.y + 0.5, pr.pos.z,
                        (Math.random() - 0.5) * 3, 14 + Math.random() * 5, (Math.random() - 0.5) * 3,
                        0x38bdf8, 0.9, 0.52, 22
                    );
                }
            }
        }
    }

    _updateProjectilePool(pool, dt, playerPos, hasVehicleOrRC) {
        const vehicles = this.vehicleMgr.vehicles;
        for (let i = 0; i < pool.length; i++) {
            const pr = pool[i];
            if (!pr.active) continue;
            pr.life -= dt;

            if (pr.type === 'grenade') {
                pr.vel.y -= 26 * dt;
                pr.pos.addScaledVector(pr.vel, dt);
                pr.mesh.rotation.x += 9 * dt;
                pr.mesh.rotation.z += 7 * dt;

                if (this.world.resolveCircleCollision(pr.pos, 0.28, this._hitNormal)) {
                    const dot = pr.vel.x * this._hitNormal.x + pr.vel.z * this._hitNormal.z;
                    if (dot < 0) {
                        pr.vel.x -= 1.55 * dot * this._hitNormal.x;
                        pr.vel.z -= 1.55 * dot * this._hitNormal.z;
                        pr.vel.multiplyScalar(0.7);
                    }
                }
                const gFloor = this.world.getSurfaceElevation(pr.pos.x, pr.pos.z) + 0.24;
                if (pr.pos.y <= gFloor) {
                    pr.pos.y = gFloor;
                    if (Math.abs(pr.vel.y) > 2.2) {
                        pr.vel.y = -pr.vel.y * 0.45;
                        pr.vel.x *= 0.78;
                        pr.vel.z *= 0.78;
                    } else {
                        pr.vel.y = 0;
                        pr.vel.x *= 0.88;
                        pr.vel.z *= 0.88;
                    }
                }
                if (pr.life <= 0) {
                    this.explode(pr.pos.clone(), 12.5, pr.dmg, pr.owner);
                    pr.active = false;
                    pr.mesh.visible = false;
                }
                continue;
            }

            if (pr.type === 'rocket' && Math.random() < 0.75) {
                this.spawnParticle(
                    pr.pos.x, pr.pos.y, pr.pos.z,
                    (Math.random() - 0.5) * 1.8, 1.2 + Math.random(), (Math.random() - 0.5) * 1.8,
                    Math.random() < 0.5 ? 0xf97316 : 0x94a3b8, 0.85, 0.28, 0
                );
            }

            const prevX = pr.pos.x;
            const prevY = pr.pos.y;
            const prevZ = pr.pos.z;
            pr.pos.addScaledVector(pr.vel, dt);
            const curX = pr.pos.x;
            const curY = pr.pos.y;
            const curZ = pr.pos.z;

            let hit = false;

            // 1. Check solid building/world obstacles first so cover blocks bullets cleanly
            const surfY = this.world.getSurfaceElevation(pr.pos.x, pr.pos.z);
            const hitWall = pr.pos.y <= surfY + 0.06 || this.world.resolveCircleCollision(pr.pos, 0.22, this._hitNormal);
            if (hitWall) {
                hit = true;
                if (pr.type === 'bullet' || pr.type === 'laser') {
                    const sparkCol = pr.type === 'laser' ? 0x22d3ee : 0xfef08a;
                    for (let sp = 0; sp < 3; sp++) {
                        this.spawnParticle(
                            pr.pos.x, Math.max(0.2, pr.pos.y), pr.pos.z,
                            (this._hitNormal.x + (Math.random() - 0.5)) * 7,
                            2 + Math.random() * 5,
                            (this._hitNormal.z + (Math.random() - 0.5)) * 7,
                            sparkCol, 0.45, 0.18, 18
                        );
                    }
                }
            }

            // 2. Swept Segment vs Vehicles (vehicles also block bullets when taking cover behind cars!)
            if (!hit) {
                for (let j = 0; j < vehicles.length; j++) {
                    const v = vehicles[j];
                    if (v.destroyed || (pr.owner === 'player' && v.driver === 'player')) continue;
                    const hitRad = Math.max(v.spec.width, v.spec.length * 0.55) * 0.65;
                    const cy = v.pos.y + v.spec.height * 0.55;
                    const dSq = distSqPointToSegment(v.pos.x, cy, v.pos.z, prevX, prevY, prevZ, curX, curY, curZ);
                    if (dSq <= hitRad * hitRad) {
                        hit = true;
                        const mult = pr.type === 'laser' && (v.spec.isHeli || v.spec.hasCannon) ? 2.2 : 1.0;
                        if (pr.type !== 'rocket') {
                            this.damageVehicle(v, pr.dmg * mult, pr.owner);
                            this._tmpVec.copy(pr.vel).normalize();
                            v.vel.addScaledVector(this._tmpVec, (pr.knock || 4) * 0.12);
                            for (let sp = 0; sp < 3; sp++) {
                                this.spawnParticle(
                                    v.pos.x, cy, v.pos.z,
                                    (Math.random() - 0.5) * 9, 2 + Math.random() * 6, (Math.random() - 0.5) * 9,
                                    0xfacc15, 0.5, 0.18, 20
                                );
                            }
                        }
                        if (pr.owner === 'player') {
                            this.callbacks.onPlayerHitTarget?.(v.destroyed);
                        }
                        break;
                    }
                }
            }

            // 3. Swept Segment vs Peds & Player
            if (!hit) {
                for (let j = 0; j < this.peds.length; j++) {
                    const p = this.peds[j];
                    if (p.dead) continue;
                    if (pr.killerId && p.id === pr.killerId) continue;
                    if (pr.owner !== 'player' && p.role === 'civilian') continue;
                    if (pr.owner === 'ai_ally' && p.role === 'blue_gang') continue;
                    if (pr.attackerRole === 'red_gang' && p.role === 'red_gang') continue;
                    if ((pr.attackerRole === 'police' || pr.attackerRole === 'swat') && (p.role === 'police' || p.role === 'swat')) continue;

                    const headSq = distSqPointToSegment(p.pos.x, p.pos.y + 1.80, p.pos.z, prevX, prevY, prevZ, curX, curY, curZ);
                    const bodySq = distSqPointToSegment(p.pos.x, p.pos.y + 1.08, p.pos.z, prevX, prevY, prevZ, curX, curY, curZ);
                    const isHeadshot = (pr.type === 'bullet' || pr.type === 'laser') && headSq <= 0.34;
                    if (isHeadshot || bodySq <= 0.78) {
                        hit = true;
                        if (pr.type === 'flame') p.onFire = 3.5;
                        if (pr.type !== 'rocket') {
                            const finalDmg = isHeadshot ? pr.dmg * 2.0 : pr.dmg;
                            const knockForce = (pr.knock || 5) * (isHeadshot ? 1.55 : 1.0);
                            const push = this._tmpVec.copy(pr.vel).normalize().multiplyScalar(knockForce);
                            push.y = isHeadshot ? 3.5 : 1.5;
                            this.damagePed(p, finalDmg, pr.owner, push, pr.killerName, pr.wepIcon || '🔫');
                            if (pr.owner === 'player') {
                                this.callbacks.onPlayerHitTarget?.(p.dead);
                                if (isHeadshot && p.dead) {
                                    this.callbacks.onFloatingLabel?.(p.pos, 'HEADSHOT!', '#facc15');
                                }
                            }
                        }
                        break;
                    }
                }
            }

            if (!hit && (pr.owner === 'enemy' || pr.owner === 'ai_skirmish') && !hasVehicleOrRC && pr.attackerRole !== 'blue_gang') {
                const pSq = distSqPointToSegment(playerPos.x, playerPos.y + 1.15, playerPos.z, prevX, prevY, prevZ, curX, curY, curZ);
                if (pSq <= 0.72) {
                    hit = true;
                    this.callbacks.onPlayerHit?.(pr.dmg * 0.8, pr.killerName, pr.wepIcon || '🔫');
                }
            }

            if (hit || pr.life <= 0) {
                if (pr.type === 'rocket') this.explode(pr.pos.clone(), 13.5, pr.dmg, pr.owner, pr.wepIcon || '🚀', pr.killerName);
                pr.active = false;
                pr.mesh.visible = false;
            }
        }
    }

    _updateParticles(dt) {
        for (let i = 0; i < this.particlePool.length; i++) {
            const p = this.particlePool[i];
            if (!p.active) continue;
            p.life -= dt;
            if (p.life <= 0) {
                p.active = false;
                p.mesh.visible = false;
                continue;
            }
            p.vel.y -= p.gravity * dt;
            p.mesh.position.addScaledVector(p.vel, dt);
            p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
        }

        const updateExpanding = pool => {
            for (let i = 0; i < pool.length; i++) {
                const p = pool[i];
                if (!p.active) continue;
                p.life -= dt;
                if (p.life <= 0) {
                    p.active = false;
                    p.mesh.visible = false;
                    continue;
                }
                const s = p.mesh.scale.x + p.expandRate * dt;
                p.mesh.scale.setScalar(s);
                p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
            }
        };
        updateExpanding(this.spherePool);
        updateExpanding(this.ringPool);

        for (let i = 0; i < this.muzzleFlashPool.length; i++) {
            const fl = this.muzzleFlashPool[i];
            if (!fl.active) continue;
            fl.life -= dt;
            if (fl.life <= 0) {
                fl.active = false;
                fl.mesh.visible = false;
            } else {
                fl.mesh.material.opacity = fl.life / 0.06;
            }
        }
    }
}
