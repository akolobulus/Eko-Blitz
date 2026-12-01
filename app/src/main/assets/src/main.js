import * as THREE from 'https://esm.sh/three@0.160.0';
import { AudioEngine } from './audio.js';
import { InputManager } from './controls.js';
import { WorldBuilder, CITIES } from './world.js';
import { VehicleManager } from './vehicles.js';
import { CombatAndAI, WEAPON_SPECS } from './combat.js';
import { GameModeManager, CORE_MODES, STORY_CHAPTERS, CAMPAIGN_EPISODES, ARENA_MODES, MODE_TUTORIALS } from './modes.js';
import { UIManager } from './ui.js';
import { MembersManager } from './members.js';

const DEMO_REEL = [
    {
        mode: 'swag',
        city: 'lagos',
        title: '💼 CAPTURE THE SWAG · LAGOS (EKO)',
        sub: 'HOW TO PLAY: Cross Third Mainland Bridge, steal the Golden Briefcase from Red Base & deliver it to Blue Base 3 times.',
        voice: 'Capture the Swag in Lagos. Cross Third Mainland Bridge, steal the golden briefcase from Red Base, and carry it back to your Blue Base three times before time runs out.',
        duration: 14,
        vehicle: 'vapour',
        wepIdx: 3,
        wantedHeat: 140
    },
    {
        mode: 'brawl',
        city: 'freedom',
        title: '💀 STREET BRAWL · FREEDOM CITY',
        sub: 'HOW TO PLAY: Battle rival street fighters on foot around Independence Park & rack up the highest KO score.',
        voice: 'Street Brawl in Freedom City. Battle rival street fighters around Independence Park, dodge crossfire, and rack up the highest knockout score.',
        duration: 13,
        vehicle: null,
        wepIdx: 5,
        wantedHeat: 220
    },
    {
        mode: 'race',
        city: 'housepark',
        title: '🏁 CIRCUIT RACE · HOUSE PARK',
        sub: 'HOW TO PLAY: Hit Nitro, nail tight corners & fly through every glowing Cyan gate to finish in 1st place.',
        voice: 'Circuit Race in House Park. Fire your rocket car nitro, take tight corners at top speed, and pass through every glowing checkpoint gate to win first place.',
        duration: 13.5,
        vehicle: 'rocketcar',
        wepIdx: 1,
        wantedHeat: 0
    },
    {
        mode: 'gang',
        city: 'destra',
        title: '⚔️ GANG WARFARE · DESTRA CITY',
        sub: 'HOW TO PLAY: Command Blue Squad with heavy Tank armor & blast Red Syndicate forces off the streets.',
        voice: 'Gang Warfare in Destra City. Roll out in an armored tank alongside Blue Squad and eliminate the Red Syndicate forces across the avenues.',
        duration: 13.5,
        vehicle: 'tank',
        wepIdx: 7,
        wantedHeat: 320
    },
    {
        mode: 'conquest',
        city: 'allegro',
        title: '🚩 CONQUEST · ALLEGRO CITY',
        sub: 'HOW TO PLAY: Pilot your Attack Helicopter across the river & hold Sectors A, B and C for Blue Team.',
        voice: 'Conquest in Allegro City. Pilot your attack helicopter across the river bridges, clear enemy defenders, and capture Sectors A, B, and C for Blue Team.',
        duration: 13.5,
        vehicle: 'heli',
        wepIdx: 3,
        wantedHeat: 240
    },
    {
        mode: 'kingpin',
        city: 'metropolis',
        title: '👑 KINGPIN · METROPOLIS',
        sub: 'HOW TO PLAY: Rush into the glowing Purple Crown Zone & defend your ground against rival waves.',
        voice: 'Kingpin in Metropolis. Rush into the glowing purple crown zone, fend off incoming challengers, and hold the zone to earn Kingpin points.',
        duration: 13,
        vehicle: null,
        wepIdx: 3,
        wantedHeat: 240
    },
    {
        mode: 'sprint',
        city: 'losfrancos',
        title: '⚡ WINTER SPRINT · LOS FRANCOS',
        sub: 'HOW TO PLAY: Speed point-to-point past the frozen central lake & cross the final finish gate ahead of rivals.',
        voice: 'Winter Sprint in Los Francos. Push your hypercar past the frozen central lake and beat every rival to the point-to-point finish gate.',
        duration: 13,
        vehicle: 'x550r',
        wepIdx: 1,
        wantedHeat: 0
    },
    {
        mode: 'knockout',
        city: 'desert',
        title: '💥 KNOCKOUT · DESERT OUTPOST',
        sub: 'HOW TO PLAY: Stay out of last place! Every 15 seconds the trailing racer is eliminated in a fiery blast.',
        voice: 'Knockout at Desert Outpost. Every fifteen seconds, the racer in last place explodes. Keep passing gates and stay ahead of the pack to survive.',
        duration: 13,
        vehicle: 'pug',
        wepIdx: 1,
        wantedHeat: 0
    },
    {
        mode: 'rampage',
        city: 'corona',
        title: '☎️ RAMPAGE CHAOS · CORONA ISLAND',
        sub: 'HOW TO PLAY: Answer ringing payphones, unleash heavy rockets & survive 4-Star SWAT chases for bonus cash.',
        voice: 'Rampage Chaos on Corona Island. Answer ringing payphones, unleash heavy rockets, survive four-star SWAT chases, and hit the target destruction cash.',
        duration: 14,
        vehicle: null,
        wepIdx: 7,
        wantedHeat: 420
    }
];

class EkoBlitzApp {
    constructor() {
        this.container = document.getElementById('game-container');
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.4, 540);

        this._isAndroidWebView = /Android/i.test(navigator.userAgent || '');
        this._contextLost = false;

        this.renderer = new THREE.WebGLRenderer({
            antialias: !this._isAndroidWebView,
            powerPreference: this._isAndroidWebView ? 'default' : 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this._isAndroidWebView ? 1.0 : 1.25));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = this._isAndroidWebView ? THREE.BasicShadowMap : THREE.PCFShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.12;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.domElement.addEventListener('webglcontextlost', e => {
            e.preventDefault();
            this._contextLost = true;
        }, false);
        this.renderer.domElement.addEventListener('webglcontextrestored', () => {
            this._contextLost = false;
            this._onResize();
        }, false);
        this.container.appendChild(this.renderer.domElement);

        this.quality = 'medium';
        this.state = {
            running: false,
            paused: false,
            matchEnded: false,
            garageOpen: false,
            settingsOpen: false,
            pauseMenuOpen: false,
            tutorialOpen: false,
            mapOpen: false,
            cash: 0,
            wanted: 0,
            heat: 0,
            bustedProgress: 0,
            camYaw: 0,
            camPitch: 0.28,
            camZoom: 0,
            fps: 60,
            shake: 0,
            recoilPitch: 0
        };

        this.player = {
            mesh: null,
            limbs: null,
            pos: new THREE.Vector3(0, 0, 12),
            vel: new THREE.Vector3(),
            heading: 0,
            hp: 100,
            maxHp: 100,
            armor: 100,
            maxArmor: 100,
            inVehicle: null,
            rcVehicle: null,
            wepIdx: 1,
            ammo: [Infinity, Infinity, 32, 300, 150, 80, 10, 12, 8, 4],
            fireCd: 0,
            slashTimer: 0,
            recoilKick: 0,
            grounded: true,
            walkCycle: 0,
            crouching: false,
            inCover: false
        };

        this.pickups = [];
        this._camLookTarget = new THREE.Vector3();
        this._camDesiredPos = new THREE.Vector3();
        this._moveVec = new THREE.Vector3();
        this._fwdVec = new THREE.Vector3();
        this._rightVec = new THREE.Vector3();
        this._aimDir = new THREE.Vector3();
        this._aimRaycaster = new THREE.Raycaster();
        this._aimTargetPt = new THREE.Vector3();
        this._projTmp = new THREE.Vector3();
        this._groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.9);
        this._lastDt = 0.016;
        this.demo = {
            active: false,
            introActive: false,
            introTimer: 0,
            introDuration: 8.6,
            introStage: -1,
            transitioning: false,
            transitionTimer: null,
            index: 0,
            timer: 0,
            duration: 13.5,
            stuckTimer: 0,
            strafeSign: 1,
            strafeTimer: 1.4,
            pilot: {
                moveX: 0,
                moveY: 0,
                throttle: 0,
                steer: 0,
                fire: false,
                sprint: false,
                nitro: false,
                ascend: false,
                descend: false
            }
        };

        this._initModules();
    }

    _initModules() {
        this.audio = new AudioEngine();
        this.world = new WorldBuilder(this.scene);

        this.ui = new UIManager(this.world, {
            onLaunchStory: idx => this.launchStoryChapter(idx),
            onLaunchCampaign: (epIdx, evIdx) => this.launchCampaignEvent(epIdx, evIdx),
            onLaunchCustom: (mode, city, swagTarget) => this.launchCustomMatch(mode, city, swagTarget),
            onSelectWeapon: idx => this.selectWeapon(idx),
            onCycleWeapon: () => {
                if (this.state.running && !this.state.paused) {
                    this.cycleOwnedWeapon(1);
                }
            },
            onDeployRC: () => this.deployRCBCar(),
            onToggleVehicle: () => {
                if (this.state.running && !this.state.paused) this.toggleVehicle();
            },
            onVehicleHorn: () => {
                if (this.state.running && !this.state.paused) this.triggerVehicleHorn();
            },
            onToggleHeadlights: () => {
                if (this.state.running && !this.state.paused) this.toggleVehicleHeadlights();
            },
            onTogglePause: () => this.togglePause(),
            onToggleGarage: force => this.toggleGarage(force),
            onToggleSettings: force => this.toggleSettings(force),
            onOpenSettingsFromPause: () => {
                this.ui.showPauseModal(false);
                this.toggleSettings(true);
            },
            onOpenGarageFromPause: () => {
                this.ui.showPauseModal(false);
                this.toggleGarage(true);
            },
            onDeployRCFromPause: () => {
                if (this.state.paused) this.togglePause();
                this.deployRCBCar();
            },
            onSpawnGarageVehicle: key => this.spawnGarageVehicle(key),
            onNextCampaign: () => this.launchCampaignEvent(this.modeMgr.campEpIdx, this.modeMgr.campEvIdx + 1),
            onRestartMatch: () => this.restartCurrentMatch(),
            onReturnToMenu: () => this.returnToMainMenu(),
            onToggleMute: () => this.toggleMute(),
            onSetQuality: q => this.setQuality(q),
            onSetTouchPref: p => this.setTouchPref(p),
            onTeleport: (x, z, heading) => this.teleportTo(x, z, heading),
            onMapToggle: open => this._handleMapOpenChange(open),
            onStartDemo: () => this.startDemoShowcase()
        });

        this.ui.setLoadingProgress(35, 'Building Nigerian landmarks, 13 cities & bus stops...');
        this.world.buildCity('lagos');

        this.ui.setLoadingProgress(68, 'Initializing 18 vehicles (Danfo), 10 weapons & physics...');
        this.vehicleMgr = new VehicleManager(this.scene, this.world, this.audio);

        this.combat = new CombatAndAI(this.scene, this.world, this.vehicleMgr, this.audio, {
            onChaosReward: (cash, heat, label, pos) => this.addCashAndHeat(cash, heat, label, pos),
            onFloatingLabel: (pos, text, col) => this.ui.spawnFloatingPopup(pos, this.camera, text, col),
            onExplosionShake: (pos, rad) => {
                const activeVeh = this.player.rcVehicle || this.player.inVehicle;
                const refPos = activeVeh ? activeVeh.pos : this.player.pos;
                const d = refPos.distanceTo(pos);
                if (d < rad * 3.5) {
                    const strength = (1 - d / (rad * 3.5)) * 0.85;
                    this.state.shake = Math.min(1.2, Math.max(this.state.shake, strength));
                }
            },
            onPlayerExplosionCheck: (pos, rad, dmg) => {
                if (!this.player.inVehicle && !this.player.rcVehicle) {
                    const d = this.player.pos.distanceTo(pos);
                    if (d < rad) this.damagePlayer(dmg * (1 - d / rad) * 0.55);
                }
            },
            onPlayerVehicleDestroyed: () => {
                this.exitVehicle();
                this.damagePlayer(45);
            },
            onKill: (ped, wepIcon) => {
                this.modeMgr.onPedKilled(ped);
                this.ui.addKillFeed('You', ped.name || 'Rival', wepIcon || '🔫', true);
            },
            onAIKill: (killer, victim, wepIcon) => {
                this.modeMgr.onAIKill(killer);
                this.ui.addKillFeed(killer, victim, wepIcon || '🔫', false);
            },
            onGangKill: role => this.modeMgr.onGangDeath(role),
            onVehicleWrecked: (veh, attacker) => this.modeMgr.onVehicleWrecked(veh, attacker),
            onPlayerHitTarget: () => this.ui.flashHitmarker(),
            onPlayerHit: (dmg, killerName, wepIcon) => this.damagePlayer(dmg, killerName, wepIcon),
            onToast: (msg, cls) => this.ui.toast(msg, cls)
        });

        this.modeMgr = new GameModeManager(this.scene, this.world, this.vehicleMgr, this.combat, this.audio, {
            onUpdateBanner: (t, s) => this.ui.updateModeBanner(t, s),
            onBoardVehicle: veh => this.enterVehicle(veh),
            onPositionPlayer: (x, z, heading = 0) => {
                const y = this.world.getSurfaceElevation(x, z);
                this.player.pos.set(x, y, z);
                this.player.heading = heading;
                this.player.mesh.position.copy(this.player.pos);
                this.player.mesh.rotation.y = heading;
                this.state.camYaw = heading + Math.PI;
                this.state.camPitch = 0.24;
                this.camera.position.set(
                    x + Math.sin(this.state.camYaw) * 6.2,
                    y + 3.2,
                    z + Math.cos(this.state.camYaw) * 6.2
                );
                this.camera.lookAt(x, y + 1.6, z);
                this.camera.updateMatrixWorld();
            },
            onToast: (msg, cls) => this.ui.toast(msg, cls),
            onBanner: (title, sub, tone) => this.ui.showEventBanner(title, sub, tone),
            onRewardCash: (cash, heat, label, pos) => this.addCashAndHeat(cash, heat, label, pos),
            onKnockoutRespawnPlayer: () => this._respawnPlayerInRaceCar('💥 LAST PLACE HIT! BACK IN THE RACE!'),
            onFinishMatch: (title, sub, medal, isVictory = true) => this._finishMatch(title, sub, medal, isVictory)
        });

        this.input = new InputManager(this.renderer.domElement, this.audio, {
            onPause: () => {
                if (this.state.mapOpen) {
                    this.ui.toggleFullMap(false);
                } else if (this.state.running && !this.state.matchEnded) {
                    this.togglePause();
                }
            },
            onToggleVehicle: () => {
                if (this.state.running && !this.state.paused) this.toggleVehicle();
            },
            onToggleGarage: () => {
                if (this.state.running && !this.state.matchEnded) this.toggleGarage();
            },
            onToggleMap: () => {
                if (this.state.running && !this.state.matchEnded) this.ui.toggleFullMap();
            },
            onToggleHud: () => {
                if (this.state.running) this.ui.toggleHudMinimized();
            },
            onDeployRC: () => {
                if (this.state.running && !this.state.paused) this.deployRCBCar();
            },
            onDetonate: () => {
                if (this.state.running && !this.state.paused) this.detonateRemotes();
            },
            onToggleZoom: () => {
                this.state.camZoom = (this.state.camZoom + 1) % 2;
            },
            onToggleSiren: () => {
                this.audio.manualSiren = !this.audio.manualSiren;
                this.ui.toast(this.audio.manualSiren ? 'SIREN: ON' : 'SIREN: OFF', 'text-cyan');
            },
            onToggleMute: () => this.toggleMute(),
            onSelectWeapon: idx => {
                if (this.state.running && !this.state.paused) this.selectWeapon(idx);
            },
            onWheelWeapon: dir => {
                if (!this.state.running || this.state.paused) return;
                this.cycleOwnedWeapon(dir >= 0 ? 1 : -1);
            }
        });

        window.addEventListener('resize', () => this._onResize());
        window.__ekoBlitzHandleBack = () => this._handleAndroidBack();

        const lockLandscape = () => {
            try {
                if (screen.orientation && screen.orientation.lock) {
                    screen.orientation.lock('landscape').catch(() => {});
                }
            } catch (_) {}
        };
        lockLandscape();
        window.addEventListener('pointerdown', lockLandscape, { once: true });

        this.ui.setLoadingProgress(100, 'Ready for Battle!');
        setTimeout(() => this.ui.hideLoadingShowMenu(), 220);
    }

    _handleAndroidBack() {
        if (this.state.tutorialOpen) {
            this.ui.dismissTutorial();
            return true;
        }
        if (this.state.mapOpen) {
            this.ui.toggleFullMap(false);
            return true;
        }
        if (this.state.settingsOpen) {
            this.toggleSettings(false);
            return true;
        }
        if (this.state.garageOpen) {
            this.toggleGarage(false);
            return true;
        }
        if (this.demo.active && !this.state.pauseMenuOpen) {
            this.returnToMainMenu();
            return true;
        }
        if (this.state.running && !this.state.matchEnded) {
            this.togglePause();
            return true;
        }
        if (!this.state.running) {
            return this.ui.stepBackMainMenu();
        }
        return false;
    }

    _handleMapOpenChange(open) {
        this.state.mapOpen = open;
        if (open) {
            this.state.pauseMenuOpen = false;
            this.ui.showPauseModal(false);
        }
        if (this.state.running && !this.state.matchEnded) {
            this.state.paused = open || this.state.garageOpen || this.state.settingsOpen || this.state.pauseMenuOpen || this.state.tutorialOpen;
        }
    }

    _onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    setQuality(quality) {
        this.quality = quality;
        const maxDpr = this._isAndroidWebView ? 1.15 : 1.4;
        const cap = quality === 'low' ? 0.75 : (quality === 'medium' ? (this._isAndroidWebView ? 1.0 : 1.15) : maxDpr);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
        this.renderer.shadowMap.enabled = quality !== 'low';
        this.world.setQuality(quality);
        this.ui.updateQualityButtons(quality);
    }

    setTouchPref(pref) {
        this.input.setTouchPref(pref);
        this.ui.updateTouchPrefButtons(pref);
    }

    toggleMute() {
        const muted = this.audio.toggleMute();
        this.ui.updateAudioButtons(muted);
    }

    teleportTo(x, z, heading = 0) {
        if (!this.state.running) return;
        const activeVeh = this.player.rcVehicle || this.player.inVehicle;
        const groundY = this.world.getSurfaceElevation(x, z);
        const dest = new THREE.Vector3(x, activeVeh ? Math.max(groundY, activeVeh.pos.y) : groundY, z);
        this.world.resolveCircleCollision(dest, activeVeh ? 3.0 : 1.0);
        const finalY = this.world.getSurfaceElevation(dest.x, dest.z);
        if (activeVeh) {
            activeVeh.pos.set(dest.x, activeVeh.spec.isHeli ? Math.max(8, activeVeh.pos.y) : finalY, dest.z);
            activeVeh.vel.set(0, 0, 0);
            activeVeh.speed = 0;
            activeVeh.heading = heading;
            activeVeh.mesh.position.copy(activeVeh.pos);
            activeVeh.mesh.rotation.y = heading;
        } else {
            this.player.pos.set(dest.x, finalY, dest.z);
            this.player.vel.set(0, 0, 0);
            this.player.heading = heading;
            this.player.mesh.position.copy(this.player.pos);
        }
        this.state.camYaw = heading + Math.PI;
        this.audio.playClick();
        const loc = this.world.getLocationInfo(dest.x, dest.z);
        this.ui.toast(`TELEPORTED TO ${loc.place.toUpperCase()}`, 'text-cyan');
    }

    switchMobilityMode(mode) {
        if (!this.state.running || this.state.paused) return;
        if (mode === 'person') {
            if (this.player.inVehicle) this.exitVehicle();
        } else if (mode === 'car') {
            if (this.player.inVehicle && !this.player.inVehicle.spec.isHeli) return;
            if (this.player.inVehicle) this.exitVehicle();
            const near = this.vehicleMgr.getNearestEnterable(this.player.pos);
            if (near && !near.spec.isHeli) {
                this.enterVehicle(near);
            } else if (!['race', 'sprint', 'knockout'].includes(this.modeMgr.mode)) {
                const fwd = new THREE.Vector3(-Math.sin(this.state.camYaw), 0, -Math.cos(this.state.camYaw));
                const pos = this.player.pos.clone().addScaledVector(fwd, 5.5);
                const key = this.world.currentCityKey === 'lagos' ? 'danfo' : 'cab';
                const veh = this.vehicleMgr.spawn(key, pos.x, pos.z, this.state.camYaw + Math.PI, 'parked');
                this.enterVehicle(veh);
            } else {
                this.ui.toast('GET CLOSER TO A VEHICLE [F]', 'text-amber');
            }
        } else if (mode === 'helicopter') {
            if (this.player.inVehicle?.spec.isHeli) return;
            const nearHeli = this.vehicleMgr.vehicles.find(v => !v.destroyed && v.spec.isHeli && v.pos.distanceTo(this.player.pos) < 12);
            if (nearHeli) {
                if (this.player.inVehicle) this.exitVehicle();
                this.enterVehicle(nearHeli);
            } else {
                this.toggleGarage(true);
            }
        }
    }

    hasWeapon(idx) {
        const ammo = this.player.ammo[idx];
        return ammo === Infinity || ammo > 0;
    }

    cycleOwnedWeapon(dir = 1) {
        const len = WEAPON_SPECS.length;
        for (let step = 1; step <= len; step++) {
            const cand = (this.player.wepIdx + step * dir + len * 2) % len;
            if (this.hasWeapon(cand)) {
                this.selectWeapon(cand);
                return cand;
            }
        }
        return this.player.wepIdx;
    }

    selectWeapon(idx) {
        if (idx >= 0 && idx < WEAPON_SPECS.length) {
            if (!this.hasWeapon(idx)) {
                this.ui.toast(`NO AMMO FOR ${WEAPON_SPECS[idx].shortName}`, 'text-amber');
                return;
            }
            this.player.wepIdx = idx;
            this.combat.setCharacterWeapon(this.player.limbs, idx);
            this.audio.playClick();
        }
    }

    initPlayer(x = 0, z = 12, resetAmmo = true) {
        if (this.player.mesh) this.scene.remove(this.player.mesh);
        const char = this.combat.createHumanoidMesh('player');
        this.player.mesh = char.group;
        this.player.limbs = char;
        this.player.pos.set(x, 0, z);
        this.player.vel.set(0, 0, 0);
        this.player.heading = 0;
        this.player.hp = 100;
        this.player.armor = 100;
        this.player.inVehicle = null;
        this.player.rcVehicle = null;
        this.player.wepIdx = 1;
        this.player.slashTimer = 0;
        this.player.recoilKick = 0;
        this.player.crouching = false;
        this.player.inCover = false;
        if (resetAmmo) {
            this.player.ammo = [Infinity, Infinity, 32, 300, 150, 80, 10, 12, 8, 4];
        }
        this.combat.setCharacterWeapon(this.player.limbs, this.player.wepIdx);
        this.scene.add(this.player.mesh);
        this.state.camPitch = 0.24;
        this.input.setContextMode('foot');
    }

    _buildPickupVisual(type, col) {
        const grp = new THREE.Group();
        const item = new THREE.Group();

        const glowMat = new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: 0.55,
            metalness: 0.45,
            roughness: 0.25
        });
        const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 });

        if (type === 'health') {
            const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.35, 0.35), glowMat);
            const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.42, 0.35), glowMat);
            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 8, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }));
            item.add(vBar, hBar, rim);
        } else if (type === 'armor') {
            const plate = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.15, 0.42), glowMat);
            const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.46), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
            strapL.position.set(-0.34, 0.65, 0);
            const strapR = strapL.clone();
            strapR.position.x = 0.34;
            item.add(plate, strapL, strapR);
        } else if (type === 'rocket') {
            const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.55, 10), new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.45 }));
            tube.rotation.z = Math.PI / 2;
            const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 10), glowMat);
            warhead.rotation.z = -Math.PI / 2;
            warhead.position.x = 0.92;
            item.add(tube, warhead);
        } else if (type === 'c4') {
            const pack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.48), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }));
            const band = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.52), glowMat);
            const led = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2244 }));
            led.position.set(0.2, 0.36, 0.1);
            item.add(pack, band, led);
        } else if (type === 'turret') {
            const head = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 0.6), glowMat);
            head.position.y = 0.28;
            const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 6), darkMetal);
            b1.rotation.z = Math.PI / 2;
            b1.position.set(0.55, 0.3, 0.12);
            const b2 = b1.clone();
            b2.position.z = -0.12;
            const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.48, 0.5, 6), darkMetal);
            base.position.y = -0.22;
            item.add(head, b1, b2, base);
        } else {
            // Gun silhouettes (Shotgun, Minigun, Flamer, Laser)
            const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.24), darkMetal);
            const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.85, 8), glowMat);
            barrel.rotation.z = Math.PI / 2;
            barrel.position.set(0.68, 0.06, 0);
            const grip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.38, 0.2), darkMetal);
            grip.position.set(-0.25, -0.28, 0);
            grip.rotation.z = -0.25;
            const core = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.18, 0.28), glowMat);
            core.position.y = 0.1;
            item.add(body, barrel, grip, core);
        }

        item.rotation.z = 0.18;
        grp.add(item);

        const pad = new THREE.Mesh(
            new THREE.RingGeometry(0.95, 1.38, 22),
            new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
        );
        pad.rotation.x = -Math.PI / 2;
        pad.position.y = -0.92;
        grp.add(pad);

        const beam = new THREE.Mesh(
            new THREE.CylinderGeometry(0.55, 0.95, 3.8, 14, 1, true),
            new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
        );
        beam.position.y = 0.95;
        grp.add(beam);

        return grp;
    }

    spawnPickups() {
        for (let i = 0; i < this.pickups.length; i++) {
            this.scene.remove(this.pickups[i].mesh);
        }
        this.pickups.length = 0;

        const catalog = [
            { type: 'health',  col: 0x10b981, label: '+50 HEALTH' },
            { type: 'armor',   col: 0x38bdf8, label: '+50 BLUE ARMOR' },
            { type: 'shotgun', col: 0xfacc15, label: 'SHOTGUN +16' },
            { type: 'minigun', col: 0xa855f7, label: 'MINIGUN +200' },
            { type: 'flame',   col: 0xf97316, label: 'FLAMETHROWER +100' },
            { type: 'laser',   col: 0x22d3ee, label: 'PLASMA LASER +60' },
            { type: 'rocket',  col: 0xef4444, label: 'ROCKET LAUNCHER +6' },
            { type: 'c4',      col: 0xf43f5e, label: 'REMOTE C4 +4' },
            { type: 'turret',  col: 0x84cc16, label: 'AUTO TURRET +2' }
        ];

        for (let i = 0; i < 32; i++) {
            const node = this.world.roadNodes[i % this.world.roadNodes.length];
            if (!node) continue;
            const info = catalog[i % catalog.length];
            const grp = this._buildPickupVisual(info.type, info.col);
            const px = node.x + (Math.random() - 0.5) * 10;
            const pz = node.z + (Math.random() - 0.5) * 10;
            const py = this.world.getSurfaceElevation(px, pz);
            grp.position.set(px, py + 1.12, pz);
            this.scene.add(grp);
            this.pickups.push({ ...info, mesh: grp, active: true, timer: 0, phase: i * 0.65 });
        }
    }

    // ------------------------------------------------------------------------
    // LAUNCHERS: CAMPAIGN (5x3), STORY (6), CUSTOM (9x13)
    // ------------------------------------------------------------------------
    launchStoryChapter(idx) {
        this._stopDemoMode();
        const ch = STORY_CHAPTERS[idx] || STORY_CHAPTERS[0];
        this.modeMgr.targetCash = ch.target;
        this._startMatch(ch.mode, ch.city, `CH ${ch.ch}: ${ch.title}`, ch.desc, 'story', idx, 0, 0);
        if (ch.ch === 4) {
            this.player.ammo[8] += 6;
            this.player.ammo[7] += 6;
            this.selectWeapon(8);
        } else if (ch.ch === 5) {
            this.state.heat = 400;
            this.state.wanted = 4;
            this.vehicleMgr.spawn('boat', 11, this.world.halfWorld + 22, Math.PI, 'parked');
        } else if (ch.ch === 6) {
            this.player.ammo[7] += 10;
            this.selectWeapon(7);
        }
    }

    launchCampaignEvent(epIdx, evIdx) {
        this._stopDemoMode();
        const ep = CAMPAIGN_EPISODES[epIdx];
        const ev = ep.events[evIdx];
        this._startMatch(ev.mode, ev.city, `${ep.name} (${evIdx + 1}/3)`, ev.title, 'campaign', 0, epIdx, evIdx);
    }

    launchCustomMatch(mode, city, swagTarget = null) {
        this._stopDemoMode();
        const mObj = CORE_MODES.find(m => m.id === mode) || CORE_MODES[0];
        this._startMatch(mode, city, mObj.name, mObj.desc, 'custom', 0, 0, 0, swagTarget);
    }

    startDemoShowcase(startIndex = 0) {
        this.audio.unlock();
        this.audio.playClick();
        this.audio.stopSpeech();
        if (this.demo.transitionTimer) {
            clearTimeout(this.demo.transitionTimer);
            this.demo.transitionTimer = null;
        }
        this.demo.active = true;
        this.demo.transitioning = false;
        this.demo.introDuration = 8.2;
        this.demo.index = ((startIndex % DEMO_REEL.length) + DEMO_REEL.length) % DEMO_REEL.length;
        this.input.setAutoPilot(this.demo.pilot);
        this.input.lastManualAt = 0;

        this.audio.startDemoVibes();
        this.ui.playDemoTransition(0);
        this._startDemoIntro();
    }

    _startDemoIntro() {
        this.demo.introActive = true;
        this.demo.introTimer = 0;
        this.demo.introStage = 0;
        this.state.running = false;
        this.state.paused = false;
        this.state.matchEnded = false;

        this.vehicleMgr.clear();
        this.combat.clear();
        if (this.world.currentCityKey !== 'lagos' || !this.world._cityClean) {
            this.world.buildCity('lagos');
        }
        this.world._cityClean = false;

        // Populate Lagos Third Mainland Bridge & Lagoon with live ambient traffic
        const d1 = this.vehicleMgr.spawn('danfo', -28, -2.5, Math.PI / 2, 'civilian');
        const d2 = this.vehicleMgr.spawn('danfo', 16, 2.5, -Math.PI / 2, 'civilian');
        const d3 = this.vehicleMgr.spawn('vapour', -8, -2.5, Math.PI / 2, 'civilian');
        const d4 = this.vehicleMgr.spawn('cop', 26, 2.5, -Math.PI / 2, 'civilian');
        [d1, d2, d3, d4].forEach((veh, idx) => {
            if (veh) {
                veh.aiNode = this.world.roadNodes[(idx * 5 + 3) % Math.max(1, this.world.roadNodes.length)];
            }
        });
        const b1 = this.vehicleMgr.spawn('boat', -4, -36, 0, 'civilian');
        const b2 = this.vehicleMgr.spawn('boat', 5, 40, Math.PI, 'civilian');
        if (b1) b1.aiNode = new THREE.Vector3(-4, 0, 130);
        if (b2) b2.aiNode = new THREE.Vector3(5, 0, -130);

        this.camera.position.set(28, 7.5, 42);
        this.camera.lookAt(0, 11, 0);
        // Opening bridge shot has NO text; text starts cleanly with "BUILT BY AKOLO BULUS"
        this.ui.showIntroOverlay(true, null);
        this.audio.speak(
            'Eko Blitz: Street Syndicate, built by Akolo Bulus. Watch live action across every city and game mode.'
        );
    }

    _updateDemoIntro(dt) {
        if (!this.demo.introActive) return;
        this.demo.introTimer += dt;
        const t = this.demo.introTimer;

        const bridgeFocus = new THREE.Vector3(0, 0, 0);
        this.world.updateWeather(dt, bridgeFocus);
        this.vehicleMgr.updateAll(dt, bridgeFocus, [], this.combat, null, false, false);

        // Text starts at 2.2s with BUILT BY AKOLO BULUS, then EKO BLITZ title, then kinetic transition
        if (t >= 2.2 && this.demo.introStage === 0) {
            this.demo.introStage = 1;
            this.ui.showIntroOverlay(true, 'intro-card-credit');
        } else if (t >= 5.1 && this.demo.introStage === 1) {
            this.demo.introStage = 2;
            this.ui.showIntroOverlay(true, 'intro-card-brand');
        } else if (t >= 7.85 && this.demo.introStage === 2) {
            this.demo.introStage = 3;
            this.ui.playDemoTransition(1);
        }

        // Dynamic 3D Lagos Lagoon -> Bridge Pylon -> Skyline aerial sweep
        const p = Math.min(1, t / this.demo.introDuration);
        const angle = -0.78 + p * 1.65;
        const radius = 44 - Math.sin(p * Math.PI) * 18;
        const camX = Math.sin(angle) * radius;
        const camZ = Math.cos(angle) * radius;
        const camY = 7.5 + p * 19.5 + Math.sin(p * Math.PI) * 3.5;
        this.camera.position.set(camX, camY, camZ);
        this.camera.lookAt(0, 10.5 + p * 3.5, 0);
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, 58 + Math.sin(p * Math.PI) * 6, dt * 3);
        this.camera.updateProjectionMatrix();

        if (t >= this.demo.introDuration) {
            this.demo.introActive = false;
            this.ui.showIntroOverlay(false);
            this._loadDemoScene(this.demo.index);
        }
    }

    nextDemoScene() {
        if (!this.demo.active || this.demo.transitioning) return;
        this.demo.transitioning = true;
        this.demo.index = (this.demo.index + 1) % DEMO_REEL.length;
        this.input.lastManualAt = 0;
        this.audio.stopSpeech();
        this.ui.playDemoTransition(this.demo.index);
        if (this.demo.transitionTimer) clearTimeout(this.demo.transitionTimer);
        this.demo.transitionTimer = setTimeout(() => {
            if (!this.demo.active) return;
            this._loadDemoScene(this.demo.index);
            this.demo.transitioning = false;
        }, 170);
    }

    _stopDemoMode() {
        this.demo.active = false;
        this.demo.introActive = false;
        this.demo.transitioning = false;
        if (this.demo.transitionTimer) {
            clearTimeout(this.demo.transitionTimer);
            this.demo.transitionTimer = null;
        }
        this.audio.stopSpeech();
        this.audio.stopDemoVibes();
        this.ui.showIntroOverlay(false);
        this.ui.clearDemoTransition();
        this.input.setAutoPilot(null);
    }

    _loadDemoScene(index) {
        const sceneCfg = DEMO_REEL[index % DEMO_REEL.length];
        this.demo.timer = 0;
        this.demo.duration = sceneCfg.duration || 13.5;
        this.demo.stuckTimer = 0;

        const mObj = CORE_MODES.find(m => m.id === sceneCfg.mode) || CORE_MODES[0];
        this._startMatch(
            sceneCfg.mode,
            sceneCfg.city,
            mObj.name,
            sceneCfg.sub,
            'custom',
            0,
            0,
            0,
            sceneCfg.mode === 'swag' ? 3 : null
        );

        // Give heavy arsenal & optional showcase vehicle for instant non-stop action
        this.player.ammo = [Infinity, Infinity, 64, 500, 250, 140, 12, 24, 12, 6];
        if (typeof sceneCfg.wepIdx === 'number') {
            this.selectWeapon(sceneCfg.wepIdx);
        }
        if (sceneCfg.wantedHeat > 0) {
            this.state.heat = sceneCfg.wantedHeat;
            this.state.wanted = Math.min(6, Math.floor(sceneCfg.wantedHeat / 100));
        }

        if (this.modeMgr.raceCountdown > 0) {
            this.modeMgr.raceCountdown = 0.45;
        }

        if (sceneCfg.vehicle) {
            if (this.player.inVehicle) {
                if (sceneCfg.vehicle !== this.player.inVehicle.type && ['race', 'sprint', 'knockout'].includes(sceneCfg.mode)) {
                    const old = this.player.inVehicle;
                    const hx = old.pos.x;
                    const hz = old.pos.z;
                    const hh = old.heading;
                    this.exitVehicle();
                    old.destroyed = true;
                    this.scene.remove(old.mesh);
                    const ride = this.vehicleMgr.spawn(sceneCfg.vehicle, hx, hz, hh, 'player_stolen');
                    ride.raceCp = old.raceCp || 0;
                    ride.lap = old.lap || 1;
                    this.enterVehicle(ride);
                }
            } else {
                let px = this.player.pos.x;
                let pz = this.player.pos.z;
                let ph = this.player.heading;
                if (sceneCfg.mode === 'swag') {
                    // Frame Lagos Third Mainland Bridge approach in action
                    px = -52;
                    pz = 2;
                    ph = Math.PI / 2;
                }
                const ride = this.vehicleMgr.spawn(sceneCfg.vehicle, px, pz, ph, 'player_stolen');
                if (sceneCfg.vehicle === 'heli') {
                    ride.pos.y = 14;
                    ride.mesh.position.y = 14;
                }
                this.enterVehicle(ride);
            }
        }

        // Bring immediate action nearby on foot / arena showcases so every clip pops
        if (sceneCfg.mode === 'brawl' || sceneCfg.mode === 'kingpin' || sceneCfg.mode === 'rampage') {
            const pPos = this.player.inVehicle ? this.player.inVehicle.pos : this.player.pos;
            for (let k = 0; k < 3; k++) {
                const ang = (k - 1) * 0.55;
                const dist = 24 + k * 5;
                const ex = pPos.x + Math.sin(ang) * dist;
                const ez = pPos.z - Math.cos(ang) * dist;
                if (!this.world.isInWater(ex, ez)) {
                    this.combat.spawnPed(ex, ez, sceneCfg.mode === 'rampage' ? 'cop' : 'rival');
                }
            }
            if (sceneCfg.mode === 'rampage') {
                this.vehicleMgr.spawn('cop', pPos.x + 14, pPos.z - 28, Math.PI, 'police');
            }
        }

        this.ui.showDemoOverlay(true, {
            index: this.demo.index,
            total: DEMO_REEL.length,
            title: sceneCfg.title,
            sub: sceneCfg.sub,
            progressPct: 0,
            isManual: false
        });
        if (sceneCfg.voice) {
            this.audio.speak(sceneCfg.voice);
        }
    }

    restartCurrentMatch() {
        if (this.demo.active) {
            this._loadDemoScene(this.demo.index);
            return;
        }
        if (this.modeMgr.category === 'story') this.launchStoryChapter(this.modeMgr.storyIdx);
        else if (this.modeMgr.category === 'campaign') this.launchCampaignEvent(this.modeMgr.campEpIdx, this.modeMgr.campEvIdx);
        else this.launchCustomMatch(this.modeMgr.mode, this.modeMgr.city, this.modeMgr.mode === 'swag' ? this.modeMgr.swagTarget : null);
    }

    returnToMainMenu() {
        this._stopDemoMode();
        this.state.running = false;
        this.state.paused = false;
        this.state.pauseMenuOpen = false;
        this.state.tutorialOpen = false;
        this.state.matchEnded = false;
        this.audio.updateContinuous(0.016, 0, false, false, 0, false);
        this.ui.showMainMenu();
    }

    _startMatch(mode, city, title, subtitle, category, storyIdx, campEpIdx, campEvIdx, swagTarget = null) {
        this.audio.unlock();
        this.audio.playClick();
        this.vehicleMgr.clear();
        this.combat.clear();
        if (this.world.currentCityKey !== city || !this.world._cityClean) {
            this.world.buildCity(city);
        }
        this.world._cityClean = false;

        const spawnX = CITIES[city]?.water === 'river' ? -36 : 0;
        const spawnZ = 36;
        this.initPlayer(spawnX, spawnZ, true);
        this.spawnPickups();

        this.state.running = true;
        this.state.paused = false;
        this.state.matchEnded = false;
        this.state.garageOpen = false;
        this.state.settingsOpen = false;
        this.state.pauseMenuOpen = false;
        this.state.tutorialOpen = false;
        this.state.cash = 0;
        this.state.wanted = 0;
        this.state.heat = 0;
        this.state.bustedProgress = 0;

        this.ui.showHUD(city);
        this.ui.setBustedProgress(0);
        this.ui.setGadgetBarVisible(false);
        this.input.setDetonateVisible(false);

        this.modeMgr.start(mode, city, title, subtitle, category, storyIdx, campEpIdx, campEvIdx, swagTarget);

        // Immediately sync HUD, 3D waypoint & radar/map snapshot so base locations and GPS route show on frame 0
        this.ui.updateHUD(
            this.state,
            this.player,
            this.vehicleMgr.getNearestEnterable(this.player.pos),
            this.world,
            this.vehicleMgr.vehicles,
            this.combat.peds,
            this.pickups,
            this.modeMgr
        );
        this.ui.updateObjectiveWaypoint(this.camera, this.player.pos, this.modeMgr, this.vehicleMgr.vehicles);

        if (!this.demo.active) {
            const tutKey = category === 'campaign'
                ? `camp_${campEpIdx}_${campEvIdx}`
                : (category === 'story' ? `story_${STORY_CHAPTERS[storyIdx]?.ch || 1}` : mode);
            const briefing = this.modeMgr.getEventBriefing();
            const shown = this.ui.showTutorialIfFirstTime(tutKey, briefing, () => {
                this.state.tutorialOpen = false;
                this.state.paused = this.state.mapOpen || this.state.garageOpen || this.state.settingsOpen || this.state.pauseMenuOpen;
                this.ui.showStartAlert(briefing);
            });
            if (shown) {
                this.state.tutorialOpen = true;
                this.state.paused = true;
            } else {
                this.ui.showStartAlert(briefing);
            }
        }
    }

    // ------------------------------------------------------------------------
    // VEHICLE ENTER / EXIT, GARAGE & RC BOMB CAR
    // ------------------------------------------------------------------------
    toggleVehicle() {
        if (this.player.rcVehicle) return;
        if (this.player.inVehicle) this.exitVehicle();
        else {
            const v = this.vehicleMgr.getNearestEnterable(this.player.pos);
            if (v) this.enterVehicle(v);
        }
    }

    triggerVehicleHorn() {
        const veh = this.player.rcVehicle || this.player.inVehicle;
        if (!veh) return;
        this.audio.unlock();
        this.audio.playHorn();
        if (veh.spec.isPolice) {
            this.audio.manualSiren = !this.audio.manualSiren;
        }
    }

    toggleVehicleHeadlights() {
        const veh = this.player.rcVehicle || this.player.inVehicle;
        if (!veh) return;
        this.audio.unlock();
        veh.headlightsOn = !veh.headlightsOn;
        this.audio.playClick();
    }

    enterVehicle(veh) {
        this.audio.playClick();
        if (veh.hasNpcDriver) {
            veh.hasNpcDriver = false;
            const ejectSide = new THREE.Vector3(Math.cos(veh.heading), 0, -Math.sin(veh.heading)).multiplyScalar(veh.spec.width * 0.85 + 1.0);
            const ex = veh.pos.x - ejectSide.x;
            const ez = veh.pos.z - ejectSide.z;
            const role = veh.spec.isPolice ? 'police' : 'civilian';
            const driverPed = this.combat.spawnPed(ex, ez, role);
            driverPed.vel.set(-ejectSide.x * 2, 2, -ejectSide.z * 2);
        }

        this.player.inVehicle = veh;
        veh.driver = 'player';
        if (veh.aiRole === 'civilian' || veh.aiRole === 'police' || veh.aiRole === 'danfo') veh.aiRole = 'player_stolen';
        this.player.mesh.visible = false;
        this.state.camPitch = 0.16;
        this.input.setContextMode(veh.spec.isHeli ? 'heli' : 'vehicle');
        this.ui.toast(veh.spec.isDanfo ? '🚌 HIJACKED LAGOS DANFO BUS!' : `DRIVING: ${veh.spec.name}`, 'text-cyan');

        if (veh.spec.isPolice || veh.spec.hasCannon) {
            this.addCashAndHeat(50000, 60, 'LAW / MILITARY HIJACK', veh.pos);
        }
    }

    exitVehicle() {
        const veh = this.player.inVehicle;
        if (!veh) return;
        this.audio.playClick();
        const side = new THREE.Vector3(Math.cos(veh.heading), 0, -Math.sin(veh.heading)).multiplyScalar(veh.spec.width * 0.9 + 1.2);
        this.player.pos.copy(veh.pos).add(side);
        this.player.pos.y = Math.max(0, veh.pos.y);
        this.player.vel.set(0, 0, 0);
        this.player.heading = veh.heading;

        veh.driver = null;
        this.player.inVehicle = null;
        this.player.mesh.visible = true;
        this.player.mesh.position.copy(this.player.pos);
        this.state.camPitch = 0.24;
        this.vehicleMgr.syncPlayerVehicleLights(null, 0);
        this.input.setContextMode('foot');
    }

    spawnGarageVehicle(typeKey) {
        this.state.pauseMenuOpen = false;
        if (this.player.inVehicle) this.exitVehicle();
        const fwd = new THREE.Vector3(-Math.sin(this.state.camYaw), 0, -Math.cos(this.state.camYaw));
        const pos = this.player.pos.clone().addScaledVector(fwd, 6.5);
        const veh = this.vehicleMgr.spawn(typeKey, pos.x, pos.z, this.state.camYaw + Math.PI, 'parked');
        this.enterVehicle(veh);
        this.toggleGarage(false);
    }

    deployRCBCar() {
        if (this.player.rcVehicle) {
            this.detonateRemotes();
            return;
        }
        const pPos = this.player.inVehicle ? this.player.inVehicle.pos : this.player.pos;
        const fwd = new THREE.Vector3(-Math.sin(this.state.camYaw), 0, -Math.cos(this.state.camYaw));
        const spawn = pPos.clone().addScaledVector(fwd, 3.5);
        const rc = this.vehicleMgr.spawn('rccar', spawn.x, spawn.z, this.state.camYaw + Math.PI, 'rc_remote');
        rc.driver = 'player';
        this.player.rcVehicle = rc;
        this.input.setContextMode('vehicle');
        this.ui.setGadgetBarVisible(true);
        this.input.setDetonateVisible(true);
        this.ui.toast('🧨 RC BOMB CAR ACTIVE! DRIVE & DETONATE!', 'text-amber');
    }

    detonateRemotes() {
        let triggered = false;
        if (this.combat.detonateC4()) {
            triggered = true;
        }
        if (this.player.rcVehicle) {
            const rc = this.player.rcVehicle;
            this.player.rcVehicle = null;
            rc.driver = null;
            rc.destroyed = true;
            this.combat.explode(rc.pos.clone(), 15, 280, 'player');
            this.scene.remove(rc.mesh);
            this.input.setContextMode(this.player.inVehicle ? (this.player.inVehicle.spec.isHeli ? 'heli' : 'vehicle') : 'foot');
            triggered = true;
        }
        if (triggered) {
            const stillHasGadget = this.combat.hasActiveC4() || !!this.player.rcVehicle;
            this.ui.setGadgetBarVisible(stillHasGadget);
            this.input.setDetonateVisible(stillHasGadget);
        }
    }

    toggleGarage(force = null) {
        if (!this.state.running || this.state.matchEnded) return;
        const show = force !== null ? force : !this.state.garageOpen;
        this.state.garageOpen = show;
        this.state.paused = show || this.state.settingsOpen || this.state.pauseMenuOpen || this.state.tutorialOpen;
        this.ui.toggleGarage(show);
        if (!show && this.state.pauseMenuOpen) {
            const cityName = (CITIES[this.modeMgr.city]?.name || 'LAGOS (EKO)').toUpperCase();
            this.ui.showPauseModal(true, 'GAME PAUSED', cityName, 'Game settings, garage, atlas map, and match controls.', true, null, false);
        }
        this.audio.playClick();
    }

    toggleSettings(force = null) {
        const show = force !== null ? force : !this.state.settingsOpen;
        this.state.settingsOpen = show;
        if (this.state.running && !this.state.matchEnded) {
            this.state.paused = show || this.state.garageOpen || this.state.pauseMenuOpen || this.state.tutorialOpen;
        }
        this.ui.toggleSettings(show);
        if (!show && this.state.running && !this.state.matchEnded && this.state.pauseMenuOpen) {
            const cityName = (CITIES[this.modeMgr.city]?.name || 'LAGOS (EKO)').toUpperCase();
            this.ui.showPauseModal(true, 'GAME PAUSED', cityName, 'Game settings, garage, atlas map, and match controls.', true, null, false);
        }
        this.audio.playClick();
    }

    togglePause() {
        if (!this.state.running || this.state.matchEnded) return;
        if (this.state.tutorialOpen) {
            this.ui.dismissTutorial();
            return;
        }
        this.state.paused = !this.state.paused;
        this.state.pauseMenuOpen = this.state.paused;
        this.audio.playClick();
        if (this.state.paused) {
            this.audio.stopSpeech();
            this.audio.stopDemoVibes();
        } else if (this.demo.active) {
            this.audio.startDemoVibes();
        }
        const cityName = (CITIES[this.modeMgr.city]?.name || 'LAGOS (EKO)').toUpperCase();
        this.ui.showPauseModal(this.state.paused, 'GAME PAUSED', cityName, 'Game settings, garage, atlas map, and match controls.', true, null, false);
    }

    _finishMatch(title, sub, medalText = null, isVictory = true) {
        if (this.demo.active) {
            this.nextDemoScene();
            return;
        }
        this.state.paused = true;
        this.state.pauseMenuOpen = false;
        this.state.matchEnded = true;
        const badge = isVictory ? 'MISSION COMPLETE' : 'TIME EXPIRED · 15:00';
        const hasNextCamp = isVictory && this.modeMgr.category === 'campaign' && this.modeMgr.campEvIdx < 2;
        this.ui.showPauseModal(
            true,
            badge,
            title,
            `${sub} • Cash: $${this.state.cash.toLocaleString()}`,
            false,
            medalText,
            hasNextCamp,
            isVictory ? 'complete' : 'over'
        );
    }

    // ------------------------------------------------------------------------
    // CASH, HEAT, DAMAGE & ARENA RESPAWN
    // ------------------------------------------------------------------------
    addCashAndHeat(cashAmt, heatAmt, label = null, worldPos = null) {
        this.state.cash += cashAmt;
        this.state.heat = Math.min(600, this.state.heat + heatAmt);
        const stars = Math.min(6, Math.floor(this.state.heat / 100));
        if (stars > this.state.wanted) {
            this.state.wanted = stars;
            this.ui.toast(`WANTED LEVEL ${stars} ★`, 'text-amber');
        }
        if (label && worldPos) {
            this.ui.spawnFloatingPopup(worldPos, this.camera, `${label} +$${cashAmt.toLocaleString()}`, '#34d399');
        }
    }

    damagePlayer(dmg, killerName = null, wepIcon = '🔫') {
        if (!this.state.running || this.state.paused) return;
        this.ui.flashDamage();

        if (this.player.inCover && !this.player.inVehicle && !this.player.rcVehicle) {
            dmg *= 0.6;
        }
        if (this.player.armor > 0) {
            const abs = Math.min(this.player.armor, dmg);
            this.player.armor -= abs;
            dmg -= abs;
        }
        this.player.hp = Math.max(0, this.player.hp - dmg);
        if (this.demo.active && this.player.hp < 35) {
            this.player.hp = 100;
            this.player.armor = 100;
            return;
        }
        if (this.player.hp <= 0) {
            this._handlePlayerDeath('WASTED!', killerName, wepIcon);
        }
    }

    _respawnPlayerInRaceCar(toastMsg = 'BACK IN THE RACE!') {
        if (this.player.inVehicle) {
            const oldVeh = this.player.inVehicle;
            this.exitVehicle();
            if (oldVeh && oldVeh.aiRole === 'player_stolen') {
                oldVeh.destroyed = true;
                this.scene.remove(oldVeh.mesh);
            }
        }
        if (this.player.rcVehicle) this.detonateRemotes();

        const cps = this.modeMgr.checkpoints || [];
        const curCp = cps[this.modeMgr.cpIdx % Math.max(1, cps.length)];
        const prevCp = cps.length > 0
            ? cps[(this.modeMgr.cpIdx - 1 + cps.length) % cps.length]
            : null;

        let spawnPos = null;
        if (prevCp && !this.world.isInWater(prevCp.x, prevCp.z)) {
            spawnPos = prevCp.clone();
        } else {
            const dryNodes = this.world.roadNodes.filter(n => !this.world.isInWater(n.x, n.z));
            spawnPos = dryNodes.length > 0
                ? dryNodes[Math.floor(Math.random() * dryNodes.length)].clone()
                : new THREE.Vector3(-108, 0, 36);
        }

        const heading = curCp
            ? Math.atan2(curCp.x - spawnPos.x, curCp.z - spawnPos.z)
            : 0;
        this.initPlayer(spawnPos.x, spawnPos.z, false);
        const car = this.vehicleMgr.spawn('vapour', spawnPos.x, spawnPos.z, heading, 'player_stolen', 0xf97316);
        this.enterVehicle(car);
        this.state.camYaw = heading + Math.PI;
        this.ui.toast(toastMsg, 'text-amber');
    }

    _handlePlayerDeath(reason = 'WASTED!', killerName = null, wepIcon = '🔫') {
        const mode = this.modeMgr.mode;
        const deathPos = (this.player.inVehicle ? this.player.inVehicle.pos : this.player.pos).clone();

        if (mode === 'brawl') {
            if (killerName) {
                this.modeMgr.onAIKill(killerName);
                this.ui.addKillFeed(killerName, 'You', wepIcon || '🔫', false);
            } else {
                this.modeMgr.kills = Math.max(0, this.modeMgr.kills - 1);
            }
        }
        if (mode === 'gang') this.modeMgr.redKills++;
        this.combat.detonatePlayerTurrets();
        this.modeMgr.onPlayerKilled?.();

        if (mode === 'race' || mode === 'sprint' || mode === 'knockout') {
            this._respawnPlayerInRaceCar(`${reason} BACK ON TRACK!`);
            return;
        }

        if (this.player.inVehicle) this.exitVehicle();
        if (this.player.rcVehicle) this.detonateRemotes();

        const dryNodes = this.world.roadNodes.filter(n => !this.world.isInWater(n.x, n.z));
        const farNodes = dryNodes.filter(n => n.distanceTo(deathPos) > 65);
        const spawnPool = farNodes.length > 0 ? farNodes : dryNodes;
        let node = spawnPool.length > 0
            ? spawnPool[Math.floor(Math.random() * spawnPool.length)]
            : new THREE.Vector3(0, 0, 12);
        if (mode === 'story_escape') {
            node = new THREE.Vector3(0, 0, 36);
        } else if (mode === 'swag') {
            node = new THREE.Vector3(this.modeMgr.basePos.x, 0, this.modeMgr.basePos.z + 3.2);
        }
        this.initPlayer(node.x, node.z, true);
        if (mode === 'swag') {
            this.player.heading = Math.PI;
            this.player.mesh.rotation.y = Math.PI;
            this.state.camYaw = Math.PI * 2;
            this.state.camPitch = 0.24;
            const y = this.player.pos.y;
            this.camera.position.set(node.x, y + 3.2, node.z + 6.2);
            this.camera.lookAt(node.x, y + 1.6, node.z);
            this.camera.updateMatrixWorld();
        }

        if (mode === 'story_rc') {
            this.player.ammo[8] = Math.max(this.player.ammo[8], 8);
            this.player.ammo[7] = Math.max(this.player.ammo[7], 6);
            this.selectWeapon(8);
        } else if (mode === 'story_boss') {
            this.player.ammo[7] = Math.max(this.player.ammo[7], 10);
            this.selectWeapon(7);
            const hasAlliedTank = this.vehicleMgr.vehicles.some(v => !v.destroyed && v.spec.hasCannon && v.aiRole !== 'enemy_tank');
            if (!hasAlliedTank) {
                this.vehicleMgr.spawn('tank', node.x + 6, node.z + 6, 0, 'parked');
            }
        } else if (mode === 'story_escape') {
            const dockPos = new THREE.Vector3(11, 0, this.world.halfWorld + 22);
            const hasBoat = this.vehicleMgr.vehicles.some(v => !v.destroyed && v.spec.isBoat && v.pos.distanceTo(dockPos) < 15);
            if (!hasBoat) {
                this.vehicleMgr.spawn('boat', dockPos.x, dockPos.z, Math.PI, 'parked');
            }
        }

        this.ui.toast(`${reason} RESPAWNED — KEEP GOING!`, 'text-rose');
    }

    _computeCrosshairAimDir(muzzlePos, maxRange = 110) {
        this._aimRaycaster.setFromCamera({ x: 0, y: 0 }, this.camera);
        const ray = this._aimRaycaster.ray;

        // Crisp NDC screen-space reticle magnetism toward peds and vehicles near center crosshair
        let bestScore = 0.145;
        let lockedPoint = null;

        for (let i = 0; i < this.combat.peds.length; i++) {
            const p = this.combat.peds[i];
            if (p.dead || p.role === 'blue_gang') continue;
            const d = p.pos.distanceTo(muzzlePos);
            if (d > maxRange || d < 1.2) continue;

            this._projTmp.set(p.pos.x, p.pos.y + 1.38, p.pos.z).project(this.camera);
            if (this._projTmp.z > 1 || this._projTmp.z < -1) continue;
            const ndcDist = Math.hypot(this._projTmp.x, this._projTmp.y);
            const prio = (p.role === 'civilian') ? ndcDist * 1.9 : ndcDist;
            if (prio < bestScore) {
                bestScore = prio;
                lockedPoint = new THREE.Vector3(p.pos.x, p.pos.y + 1.38, p.pos.z);
            }
        }

        if (!lockedPoint) {
            for (let i = 0; i < this.vehicleMgr.vehicles.length; i++) {
                const v = this.vehicleMgr.vehicles[i];
                if (v.destroyed || v.driver === 'player') continue;
                const d = v.pos.distanceTo(muzzlePos);
                if (d > maxRange || d < 2.2) continue;

                this._projTmp.set(v.pos.x, v.pos.y + 1.05, v.pos.z).project(this.camera);
                if (this._projTmp.z > 1 || this._projTmp.z < -1) continue;
                const ndcDist = Math.hypot(this._projTmp.x, this._projTmp.y);
                const isMissionTarget = v.aiRole === 'convoy_target' || v.aiRole === 'enemy_tank' || v.aiRole === 'police' || v.aiRole === 'racer';
                const prio = isMissionTarget ? ndcDist * 0.92 : ndcDist * 1.25;
                if (prio < bestScore) {
                    bestScore = prio;
                    lockedPoint = new THREE.Vector3(v.pos.x, v.pos.y + 1.05, v.pos.z);
                }
            }
        }

        if (!lockedPoint) {
            const planeHit = new THREE.Vector3();
            if (ray.intersectPlane(this._groundPlane, planeHit)
                && planeHit.distanceTo(ray.origin) < maxRange
                && planeHit.distanceTo(muzzlePos) > 6.5) {
                planeHit.y = this.world.getSurfaceElevation(planeHit.x, planeHit.z) + 0.9;
                lockedPoint = planeHit;
            } else {
                lockedPoint = ray.origin.clone().addScaledVector(ray.direction, Math.min(95, maxRange));
            }
        }

        return lockedPoint.sub(muzzlePos).normalize();
    }

    // ------------------------------------------------------------------------
    // SIMULATION UPDATE LOOP
    // ------------------------------------------------------------------------
    _updatePlayerOnFoot(dt) {
        this.audio.updateContinuous(dt, 0, false, false, this.state.wanted, this.modeMgr.hasRingingPayphone());
        this.ui.setSpeedLines(0);

        const moveInput = this.input.getMoveVector();
        this._fwdVec.set(-Math.sin(this.state.camYaw), 0, -Math.cos(this.state.camYaw));
        this._rightVec.set(Math.cos(this.state.camYaw), 0, -Math.sin(this.state.camYaw));

        this._moveVec.set(0, 0, 0)
            .addScaledVector(this._fwdVec, moveInput.y)
            .addScaledVector(this._rightVec, moveInput.x);

        const rawMag = Math.hypot(moveInput.x, moveInput.y);
        const autoTouchSprint = this.input.stickTouchId !== null && rawMag > 0.85;
        const spd = (this.input.isSprintPressed() || autoTouchSprint) ? 16 : 10.5;
        const lenSq = this._moveVec.lengthSq();

        this.player.slashTimer = Math.max(0, this.player.slashTimer - dt);
        this.player.recoilKick = Math.max(0, this.player.recoilKick - dt * 5.2);

        const wepIdx = this.player.wepIdx;
        const twoHanded = wepIdx === 2 || wepIdx === 3 || wepIdx === 4 || wepIdx === 5 || wepIdx === 7;
        const sw = lenSq > 0.004 ? Math.sin(this.player.walkCycle) * 0.65 : 0;

        if (lenSq > 0.004) {
            const mag = Math.min(1, Math.sqrt(lenSq));
            this._moveVec.normalize();
            this.player.pos.addScaledVector(this._moveVec, spd * mag * dt);
            this.player.heading = Math.atan2(this._moveVec.x, this._moveVec.z);

            this.player.walkCycle += dt * spd * mag * 1.1;
            const legSwing = Math.sin(this.player.walkCycle) * 0.65;
            this.player.limbs.legL.rotation.x = legSwing;
            this.player.limbs.legR.rotation.x = -legSwing;
        } else {
            this.player.limbs.legL.rotation.x = 0;
            this.player.limbs.legR.rotation.x = 0;
        }

        // Expressive Arm Poses: Raised Shooting Aim + Recoil Kick + Two-Handed Grip + Knife Slash
        if (wepIdx === 0) {
            if (this.player.slashTimer > 0) {
                const slashPhase = (0.26 - this.player.slashTimer) * 24;
                this.player.limbs.armR.rotation.x = -1.55 + Math.sin(slashPhase) * 1.15;
                this.player.limbs.armR.rotation.z = -0.25;
            } else {
                this.player.limbs.armR.rotation.x = sw * 0.6;
                this.player.limbs.armR.rotation.z = 0;
            }
            this.player.limbs.armL.rotation.x = -sw * 0.6;
            this.player.limbs.armL.rotation.z = 0;
        } else {
            this.player.limbs.armR.rotation.x = -1.48 + this.state.camPitch * 0.42 - this.player.recoilKick * 0.48;
            this.player.limbs.armR.rotation.z = 0.05;
            if (twoHanded) {
                this.player.limbs.armL.rotation.x = -1.16 + this.state.camPitch * 0.25 - this.player.recoilKick * 0.25;
                this.player.limbs.armL.rotation.z = -0.36;
            } else {
                this.player.limbs.armL.rotation.x = -sw * 0.55;
                this.player.limbs.armL.rotation.z = 0;
            }
        }

        if (this.input.isJumpPressed() && this.player.grounded) {
            this.player.vel.y = 11.5;
            this.player.grounded = false;
        }
        this.player.vel.y -= 28 * dt;
        this.player.pos.y += this.player.vel.y * dt;

        const floor = this.world.getSurfaceElevation(this.player.pos.x, this.player.pos.z);
        if (this.player.pos.y <= floor) {
            this.player.pos.y = floor;
            this.player.vel.y = 0;
            this.player.grounded = true;
        }

        // Drowning check
        if (this.world.isInWater(this.player.pos.x, this.player.pos.z) && this.player.pos.y <= 0.2) {
            this._handlePlayerDeath('DROWNED!');
            return;
        }

        const wantsCrouch = !!this.input.keys['KeyC'];
        const nearCoverObj = this.world.isNearCover(this.player.pos, 1.9)
            || this.vehicleMgr.vehicles.some(v => !v.destroyed && v.pos.distanceToSquared(this.player.pos) < 13);
        this.player.crouching = wantsCrouch;
        this.player.inCover = wantsCrouch || nearCoverObj;
        const targetScaleY = wantsCrouch ? 0.78 : (this.player.inCover ? 0.92 : 1.0);
        this.player.mesh.scale.y = THREE.MathUtils.lerp(this.player.mesh.scale.y, targetScaleY, Math.min(1, dt * 14));

        this.world.resolveCircleCollision(this.player.pos, 0.75);
        this.player.mesh.position.copy(this.player.pos);
        this.player.mesh.rotation.y = this.player.heading;

        // Fire 10-Weapon Arsenal with True Crosshair Aiming + Muzzle Flash + Recoil
        this.player.fireCd = Math.max(0, this.player.fireCd - dt);
        if (this.input.isFiringActive() && this.player.fireCd <= 0) {
            const wep = WEAPON_SPECS[this.player.wepIdx];
            if (this.player.ammo[this.player.wepIdx] > 0) {
                this.player.fireCd = wep.cd;
                if (this.player.ammo[this.player.wepIdx] !== Infinity) {
                    this.player.ammo[this.player.wepIdx]--;
                }

                const rightShoulder = new THREE.Vector3(Math.cos(this.player.heading), 0, -Math.sin(this.player.heading)).multiplyScalar(0.32);
                const muzzleApprox = this.player.pos.clone().add(new THREE.Vector3(0, 1.48, 0)).add(rightShoulder);
                this._aimDir.copy(this._computeCrosshairAimDir(muzzleApprox, wep.range + 15));

                this.player.heading = Math.atan2(this._aimDir.x, this._aimDir.z);
                this.player.mesh.rotation.y = this.player.heading;

                const muzzle = muzzleApprox.addScaledVector(this._aimDir, 0.85);
                this.combat.fireWeapon(muzzle, this._aimDir, wep, 'player');

                if (this.player.wepIdx === 0) {
                    this.player.slashTimer = 0.26;
                } else {
                    const kick = (wep.type === 'shotgun' || wep.type === 'rocket') ? 0.9 : 0.45;
                    this.player.recoilKick = Math.min(1.0, this.player.recoilKick + kick);
                }

                this.state.recoilPitch = Math.min(0.14, this.state.recoilPitch + (wep.recoil || 0.02));
                if (wep.type === 'shotgun' || wep.type === 'rocket') {
                    this.state.shake = Math.max(this.state.shake, wep.type === 'rocket' ? 0.35 : 0.22);
                }

                if (wep.type === 'c4') {
                    this.ui.setGadgetBarVisible(true);
                    this.input.setDetonateVisible(true);
                }
                if (!wep.auto) this.input.clearFiring();

                if (this.player.ammo[this.player.wepIdx] <= 0) {
                    this.cycleOwnedWeapon(1);
                    this.ui.toast(`OUT OF AMMO • ${WEAPON_SPECS[this.player.wepIdx].shortName} EQUIPPED`, 'text-amber');
                }
            } else {
                this.cycleOwnedWeapon(1);
                this.ui.toast(`OUT OF AMMO • ${WEAPON_SPECS[this.player.wepIdx].shortName} EQUIPPED`, 'text-amber');
            }
        }
    }

    _handleVehicleFiring(veh, camYaw, isHeli) {
        this.player.fireCd = Math.max(0, this.player.fireCd - this._lastDt);
        if (!this.input.isFiringActive() || this.player.fireCd > 0) return;

        if (isHeli) {
            this.player.fireCd = 0.13;
            const muzzle = veh.pos.clone().add(new THREE.Vector3(Math.sin(veh.heading) * 3.0, 1.0, Math.cos(veh.heading) * 3.0));
            const aimDir = this._computeCrosshairAimDir(muzzle, 140);
            this.combat.fireWeapon(muzzle, aimDir, WEAPON_SPECS[3], 'player');
            if (Math.random() < 0.25) {
                this.combat.fireWeapon(muzzle, aimDir, WEAPON_SPECS[7], 'player');
            }
        } else if (veh.spec.hasCannon) {
            this.player.fireCd = 0.85;
            const muzzle = veh.pos.clone().add(new THREE.Vector3(0, 2.0, 0));
            const cDir = this._computeCrosshairAimDir(muzzle, 150);
            muzzle.addScaledVector(cDir, 4.1);
            this.combat.fireWeapon(muzzle, cDir, WEAPON_SPECS[7], 'player');
            veh.vel.addScaledVector(cDir, -6.5);
            this.state.shake = Math.max(this.state.shake, 0.4);
        } else {
            this.player.fireCd = 0.15;
            const aimYaw = camYaw + Math.PI;
            const sDir = new THREE.Vector3(Math.sin(aimYaw), 0, Math.cos(aimYaw)).normalize();
            const muzzle = veh.pos.clone().add(new THREE.Vector3(0, 1.3, 0)).addScaledVector(sDir, 1.8);
            this.combat.fireWeapon(muzzle, sDir, WEAPON_SPECS[1], 'player');
        }
    }

    _updatePickups(dt, pPos) {
        const t = this.modeMgr.elapsed || 0;
        for (let i = 0; i < this.pickups.length; i++) {
            const pk = this.pickups[i];
            if (!pk.active) {
                pk.timer -= dt;
                if (pk.timer <= 0) {
                    pk.active = true;
                    pk.mesh.visible = true;
                }
                continue;
            }
            const item = pk.mesh.children[0];
            if (item) {
                item.rotation.y += dt * 2.4;
                item.position.y = Math.sin(t * 3.2 + pk.phase) * 0.16;
            }
            if (pk.mesh.position.distanceTo(pPos) < 3.4) {
                this.audio.playPickup();
                pk.active = false;
                pk.mesh.visible = false;
                pk.timer = 15;

                if (pk.type === 'health') this.player.hp = Math.min(100, this.player.hp + 50);
                else if (pk.type === 'armor') this.player.armor = Math.min(100, this.player.armor + 50);
                else if (pk.type === 'shotgun') this.player.ammo[2] += 16;
                else if (pk.type === 'minigun') this.player.ammo[3] += 200;
                else if (pk.type === 'flame') this.player.ammo[4] += 100;
                else if (pk.type === 'laser') this.player.ammo[5] += 60;
                else if (pk.type === 'rocket') this.player.ammo[7] += 6;
                else if (pk.type === 'c4') this.player.ammo[8] += 4;
                else if (pk.type === 'turret') this.player.ammo[9] += 2;
                this.ui.toast(pk.label, 'text-cyan');
            }
        }
    }

    _updateBusted(dt, activePos) {
        if (this.state.wanted >= 1 && this.state.wanted <= 2) {
            const playerSpd = this.player.inVehicle ? Math.abs(this.player.inVehicle.speed) : 0;
            const copNear = this.combat.peds.some(p => !p.dead && p.role === 'police' && p.pos.distanceTo(this.player.pos) < 6.5)
                         || this.vehicleMgr.vehicles.some(v => !v.destroyed && v.aiRole === 'police' && v.pos.distanceTo(activePos) < 8.5);
            if (copNear && playerSpd < 6) {
                this.state.bustedProgress += dt * 38;
                this.ui.setBustedProgress(this.state.bustedProgress);
                if (this.state.bustedProgress >= 100) {
                    this.state.bustedProgress = 0;
                    this.ui.setBustedProgress(0);
                    this.state.wanted = 0;
                    this.state.heat = 0;
                    this.player.ammo = [Infinity, Infinity, 0, 0, 0, 0, 0, 0, 0, 0];
                    this.selectWeapon(1);
                    this.ui.toast('🚨 BUSTED! HEAVY WEAPONS CONFISCATED!', 'text-cyan');
                }
            } else {
                this.state.bustedProgress = Math.max(0, this.state.bustedProgress - dt * 50);
                this.ui.setBustedProgress(this.state.bustedProgress);
            }
        } else if (this.state.bustedProgress > 0) {
            this.state.bustedProgress = 0;
            this.ui.setBustedProgress(0);
        }
    }

    _updateCamera(dt) {
        const { dx, dy } = this.input.consumeCameraDelta();
        if (dx !== 0 || dy !== 0) {
            this.state.camYaw -= dx * 0.0055;
            this.state.camPitch = Math.max(0.04, Math.min(0.85, this.state.camPitch + dy * 0.0045));
        }

        this.state.recoilPitch = Math.max(0, this.state.recoilPitch - dt * 0.45);
        this.state.shake = Math.max(0, this.state.shake - dt * 2.8);

        const targetVeh = this.player.rcVehicle || this.player.inVehicle;
        const target = targetVeh ? targetVeh.pos : this.player.pos;

        if (targetVeh && !this.input.isDraggingMouse && this.input.camTouchId === null) {
            const cineSweep = (this.demo.active && !this.input.hasRecentManualInput(2200))
                ? Math.sin(performance.now() * 0.00055) * 0.24
                : 0;
            const tYaw = targetVeh.heading + Math.PI + cineSweep;
            let diff = tYaw - this.state.camYaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            this.state.camYaw += diff * Math.min(1, dt * 4.2);
            this.state.camPitch = THREE.MathUtils.lerp(this.state.camPitch, targetVeh.spec.isHeli ? 0.22 : 0.15, dt * 2.2);
        }

        const spdRatio = targetVeh ? Math.min(1, Math.abs(targetVeh.speed) / 72) : 0;
        const effPitch = Math.max(0.02, this.state.camPitch - this.state.recoilPitch * 0.45);
        const zoomMult = this.state.camZoom === 0 ? 1.0 : 1.38;
        const baseDist = targetVeh
            ? (targetVeh.spec.isRC ? 4.2 : (targetVeh.spec.isHeli ? 13.5 : (targetVeh.spec.length > 5.4 ? 9.8 : 8.1)))
            : 6.2;
        const dist = (baseDist + spdRatio * 1.15) * zoomMult;
        const hOff = (targetVeh
            ? (targetVeh.spec.isRC ? 1.55 : (targetVeh.spec.isHeli ? 4.2 : (targetVeh.spec.height > 1.8 ? 3.1 : 2.35)))
            : 2.35) * zoomMult;

        const cxBase = target.x + Math.sin(this.state.camYaw) * dist * Math.cos(effPitch);
        const czBase = target.z + Math.cos(this.state.camYaw) * dist * Math.cos(effPitch);
        // Over-the-shoulder right offset on foot so the player never blocks the center aim crosshair
        const shoulderRightX = targetVeh ? 0 : Math.cos(this.state.camYaw) * 0.78;
        const shoulderRightZ = targetVeh ? 0 : -Math.sin(this.state.camYaw) * 0.78;
        const groundAtCam = this.world.getSurfaceElevation(cxBase + shoulderRightX, czBase + shoulderRightZ);
        const cy = Math.max(groundAtCam + 1.0, target.y + hOff + Math.sin(effPitch) * dist);

        this._camDesiredPos.set(cxBase + shoulderRightX, cy, czBase + shoulderRightZ);
        if (this.state.shake > 0.005) {
            const sh = this.state.shake * 0.65;
            this._camDesiredPos.x += (Math.random() - 0.5) * sh;
            this._camDesiredPos.y += (Math.random() - 0.5) * sh;
            this._camDesiredPos.z += (Math.random() - 0.5) * sh;
        }
        this.camera.position.lerp(this._camDesiredPos, Math.min(1, dt * 15));

        if (targetVeh) {
            const lookFwd = targetVeh.spec.isRC ? 1.4 : 3.6;
            const lookY = targetVeh.spec.height > 1.8 ? 2.15 : 1.55;
            this._camLookTarget.set(
                target.x + Math.sin(targetVeh.heading) * lookFwd,
                target.y + lookY + this.state.recoilPitch * 1.2,
                target.z + Math.cos(targetVeh.heading) * lookFwd
            );
        } else {
            const aimFwdX = -Math.sin(this.state.camYaw) * 2.6;
            const aimFwdZ = -Math.cos(this.state.camYaw) * 2.6;
            const crouchCamDrop = this.player.crouching ? -0.35 : 0;
            this._camLookTarget.set(
                target.x + shoulderRightX * 0.78 + aimFwdX,
                target.y + 1.62 + crouchCamDrop + this.state.recoilPitch * 1.5,
                target.z + shoulderRightZ * 0.78 + aimFwdZ
            );
        }
        this.camera.lookAt(this._camLookTarget);

        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, 63 + spdRatio * 17, dt * 6);
        this.camera.updateProjectionMatrix();
    }

    _updateDemoAutopilot(dt, activePos, activeVeh) {
        if (!this.demo.active) return;

        const isManual = this.input.hasRecentManualInput(2200);
        if (!isManual) {
            this.demo.timer += dt;
            if (this.demo.timer >= this.demo.duration) {
                this.nextDemoScene();
                return;
            }
        }

        const sceneCfg = DEMO_REEL[this.demo.index % DEMO_REEL.length];
        this.ui.showDemoOverlay(true, {
            index: this.demo.index,
            total: DEMO_REEL.length,
            title: sceneCfg.title,
            sub: sceneCfg.sub,
            progressPct: (this.demo.timer / Math.max(1, this.demo.duration)) * 100,
            isManual
        });

        const pilot = this.demo.pilot;
        pilot.moveX = 0;
        pilot.moveY = 0;
        pilot.throttle = 0;
        pilot.steer = 0;
        pilot.fire = false;
        pilot.sprint = false;
        pilot.nitro = false;
        pilot.ascend = false;
        pilot.descend = false;

        if (isManual) return;

        // Keep player topped up & armed during Showcase
        if (this.player.hp < 65) this.player.hp = 100;
        if (this.player.ammo[this.player.wepIdx] !== Infinity && this.player.ammo[this.player.wepIdx] < 10) {
            this.player.ammo[this.player.wepIdx] = 120;
        }

        this.demo.strafeTimer -= dt;
        if (this.demo.strafeTimer <= 0) {
            this.demo.strafeTimer = 1.2 + Math.random() * 1.4;
            this.demo.strafeSign *= -1;
        }

        const mode = this.modeMgr.mode;
        let navGoal = null;

        if ((mode === 'race' || mode === 'sprint' || mode === 'knockout') && this.modeMgr.checkpoints.length > 0) {
            const cp = this.modeMgr.checkpoints[this.modeMgr.cpIdx % this.modeMgr.checkpoints.length];
            navGoal = cp.pos || cp;
        } else if (mode === 'swag') {
            navGoal = this.modeMgr.hasSwag ? this.modeMgr.basePos : this.modeMgr.redBasePos;
        } else if (mode === 'kingpin' && this.modeMgr.modeObjects[0]?.position) {
            navGoal = this.modeMgr.modeObjects[0].position;
        } else if (mode === 'conquest' && this.modeMgr.checkpoints.length > 0) {
            let bestSector = null;
            let bestDist = Infinity;
            for (let i = 0; i < this.modeMgr.checkpoints.length; i++) {
                const sec = this.modeMgr.checkpoints[i];
                if (sec.owner !== 'blue') {
                    const d = activePos.distanceTo(sec.pos);
                    if (d < bestDist) {
                        bestDist = d;
                        bestSector = sec.pos;
                    }
                }
            }
            navGoal = bestSector || this.modeMgr.checkpoints[0].pos;
        } else if (mode === 'rampage' && this.modeMgr.payphones.length > 0 && !this.modeMgr.activeMission) {
            const ph = this.modeMgr.payphones.find(p => p.ringing);
            if (ph) navGoal = ph.pos;
        }

        // Find nearest hostile ped or vehicle for live combat engagement
        let combatTarget = null;
        let combatDist = 68;
        for (let i = 0; i < this.combat.peds.length; i++) {
            const p = this.combat.peds[i];
            if (p.dead || p.role === 'civilian' || p.role === 'blue_gang') continue;
            const d = activePos.distanceTo(p.pos);
            if (d < combatDist) {
                combatDist = d;
                combatTarget = p.pos;
            }
        }
        if (!combatTarget && (mode === 'gang' || mode === 'rampage' || mode === 'conquest' || mode === 'swag')) {
            for (let i = 0; i < this.vehicleMgr.vehicles.length; i++) {
                const v = this.vehicleMgr.vehicles[i];
                if (v.destroyed || v === activeVeh) continue;
                if (v.aiRole === 'police' || v.aiRole === 'swag_hunter_red' || v.aiRole === 'enemy_tank') {
                    const d = activePos.distanceTo(v.pos);
                    if (d < 78) {
                        combatDist = d;
                        combatTarget = v.pos;
                        break;
                    }
                }
            }
        }

        const effectiveGoal = navGoal || combatTarget;

        if (activeVeh) {
            if (activeVeh.spec.isHeli) {
                const targetAlt = 14.5;
                if (activeVeh.pos.y < targetAlt - 1.5) pilot.ascend = true;
                else if (activeVeh.pos.y > targetAlt + 3.0) pilot.descend = true;

                const steerPt = combatTarget && combatDist < 65 ? combatTarget : effectiveGoal;
                if (steerPt) {
                    const dx = steerPt.x - activeVeh.pos.x;
                    const dz = steerPt.z - activeVeh.pos.z;
                    const desiredHead = Math.atan2(dx, dz);
                    let diff = desiredHead - activeVeh.heading;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;
                    pilot.steer = Math.max(-1, Math.min(1, diff * 1.9));
                    pilot.throttle = Math.hypot(dx, dz) > 16 ? 0.92 : 0.35;
                    pilot.nitro = Math.abs(diff) < 0.3 && Math.hypot(dx, dz) > 35;
                }
                if (combatTarget && combatDist < 72) {
                    pilot.fire = true;
                }
            } else {
                const steerPt = effectiveGoal
                    ? (this.world.getNavTarget ? this.world.getNavTarget(activeVeh.pos, effectiveGoal) : effectiveGoal)
                    : null;
                if (steerPt) {
                    const dx = steerPt.x - activeVeh.pos.x;
                    const dz = steerPt.z - activeVeh.pos.z;
                    const dist = Math.hypot(dx, dz);
                    const desiredHead = Math.atan2(dx, dz);
                    let diff = desiredHead - activeVeh.heading;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;

                    if (Math.abs(activeVeh.speed) < 1.8) {
                        this.demo.stuckTimer += dt;
                    } else {
                        this.demo.stuckTimer = 0;
                    }

                    if (this.demo.stuckTimer > 1.3 && this.demo.stuckTimer < 2.2) {
                        pilot.throttle = -0.65;
                        pilot.steer = diff >= 0 ? -1 : 1;
                    } else {
                        if (this.demo.stuckTimer >= 2.2) this.demo.stuckTimer = 0;
                        pilot.steer = Math.max(-1, Math.min(1, diff * 2.2));
                        pilot.throttle = dist > 6 ? 0.95 : 0.35;
                        pilot.nitro = Math.abs(diff) < 0.28 && dist > 20;
                    }
                }
                if (combatTarget && combatDist < 68 && !['race', 'sprint', 'knockout'].includes(mode)) {
                    const aimYaw = Math.atan2(-(combatTarget.x - activeVeh.pos.x), -(combatTarget.z - activeVeh.pos.z));
                    let cDiff = aimYaw - this.state.camYaw;
                    while (cDiff > Math.PI) cDiff -= Math.PI * 2;
                    while (cDiff < -Math.PI) cDiff += Math.PI * 2;
                    this.state.camYaw += cDiff * Math.min(1, dt * 6);
                    pilot.fire = true;
                }
            }
        } else {
            // On-Foot Action Pilot
            const farGoal = navGoal && activePos.distanceTo(navGoal) > 16
                ? (this.world.getNavTarget ? this.world.getNavTarget(activePos, navGoal) : navGoal)
                : null;
            const lookPt = farGoal || combatTarget || effectiveGoal;
            if (lookPt) {
                const dx = lookPt.x - this.player.pos.x;
                const dz = lookPt.z - this.player.pos.z;
                const targetCamYaw = Math.atan2(-dx, -dz);
                let cDiff = targetCamYaw - this.state.camYaw;
                while (cDiff > Math.PI) cDiff -= Math.PI * 2;
                while (cDiff < -Math.PI) cDiff += Math.PI * 2;
                this.state.camYaw += cDiff * Math.min(1, dt * 6.5);
                this.state.camPitch = THREE.MathUtils.lerp(this.state.camPitch, 0.18, dt * 4);
            }

            if (navGoal && activePos.distanceTo(navGoal) > 12) {
                pilot.moveY = 1;
                pilot.sprint = true;
            } else if (combatTarget) {
                pilot.moveX = this.demo.strafeSign * 0.72;
                pilot.moveY = combatDist > 18 ? 0.75 : (combatDist < 8 ? -0.4 : 0.15);
                pilot.sprint = combatDist > 20;
            } else {
                pilot.moveY = 0.65;
            }

            if (combatTarget && combatDist < 54) {
                const hasLOS = this.world.hasLineOfSight(
                    this.player.pos.x, this.player.pos.y + 1.4, this.player.pos.z,
                    combatTarget.x, combatTarget.y + 1.2, combatTarget.z
                );
                pilot.fire = hasLOS;
            }
        }
    }

    _updateSimulation(dt) {
        if (!this.state.running || this.state.paused) return;
        this._lastDt = dt;

        const activeVeh = this.player.rcVehicle || this.player.inVehicle;
        const activePos = activeVeh ? activeVeh.pos : this.player.pos;
        const activeHeading = activeVeh ? activeVeh.heading : this.player.heading;

        if (this.demo.active) {
            this._updateDemoAutopilot(dt, activePos, activeVeh);
        }

        this.world.updateWeather(dt, activePos);
        this.combat.updatePoliceEscalation(dt, this.state.wanted, activePos, activeHeading);
        this._updateBusted(dt, activePos);

        const raceFrozen = this.modeMgr.raceCountdown > 0;
        if (activeVeh) {
            if (raceFrozen) {
                activeVeh.speed = 0;
                activeVeh.vel.set(0, 0, 0);
                this.vehicleMgr.syncPlayerVehicleLights(activeVeh, 0);
                this.audio.updateContinuous(dt, 0.05, true, activeVeh.spec.isHeli, this.state.wanted, false);
                this.ui.setSpeedLines(0);
            } else {
                const res = this.vehicleMgr.updatePlayerControl(dt, activeVeh, this.input, this.state.camYaw, (veh, cy, heli) =>
                    this._handleVehicleFiring(veh, cy, heli)
                );
                this.vehicleMgr.syncPlayerVehicleLights(activeVeh, this.input.getVehicleThrottle());
                this.audio.updateContinuous(dt, res.speedRatio, true, activeVeh.spec.isHeli, this.state.wanted, this.modeMgr.hasRingingPayphone());
                this.ui.setSpeedLines(res.isNitro ? 0.85 : 0);

                if (res.isDrift && Math.abs(activeVeh.speed) > 15) {
                    const fwd = new THREE.Vector3(Math.sin(activeVeh.heading), 0, Math.cos(activeVeh.heading));
                    const rear = activeVeh.pos.clone().addScaledVector(fwd, -activeVeh.spec.length * 0.45);
                    this.combat.spawnParticle(rear.x, rear.y + 0.3, rear.z, 0, 1.5, 0, 0xe2e8f0, 1.1, 0.32, 0);
                }
                if (res.isNitro) {
                    const fwd = new THREE.Vector3(Math.sin(activeVeh.heading), 0, Math.cos(activeVeh.heading));
                    const ex = activeVeh.pos.clone().addScaledVector(fwd, -activeVeh.spec.length * 0.5);
                    this.combat.spawnParticle(ex.x, ex.y + 0.45, ex.z, -fwd.x * 11, 0, -fwd.z * 11, 0x38bdf8, 0.9, 0.14, 0);
                }
            }
        } else {
            this.vehicleMgr.syncPlayerVehicleLights(null, 0);
            this._updatePlayerOnFoot(dt);
        }

        this.vehicleMgr.updateAll(dt, activePos, this.modeMgr.checkpoints, this.combat, () => {
            this._handlePlayerDeath('DROWNED IN WATER!');
        }, raceFrozen, !!activeVeh);
        this.combat.updateAll(dt, activePos, !!activeVeh, this.input.isFiringActive(), this.state.wanted);
        this._updatePickups(dt, activePos);
        const modePlayerPos = this.player.inVehicle ? this.player.inVehicle.pos : this.player.pos;
        this.modeMgr.update(dt, modePlayerPos, this.state);
        this._updateCamera(dt);
        this.ui.updateRivalNameplates(this.camera, this.combat.peds, activePos, this.modeMgr.mode);
        this.ui.updateObjectiveWaypoint(this.camera, activePos, this.modeMgr, this.vehicleMgr.vehicles);

        const nearestVeh = (this.player.inVehicle || this.player.rcVehicle) ? null : this.vehicleMgr.getNearestEnterable(this.player.pos);
        this.ui.updateHUD(
            this.state,
            this.player,
            nearestVeh,
            this.world,
            this.vehicleMgr.vehicles,
            this.combat.peds,
            this.pickups,
            this.modeMgr
        );
    }

    startLoop() {
        let last = performance.now();
        let fpsFrames = 0;
        let fpsAccum = 0;
        const tick = now => {
            requestAnimationFrame(tick);
            if (document.hidden || this._contextLost) {
                last = now;
                return;
            }
            const rawDt = Math.max(0.001, (now - last) / 1000);
            const dt = Math.min(0.05, rawDt);
            last = now;

            fpsFrames++;
            fpsAccum += rawDt;
            if (fpsAccum >= 0.4) {
                this.state.fps = Math.min(120, Math.round(fpsFrames / fpsAccum));
                fpsFrames = 0;
                fpsAccum = 0;
            }

            try {
                if (this.demo.introActive) {
                    this._updateDemoIntro(dt);
                } else if (!this.state.running) {
                    const t = now * 0.00018;
                    this.camera.position.set(Math.cos(t) * 58, 76, Math.sin(t) * 58);
                    this.camera.lookAt(0, 4, 0);
                } else {
                    this._updateSimulation(dt);
                }
                this.renderer.render(this.scene, this.camera);
            } catch (err) {
                console.error('Frame error:', err);
            }
        };
        requestAnimationFrame(tick);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const app = new EkoBlitzApp();
    const members = new MembersManager();
    void members.init();
    app.startLoop();

    void import('./session-tracker.js')
        .then(({ SessionTracker }) => new SessionTracker().start())
        .catch(error => console.error('Could not load optional session tracking:', error));
});
