import * as THREE from 'https://esm.sh/three@0.160.0';

export const VEHICLE_SPECS = {
    danfo:     { name: 'LAGOS DANFO BUS',   category: 'LAGOS TRANSIT', maxSpeed: 46, accel: 31, turn: 2.4, grip: 0.94, driftGrip: 0.85, hp: 230, width: 2.35, height: 1.95, length: 5.1,  colors: [0xfacc15], isDanfo: true },
    taxi:      { name: 'METRO TAXI',        category: 'EVERYDAY',      maxSpeed: 50, accel: 33, turn: 2.6, grip: 0.94, driftGrip: 0.85, hp: 145, width: 2.25, height: 1.32, length: 4.7,  colors: [0xfacc15], silhouette: 'sedan' },
    cop:       { name: 'COP INTERCEPTOR',   category: 'POLICE',        maxSpeed: 58, accel: 38, turn: 2.8, grip: 0.95, driftGrip: 0.86, hp: 175, width: 2.25, height: 1.34, length: 4.85, colors: [0x0f172a], isPolice: true, silhouette: 'sedan' },
    swat:      { name: 'ARMORED SWAT VAN',  category: 'POLICE',        maxSpeed: 44, accel: 26, turn: 2.1, grip: 0.93, driftGrip: 0.85, hp: 350, width: 2.6,  height: 2.1,  length: 5.5,  colors: [0x1e293b], isPolice: true, hasRam: true, silhouette: 'van' },
    fjord:     { name: 'FJORD SEDAN',       category: 'EVERYDAY',      maxSpeed: 48, accel: 30, turn: 2.5, grip: 0.94, driftGrip: 0.85, hp: 150, width: 2.2,  height: 1.32, length: 4.65, colors: [0x3b82f6, 0x94a3b8, 0xdc2626], silhouette: 'sedan' },
    pug:       { name: 'PUG GTI',           category: 'HATCHBACK',     maxSpeed: 54, accel: 37, turn: 3.0, grip: 0.95, driftGrip: 0.84, hp: 130, width: 2.05, height: 1.28, length: 4.15, colors: [0xef4444, 0x22c55e, 0xffffff], silhouette: 'hatch' },
    pickup:    { name: 'RANGER PICKUP',     category: 'UTILITY',       maxSpeed: 47, accel: 31, turn: 2.4, grip: 0.93, driftGrip: 0.85, hp: 210, width: 2.4,  height: 1.56, length: 5.05, colors: [0x92400e, 0x15803d, 0x475569], silhouette: 'pickup' },
    icecream:  { name: 'ICE CREAM VAN',     category: 'UTILITY',       maxSpeed: 40, accel: 24, turn: 2.1, grip: 0.92, driftGrip: 0.84, hp: 220, width: 2.45, height: 2.1,  length: 5.2,  colors: [0xf472b6], silhouette: 'van' },
    limo:      { name: 'STRETCH LIMO',      category: 'LUXURY',        maxSpeed: 50, accel: 28, turn: 2.0, grip: 0.94, driftGrip: 0.86, hp: 230, width: 2.3,  height: 1.34, length: 6.8,  colors: [0x111827, 0xf8fafc], silhouette: 'sedan' },
    bus:       { name: 'BRT TRANSIT BUS',   category: 'HEAVY',         maxSpeed: 39, accel: 21, turn: 1.7, grip: 0.93, driftGrip: 0.86, hp: 440, width: 2.75, height: 2.5,  length: 7.6,  colors: [0x2563eb, 0xf97316], hasRam: true, silhouette: 'van' },
    truck:     { name: 'HAULER SEMI TRUCK', category: 'HEAVY',         maxSpeed: 42, accel: 22, turn: 1.8, grip: 0.93, driftGrip: 0.86, hp: 480, width: 2.8,  height: 2.6,  length: 7.2,  colors: [0xb91c1c, 0x334155], hasRam: true, silhouette: 'truck' },
    vapour:    { name: 'VAPOUR GT',         category: 'SPORTS',        maxSpeed: 68, accel: 46, turn: 3.0, grip: 0.95, driftGrip: 0.87, hp: 145, width: 2.32, height: 1.14, length: 4.75, colors: [0x06b6d4, 0xa855f7, 0xf97316], hasSpoiler: true, silhouette: 'sport' },
    x550r:     { name: 'X550R HYPERCAR',    category: 'SUPERCAR',      maxSpeed: 74, accel: 50, turn: 3.1, grip: 0.96, driftGrip: 0.88, hp: 140, width: 2.38, height: 1.08, length: 4.8,  colors: [0xec4899, 0xfacc15, 0xffffff], hasSpoiler: true, silhouette: 'sport' },
    rocketcar: { name: 'ROCKET CAR',        category: 'PROTOTYPE',     maxSpeed: 94, accel: 68, turn: 2.7, grip: 0.96, driftGrip: 0.88, hp: 150, width: 2.22, height: 1.06, length: 5.25, colors: [0xf97316], isRocketCar: true, hasSpoiler: true, silhouette: 'sport' },
    tank:      { name: 'MILITARY TANK',     category: 'ARMORED',       maxSpeed: 34, accel: 24, turn: 1.8, grip: 0.96, driftGrip: 0.92, hp: 780, width: 3.3,  height: 2.2,  length: 6.2,  colors: [0x3f6212], hasCannon: true, hasRam: true },
    heli:      { name: 'ATTACK HELICOPTER', category: 'AIRCRAFT',      maxSpeed: 58, accel: 38, turn: 2.5, grip: 0.90, driftGrip: 0.90, hp: 260, width: 2.8,  height: 2.6,  length: 6.5,  colors: [0x1e293b, 0x0f766e], isHeli: true },
    boat:      { name: 'OFFSHORE SPEEDBOAT',category: 'MARINE',        maxSpeed: 62, accel: 42, turn: 2.8, grip: 0.92, driftGrip: 0.86, hp: 180, width: 2.4,  height: 1.2,  length: 5.4,  colors: [0x0284c7, 0xf43f5e], isBoat: true },
    rccar:     { name: 'RC BOMB CAR',       category: 'REMOTE',        maxSpeed: 54, accel: 52, turn: 3.8, grip: 0.95, driftGrip: 0.88, hp: 45,  width: 1.0,  height: 0.6,  length: 1.5,  colors: [0xef4444], isRC: true }
};

function createExtrudedProfile(points) {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
        shape.lineTo(points[i][0], points[i][1]);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
        steps: 1,
        depth: 1,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2
    });
    // Profile authored in (Z-forward, Y-up), extrude depth along Z -> rotate so X is width, Y is height, Z is length
    geo.translate(0, 0, -0.5);
    geo.rotateY(Math.PI / 2);
    return geo;
}

export class VehicleManager {
    constructor(scene, world, audio) {
        this.scene = scene;
        this.world = world;
        this.audio = audio;
        this.vehicles = [];
        this._shared = {};
        this._initSharedMeshes();

        this._vFwd = new THREE.Vector3();
        this._vRight = new THREE.Vector3();
        this._vDiff = new THREE.Vector3();
        this._vToTarget = new THREE.Vector3();
        this._tmpRelVel = new THREE.Vector3();
        this._tmpMuz = new THREE.Vector3();
    }

    _initSharedMeshes() {
        this._shared.darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.16, metalness: 0.82 });
        this._shared.glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.08, metalness: 0.92 });
        this._shared.blackStripeMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.5, metalness: 0.2 });
        this._shared.chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.9 });
        this._shared.wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
        this._shared.rimMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.22, metalness: 0.88 });
        this._shared.hlMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
        this._shared.hlOffMat = new THREE.MeshBasicMaterial({ color: 0x475569 });
        this._shared.tlMat = new THREE.MeshBasicMaterial({ color: 0xff2b2b });
        this._shared.tlDimMat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
        this._shared.revMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
        this._shared.revOffMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
        this._shared.shadowMat = new THREE.MeshBasicMaterial({
            color: 0x020617,
            transparent: true,
            opacity: 0.36,
            depthWrite: false
        });
        this._shared.tailHaloMat = new THREE.MeshBasicMaterial({
            color: 0xff1e1e,
            transparent: true,
            opacity: 0.34,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide
        });
        this._shared.beamMat = new THREE.MeshBasicMaterial({
            color: 0xfff7cc,
            transparent: true,
            opacity: 0.16,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide
        });
        this._shared.amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
        this._shared.blueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
        this._shared.rcAntMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        this._shared.cargoMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });

        this._shared.lightGeo = new THREE.BoxGeometry(0.42, 0.18, 0.08);
        this._shared.revGeo = new THREE.BoxGeometry(0.18, 0.14, 0.09);
        this._shared.haloGeo = new THREE.PlaneGeometry(0.95, 0.55);
        this._shared.beamGeo = new THREE.PlaneGeometry(7.2, 19.0);
        this._shared.beamGeo.rotateX(-Math.PI / 2);
        this._shared.shadowGeo = new THREE.CircleGeometry(1, 16);
        this._shared.shadowGeo.rotateX(-Math.PI / 2);
        this._shared.sirenGeo = new THREE.BoxGeometry(0.5, 0.2, 0.35);

        const stdWheel = new THREE.CylinderGeometry(0.46, 0.46, 0.36, 14);
        stdWheel.rotateZ(Math.PI / 2);
        this._shared.stdWheelGeo = stdWheel;

        const stdRim = new THREE.CylinderGeometry(0.26, 0.26, 0.38, 10);
        stdRim.rotateZ(Math.PI / 2);
        this._shared.stdRimGeo = stdRim;

        const rcWheel = new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10);
        rcWheel.rotateZ(Math.PI / 2);
        this._shared.rcWheelGeo = rcWheel;

        this._shared.unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
        this._shared.barrelGeo = new THREE.CylinderGeometry(0.20, 0.25, 4.4, 12);
        this._shared.thrusterGeo = new THREE.CylinderGeometry(0.32, 0.44, 1.35, 10);
        this._shared.antennaGeo = new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6);
        this._shared.exhaustGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.32, 8);
        this._shared.exhaustGeo.rotateX(Math.PI / 2);

        // Sculpted Extruded Car Side Profiles (normalized around length 1, height 1)
        this._shared.sedanBodyGeo = createExtrudedProfile([
            [-0.50, 0.00], [0.50, 0.00], [0.50, 0.34], [0.22, 0.44],
            [0.06, 0.88], [-0.28, 0.88], [-0.42, 0.46], [-0.50, 0.42]
        ]);
        this._shared.sportBodyGeo = createExtrudedProfile([
            [-0.50, 0.00], [0.50, 0.00], [0.50, 0.24], [0.20, 0.40],
            [0.02, 0.84], [-0.24, 0.84], [-0.48, 0.44], [-0.50, 0.36]
        ]);
        this._shared.hatchBodyGeo = createExtrudedProfile([
            [-0.50, 0.00], [0.50, 0.00], [0.50, 0.34], [0.24, 0.46],
            [0.05, 0.90], [-0.40, 0.90], [-0.50, 0.46]
        ]);
        this._shared.danfoBodyGeo = createExtrudedProfile([
            [-0.50, 0.00], [0.50, 0.00], [0.50, 0.46], [0.43, 0.92],
            [-0.47, 0.92], [-0.50, 0.48]
        ]);

        // Boat V-hull profile
        const boatShape = new THREE.Shape();
        boatShape.moveTo(0, 0.56);
        boatShape.lineTo(0.48, 0.12);
        boatShape.lineTo(0.45, -0.50);
        boatShape.lineTo(-0.45, -0.50);
        boatShape.lineTo(-0.48, 0.12);
        boatShape.closePath();
        const boatGeo = new THREE.ExtrudeGeometry(boatShape, { steps: 1, depth: 0.75, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03 });
        boatGeo.rotateX(-Math.PI / 2);
        this._shared.boatHullGeo = boatGeo;

        this._playerSpot = new THREE.SpotLight(0xfff4d6, 0, 52, Math.PI / 4.2, 0.58, 1.35);
        this._playerSpotTarget = new THREE.Object3D();
        this._playerBeamMesh = new THREE.Mesh(this._shared.beamGeo, this._shared.beamMat);
        this._playerBeamMesh.visible = false;
        this.scene.add(this._playerSpot, this._playerSpotTarget, this._playerBeamMesh);
        this._playerSpot.target = this._playerSpotTarget;
    }

    clear() {
        for (let i = 0; i < this.vehicles.length; i++) {
            const v = this.vehicles[i];
            this.scene.remove(v.mesh);
            if (v.bodyMat) v.bodyMat.dispose();
        }
        this.vehicles.length = 0;
        if (this._playerSpot) this._playerSpot.intensity = 0;
        if (this._playerBeamMesh) this._playerBeamMesh.visible = false;
    }

    spawn(typeKey, x, z, heading = 0, aiRole = 'civilian', customColor = null) {
        const spec = VEHICLE_SPECS[typeKey] || VEHICLE_SPECS.fjord;
        const color = customColor !== null ? customColor : spec.colors[Math.floor(Math.random() * spec.colors.length)];
        const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.24, metalness: 0.58 });

        const group = new THREE.Group();
        let turret = null;
        let mainRotor = null;
        let tailRotor = null;
        let lightbar = null;
        const wheels = [];
        const hlMeshes = [];
        const tlMeshes = [];
        const revMeshes = [];
        const haloMeshes = [];

        // Soft contact shadow underneath every vehicle
        if (!spec.isBoat) {
            const sh = new THREE.Mesh(this._shared.shadowGeo, this._shared.shadowMat);
            sh.scale.set(spec.width * 0.66, 1, spec.length * 0.56);
            sh.position.y = 0.03;
            group.add(sh);
        }

        if (spec.isHeli) {
            const fuselage = new THREE.Mesh(this._shared.unitBoxGeo, bodyMat);
            fuselage.scale.set(1.85, 1.45, 4.4);
            fuselage.position.y = 1.6;
            fuselage.castShadow = true;
            group.add(fuselage);

            const canopy = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.glassMat);
            canopy.scale.set(1.55, 1.0, 1.85);
            canopy.position.set(0, 1.55, 2.15);
            group.add(canopy);

            const tailBoom = new THREE.Mesh(this._shared.unitBoxGeo, bodyMat);
            tailBoom.scale.set(0.48, 0.56, 3.6);
            tailBoom.position.set(0, 1.72, -3.4);
            group.add(tailBoom);

            // Landing Skids
            [-0.95, 0.95].forEach(sx => {
                const skid = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.chromeMat);
                skid.scale.set(0.12, 0.12, 3.8);
                skid.position.set(sx, 0.22, 0.2);
                group.add(skid);
            });

            mainRotor = new THREE.Group();
            mainRotor.position.set(0, 2.55, 0.2);
            const b1 = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.darkMat);
            b1.scale.set(8.8, 0.08, 0.36);
            const b2 = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.darkMat);
            b2.scale.set(0.36, 0.08, 8.8);
            mainRotor.add(b1, b2);
            group.add(mainRotor);

            tailRotor = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.darkMat);
            tailRotor.scale.set(0.12, 1.75, 0.22);
            tailRotor.position.set(0.35, 1.95, -5.0);
            group.add(tailRotor);
        } else if (spec.isBoat) {
            const hull = new THREE.Mesh(this._shared.boatHullGeo, bodyMat);
            hull.scale.set(spec.width, 1.0, spec.length);
            hull.position.y = 0.16;
            hull.castShadow = true;
            const deck = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.chromeMat);
            deck.scale.set(spec.width * 0.72, 0.18, spec.length * 0.62);
            deck.position.set(0, 0.88, -0.3);
            const windshield = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.glassMat);
            windshield.scale.set(spec.width * 0.7, 0.45, 0.9);
            windshield.position.set(0, 1.12, 0.45);
            windshield.rotation.x = -0.35;
            group.add(hull, deck, windshield);
        } else if (spec.isDanfo) {
            // Iconic Sculpted Lagos Yellow Danfo Bus (raised cleanly above 0.46m wheels!)
            const body = new THREE.Mesh(this._shared.danfoBodyGeo, bodyMat);
            body.scale.set(spec.width, spec.height * 0.96, spec.length);
            body.position.y = 0.32;
            body.castShadow = true;
            body.receiveShadow = true;
            group.add(body);

            // Twin Parallel Black Horizontal Stripes
            [0.72, 0.98].forEach(sy => {
                const stripe = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.blackStripeMat);
                stripe.scale.set(spec.width + 0.07, 0.11, spec.length * 0.96);
                stripe.position.set(0, sy, -0.04);
                group.add(stripe);
            });

            // Tinted Wraparound Window Band
            const windowBand = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.glassMat);
            windowBand.scale.set(spec.width + 0.02, 0.56, spec.length * 0.88);
            windowBand.position.set(0, 1.56, -0.05);
            group.add(windowBand);

            // Chrome Bumpers & Grille
            const bumperF = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.chromeMat);
            bumperF.scale.set(spec.width * 1.02, 0.18, 0.18);
            bumperF.position.set(0, 0.42, spec.length * 0.50);
            group.add(bumperF);

            // Illuminated Amber Destination Board
            const routeBoard = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.amberMat);
            routeBoard.scale.set(1.25, 0.20, 0.14);
            routeBoard.position.set(0, 1.98, spec.length * 0.42);
            group.add(routeBoard);

            // Steel Roof Luggage Rack + Parcel
            const rack = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.blackStripeMat);
            rack.scale.set(spec.width * 0.78, 0.12, spec.length * 0.55);
            rack.position.set(0, 2.15, -0.35);
            group.add(rack);

            const luggage = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.cargoMat);
            luggage.scale.set(1.1, 0.34, 1.3);
            luggage.position.set(0.15, 2.34, -0.45);
            group.add(luggage);

            this._addVehicleLights(group, spec, 0.76, hlMeshes, tlMeshes, revMeshes, haloMeshes);
            this._addWheels(group, spec, 0.46, wheels);
        } else {
            const sil = spec.silhouette || 'sedan';
            const chassisBaseY = spec.isRC ? 0.14 : 0.30;

            if (spec.hasCannon) {
                // Detailed Military Tank
                const lowerHull = new THREE.Mesh(this._shared.unitBoxGeo, bodyMat);
                lowerHull.scale.set(spec.width * 0.82, spec.height * 0.46, spec.length * 0.94);
                lowerHull.position.y = 0.74;
                lowerHull.castShadow = true;
                group.add(lowerHull);

                // Side armored track pods
                [-1, 1].forEach(side => {
                    const track = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.blackStripeMat);
                    track.scale.set(0.55, 0.72, spec.length * 0.98);
                    track.position.set(side * (spec.width * 0.42), 0.54, 0);
                    track.castShadow = true;
                    group.add(track);
                });

                turret = new THREE.Group();
                turret.position.set(0, 1.38, -0.2);
                const dome = new THREE.Mesh(this._shared.unitBoxGeo, bodyMat);
                dome.scale.set(spec.width * 0.64, 0.72, spec.length * 0.46);
                dome.castShadow = true;
                const barrel = new THREE.Mesh(this._shared.barrelGeo, this._shared.darkMat);
                barrel.rotation.x = Math.PI / 2;
                barrel.position.set(0, 0.08, 2.55);
                turret.add(dome, barrel);
                group.add(turret);
            } else if (spec.isRC) {
                const rcShell = new THREE.Mesh(this._shared.sportBodyGeo, bodyMat);
                rcShell.scale.set(spec.width, spec.height, spec.length);
                rcShell.position.y = chassisBaseY;
                group.add(rcShell);
                const antenna = new THREE.Mesh(this._shared.antennaGeo, this._shared.rcAntMat);
                antenna.position.set(0, 0.92, -0.4);
                group.add(antenna);
            } else if (sil === 'pickup') {
                const cab = new THREE.Mesh(this._shared.unitBoxGeo, bodyMat);
                cab.scale.set(spec.width, spec.height * 0.44, spec.length);
                cab.position.y = chassisBaseY + spec.height * 0.22;
                cab.castShadow = true;
                const cabin = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.glassMat);
                cabin.scale.set(spec.width * 0.86, spec.height * 0.44, spec.length * 0.38);
                cabin.position.set(0, chassisBaseY + spec.height * 0.62, spec.length * 0.05);
                const roofCap = new THREE.Mesh(this._shared.unitBoxGeo, bodyMat);
                roofCap.scale.set(spec.width * 0.82, 0.10, spec.length * 0.34);
                roofCap.position.set(0, chassisBaseY + spec.height * 0.86, spec.length * 0.04);
                // Cargo bed side walls
                [-1, 1].forEach(side => {
                    const wall = new THREE.Mesh(this._shared.unitBoxGeo, bodyMat);
                    wall.scale.set(0.14, 0.36, spec.length * 0.42);
                    wall.position.set(side * (spec.width * 0.46), chassisBaseY + spec.height * 0.52, -spec.length * 0.28);
                    group.add(wall);
                });
                group.add(cab, cabin, roofCap);
            } else if (sil === 'van' || sil === 'truck') {
                const lower = new THREE.Mesh(this._shared.unitBoxGeo, bodyMat);
                lower.scale.set(spec.width, spec.height * 0.56, spec.length);
                lower.position.y = chassisBaseY + spec.height * 0.28;
                lower.castShadow = true;
                const upper = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.glassMat);
                upper.scale.set(spec.width * 0.92, spec.height * 0.36, sil === 'truck' ? spec.length * 0.34 : spec.length * 0.92);
                upper.position.set(0, chassisBaseY + spec.height * 0.72, sil === 'truck' ? spec.length * 0.28 : 0);
                const roof = new THREE.Mesh(this._shared.unitBoxGeo, bodyMat);
                roof.scale.set(spec.width * 0.94, 0.12, sil === 'truck' ? spec.length * 0.36 : spec.length * 0.94);
                roof.position.set(0, chassisBaseY + spec.height * 0.92, sil === 'truck' ? spec.length * 0.28 : 0);
                group.add(lower, upper, roof);
            } else {
                // Sculpted Extruded Car Silhouette (Sedan / Sport / Hatch)
                const profileGeo = sil === 'sport'
                    ? this._shared.sportBodyGeo
                    : (sil === 'hatch' ? this._shared.hatchBodyGeo : this._shared.sedanBodyGeo);
                const body = new THREE.Mesh(profileGeo, bodyMat);
                body.scale.set(spec.width, spec.height * 0.92, spec.length);
                body.position.y = chassisBaseY;
                body.castShadow = true;
                body.receiveShadow = true;
                group.add(body);

                // Tinted Glass Greenhouse Overlay + Side Mirrors
                const glass = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.glassMat);
                glass.scale.set(spec.width * 0.84, spec.height * 0.32, spec.length * 0.42);
                glass.position.set(0, chassisBaseY + spec.height * 0.62, -spec.length * 0.05);
                group.add(glass);

                [-1, 1].forEach(side => {
                    const mirror = new THREE.Mesh(this._shared.unitBoxGeo, bodyMat);
                    mirror.scale.set(0.18, 0.11, 0.14);
                    mirror.position.set(side * (spec.width * 0.52), chassisBaseY + spec.height * 0.50, spec.length * 0.14);
                    group.add(mirror);
                });
            }

            if (!spec.hasCannon && !spec.isRC) {
                // Front Dark Grille & Lower Skirt + Twin Rear Chrome Exhausts
                const grille = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.darkMat);
                grille.scale.set(spec.width * 0.46, 0.20, 0.08);
                grille.position.set(0, chassisBaseY + 0.24, spec.length * 0.50);
                group.add(grille);

                [-0.36, 0.36].forEach(ex => {
                    const pipe = new THREE.Mesh(this._shared.exhaustGeo, this._shared.chromeMat);
                    pipe.position.set(ex, chassisBaseY + 0.06, -spec.length * 0.50);
                    group.add(pipe);
                });
            }

            if (spec.hasRam && !spec.hasCannon) {
                const plow = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.darkMat);
                plow.scale.set(spec.width * 1.06, 0.72, 0.48);
                plow.position.set(0, 0.62, spec.length * 0.53);
                group.add(plow);
            }

            if (spec.hasSpoiler) {
                const wing = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.darkMat);
                wing.scale.set(spec.width * 0.90, 0.10, 0.42);
                wing.position.set(0, chassisBaseY + spec.height * 0.62, -spec.length * 0.45);
                group.add(wing);
                [-0.6, 0.6].forEach(px => {
                    const post = new THREE.Mesh(this._shared.unitBoxGeo, this._shared.darkMat);
                    post.scale.set(0.08, 0.24, 0.18);
                    post.position.set(px, chassisBaseY + spec.height * 0.48, -spec.length * 0.45);
                    group.add(post);
                });
            }

            if (spec.isRocketCar) {
                const thruster = new THREE.Mesh(this._shared.thrusterGeo, this._shared.chromeMat);
                thruster.rotation.x = Math.PI / 2;
                thruster.position.set(0, 0.75, -spec.length * 0.52);
                group.add(thruster);
            }

            if (spec.isPolice) {
                lightbar = new THREE.Group();
                lightbar.position.set(0, chassisBaseY + spec.height * 0.96, 0.02);
                const rL = new THREE.Mesh(this._shared.sirenGeo, this._shared.tlMat);
                rL.position.x = -0.35;
                const bL = new THREE.Mesh(this._shared.sirenGeo, this._shared.blueMat);
                bL.position.x = 0.35;
                lightbar.add(rL, bL);
                group.add(lightbar);
            }

            if (!spec.isRC) {
                this._addVehicleLights(group, spec, chassisBaseY + 0.28, hlMeshes, tlMeshes, revMeshes, haloMeshes);
            }

            if (!spec.hasCannon) {
                this._addWheels(group, spec, spec.isRC ? 0.22 : 0.46, wheels);
            }
        }

        const startY = spec.isBoat ? 0 : this.world.getSurfaceElevation(x, z);
        group.position.set(x, startY, z);
        group.rotation.y = heading;
        this.scene.add(group);

        const veh = {
            type: typeKey,
            spec,
            mesh: group,
            bodyMat,
            wheels,
            hlMeshes,
            tlMeshes,
            revMeshes,
            haloMeshes,
            headlightsOn: true,
            turret,
            mainRotor,
            tailRotor,
            lightbar,
            pos: group.position,
            vel: new THREE.Vector3(),
            speed: 0,
            vy: 0,
            heading,
            hp: spec.hp,
            maxHp: spec.hp,
            nitro: 100,
            driver: null,
            hasNpcDriver: aiRole === 'civilian' || aiRole === 'danfo' || aiRole === 'police',
            aiRole,
            aiNode: null,
            busStopIdx: Math.floor(Math.random() * Math.max(1, this.world.busStops.length)),
            busState: 'driving',
            busDwellTimer: 0,
            raceCp: 0,
            lap: 1,
            racerName: null,
            fireCd: 0,
            destroyed: false,
            burnTimer: 0,
            sirenPhase: Math.random() * 8
        };
        this.vehicles.push(veh);
        return veh;
    }

    _addVehicleLights(group, spec, lightY, hlMeshes, tlMeshes, revMeshes, haloMeshes) {
        [-1, 1].forEach(side => {
            const hl = new THREE.Mesh(this._shared.lightGeo, this._shared.hlMat);
            hl.position.set(side * spec.width * 0.33, lightY, spec.length * 0.5 + 0.02);
            const tl = new THREE.Mesh(this._shared.lightGeo, this._shared.tlMat);
            tl.position.set(side * spec.width * 0.33, lightY, -spec.length * 0.5 - 0.02);
            const rl = new THREE.Mesh(this._shared.revGeo, this._shared.revOffMat);
            rl.position.set(side * spec.width * 0.19, lightY, -spec.length * 0.5 - 0.03);
            const halo = new THREE.Mesh(this._shared.haloGeo, this._shared.tailHaloMat);
            halo.position.set(side * spec.width * 0.33, lightY, -spec.length * 0.5 - 0.07);
            group.add(hl, tl, rl, halo);
            hlMeshes.push(hl);
            tlMeshes.push(tl);
            revMeshes.push(rl);
            haloMeshes.push(halo);
        });
    }

    _addWheels(group, spec, wRadius, wheels) {
        const wGeo = spec.isRC ? this._shared.rcWheelGeo : this._shared.stdWheelGeo;
        const wx = spec.width * 0.48;
        const wz = spec.length * 0.32;
        [[-wx, wRadius, wz], [wx, wRadius, wz], [-wx, wRadius, -wz], [wx, wRadius, -wz]].forEach(([px, py, pz]) => {
            const w = new THREE.Mesh(wGeo, this._shared.wheelMat);
            if (!spec.isRC) {
                const rim = new THREE.Mesh(this._shared.stdRimGeo, this._shared.rimMat);
                w.add(rim);
            }
            w.position.set(px, py, pz);
            group.add(w);
            wheels.push(w);
        });
    }

    syncPlayerVehicleLights(veh, throttle = 0) {
        if (!this._playerSpot || !this._playerBeamMesh) return;
        if (!veh || veh.destroyed || veh.spec.isRC || !veh.headlightsOn) {
            this._playerSpot.intensity = 0;
            this._playerBeamMesh.visible = false;
        } else {
            const fwdX = Math.sin(veh.heading);
            const fwdZ = Math.cos(veh.heading);
            const frontDist = veh.spec.length * 0.52;
            this._playerSpot.position.set(
                veh.pos.x + fwdX * frontDist,
                veh.pos.y + Math.min(1.4, veh.spec.height * 0.65),
                veh.pos.z + fwdZ * frontDist
            );
            this._playerSpotTarget.position.set(
                veh.pos.x + fwdX * 26,
                Math.max(0, veh.pos.y - 0.6),
                veh.pos.z + fwdZ * 26
            );
            this._playerSpot.intensity = veh.spec.isHeli ? 42 : 58;

            this._playerBeamMesh.visible = !veh.spec.isHeli;
            if (this._playerBeamMesh.visible) {
                this._playerBeamMesh.position.set(
                    veh.pos.x + fwdX * (frontDist + 9.4),
                    veh.pos.y + 0.11,
                    veh.pos.z + fwdZ * (frontDist + 9.4)
                );
                this._playerBeamMesh.rotation.y = veh.heading;
            }
        }

        if (!veh) return;
        const isReversing = veh.speed < -0.5 || (throttle < -0.1 && veh.speed <= 0.4);
        const isBraking = throttle < -0.08 || Math.abs(veh.speed) < 0.8;

        for (let i = 0; i < veh.hlMeshes.length; i++) {
            veh.hlMeshes[i].material = veh.headlightsOn ? this._shared.hlMat : this._shared.hlOffMat;
        }
        for (let i = 0; i < veh.tlMeshes.length; i++) {
            veh.tlMeshes[i].material = (veh.headlightsOn || isBraking) ? this._shared.tlMat : this._shared.tlDimMat;
        }
        for (let i = 0; i < veh.revMeshes.length; i++) {
            veh.revMeshes[i].material = isReversing ? this._shared.revMat : this._shared.revOffMat;
        }
        for (let i = 0; i < veh.haloMeshes.length; i++) {
            veh.haloMeshes[i].visible = veh.headlightsOn || isBraking;
        }
    }

    getNearestEnterable(pos, maxDist = 6.4) {
        let best = null;
        let bestDist = maxDist;
        for (let i = 0; i < this.vehicles.length; i++) {
            const v = this.vehicles[i];
            if (v.destroyed || v.driver === 'player' || v.spec.isRC) continue;
            const d = v.pos.distanceTo(pos);
            const effRange = (v.spec.isDanfo || v.type === 'bus') ? maxDist + 0.8 : maxDist;
            if (d < effRange && d < bestDist) {
                bestDist = d;
                best = v;
            }
        }
        return best;
    }

    updatePlayerControl(dt, veh, input, camYaw, onFireWeapon) {
        const spec = veh.spec;
        const throttle = input.getVehicleThrottle();
        const steer = input.getVehicleSteer();
        const isNitro = input.isNitroPressed() && veh.nitro > 2;

        if (isNitro && Math.abs(throttle) > 0.1) {
            veh.nitro = Math.max(0, veh.nitro - 28 * dt);
        } else {
            veh.nitro = Math.min(100, veh.nitro + 10 * dt);
        }

        if (spec.isHeli) {
            const lift = input.isAscendPressed() ? 18 : (input.isDescendPressed() ? -16 : 0);
            veh.vy = THREE.MathUtils.lerp(veh.vy, lift, dt * 4);
            veh.pos.y = Math.max(0, Math.min(72, veh.pos.y + veh.vy * dt));

            veh.heading += steer * spec.turn * dt;
            this._vFwd.set(Math.sin(veh.heading), 0, Math.cos(veh.heading));
            const maxSpd = isNitro ? spec.maxSpeed * 1.25 : spec.maxSpeed;
            veh.speed = THREE.MathUtils.lerp(veh.speed, throttle * maxSpd, dt * 2.5);
            veh.vel.copy(this._vFwd).multiplyScalar(veh.speed);

            veh.mesh.rotation.x = THREE.MathUtils.lerp(veh.mesh.rotation.x, (veh.speed / maxSpd) * 0.25, dt * 6);
            veh.mesh.rotation.z = THREE.MathUtils.lerp(veh.mesh.rotation.z, -steer * 0.28, dt * 6);

            onFireWeapon?.(veh, camYaw, true);
            return { speedRatio: veh.speed / maxSpd, isNitro: isNitro && Math.abs(throttle) > 0.1, isDrift: false };
        }

        const isDrift = input.isHandbrakePressed();
        const maxSpd = nitroSpeed(spec.maxSpeed, isNitro);
        const accel = isNitro ? spec.accel * 1.45 : spec.accel;

        this._vFwd.set(Math.sin(veh.heading), 0, Math.cos(veh.heading));
        this._vRight.set(Math.cos(veh.heading), 0, -Math.sin(veh.heading));

        if (throttle !== 0) {
            veh.vel.addScaledVector(this._vFwd, throttle * accel * dt);
        }

        let fwdSpd = veh.vel.dot(this._vFwd);
        let latSpd = veh.vel.dot(this._vRight);
        fwdSpd = Math.max(-maxSpd * 0.45, Math.min(maxSpd, fwdSpd));

        const grip = isDrift ? spec.driftGrip : spec.grip;
        latSpd *= Math.pow(1 - grip, dt * 12);
        if (throttle === 0) fwdSpd *= Math.pow(0.24, dt);

        const spdFactor = Math.min(1, Math.abs(fwdSpd) / 9);
        const rev = fwdSpd >= -0.2 ? 1 : -1;
        veh.heading += steer * spec.turn * (isDrift ? 1.3 : 1.0) * spdFactor * rev * dt;

        this._vFwd.set(Math.sin(veh.heading), 0, Math.cos(veh.heading));
        this._vRight.set(Math.cos(veh.heading), 0, -Math.sin(veh.heading));
        veh.vel.copy(this._vFwd).multiplyScalar(fwdSpd).addScaledVector(this._vRight, latSpd);
        veh.speed = fwdSpd;

        // Subtle suspension body roll when cornering at speed
        if (!spec.isBoat && !spec.hasCannon) {
            const rollTarget = -steer * Math.min(1, Math.abs(fwdSpd) / 35) * 0.055;
            veh.mesh.rotation.z = THREE.MathUtils.lerp(veh.mesh.rotation.z, rollTarget, dt * 8);
        }

        if (isDrift && Math.abs(fwdSpd) > 15 && Math.abs(steer) > 0.1) {
            this.audio.playScreech();
        }

        if (veh.turret) {
            veh.turret.rotation.y = camYaw - veh.heading + Math.PI;
        }

        if (!spec.isRC) {
            onFireWeapon?.(veh, camYaw, false);
        }
        return { speedRatio: fwdSpd / maxSpd, isNitro: (isNitro || spec.isRocketCar) && throttle > 0.1, isDrift };
    }

    updateAll(dt, playerTargetPos, raceCheckpoints, combat, onPlayerDrowned, raceFrozen = false, playerHasVehicle = true) {
        for (let i = 0; i < this.vehicles.length; i++) {
            const v = this.vehicles[i];
            v._ramHitCd = Math.max(0, (v._ramHitCd || 0) - dt);
            if (v.destroyed) {
                if (Math.random() < 0.18) {
                    combat.spawnSmoke(v.pos.x, v.pos.y + 1.2, v.pos.z, 0x334155);
                }
                continue;
            }

            if (v.hp < v.maxHp * 0.3) {
                v.burnTimer += dt;
                if (Math.random() < 0.35) {
                    combat.spawnParticle(v.pos.x, v.pos.y + 1.2, v.pos.z, 0, 3.5, 0, 0xf97316, 1.1, 0.45, 0);
                }
                if (v.burnTimer > 4.5) {
                    combat.damageVehicle(v, 9999, 'fire');
                    continue;
                }
            }

            if (v.mainRotor) v.mainRotor.rotation.y += dt * 28;
            if (v.tailRotor) v.tailRotor.rotation.x += dt * 34;

            if (v.driver !== 'player' && v.aiRole !== 'parked' && v.aiRole !== 'roadblock' && v.aiRole !== 'rc_remote') {
                if (v.aiRole === 'racer' && raceFrozen) {
                    v.vel.set(0, 0, 0);
                    v.speed = 0;
                } else {
                    this._updateAI(dt, v, playerTargetPos, raceCheckpoints, combat);
                }
            }

            v.pos.addScaledVector(v.vel, dt);

            if (!v.spec.isBoat && !v.spec.isHeli && v.pos.y <= 0.35 && this.world.isInWater(v.pos.x, v.pos.z)) {
                const wasPlayer = v.driver === 'player';
                combat.damageVehicle(v, 9999, 'water');
                if (wasPlayer) onPlayerDrowned?.();
                continue;
            }
            if (v.spec.isBoat && !this.world.isInWater(v.pos.x, v.pos.z)) {
                v.vel.multiplyScalar(-0.4);
                v.pos.addScaledVector(v.vel, dt * 2);
            }

            if (!v.spec.isHeli && !v.spec.isBoat) {
                const surfY = this.world.getSurfaceElevation(v.pos.x, v.pos.z);
                if (v.pos.y <= surfY && v.vy <= 0) {
                    if (surfY > 0.35 && v.speed > 22 && !this.world.bridges.some(b => v.pos.x >= b.minX && v.pos.x <= b.maxX && v.pos.z >= b.minZ && v.pos.z <= b.maxZ)) {
                        v.vy = Math.min(15, v.speed * 0.28);
                    }
                    v.pos.y = surfY;
                } else {
                    v.vy -= 26 * dt;
                    v.pos.y += v.vy * dt;
                    if (v.pos.y <= surfY) {
                        v.pos.y = surfY;
                        v.vy = 0;
                    }
                }
            }

            if (this.world.resolveCircleCollision(v.pos, v.spec.width * 0.62)) {
                const imp = v.vel.length();
                if (imp > 14 && v.driver === 'player') {
                    this.audio.playCrash(imp / 50);
                    combat.damageVehicle(v, imp * 0.15, 'world');
                }
                v.vel.multiplyScalar(-0.35);
                v.speed *= -0.35;
                if (v.aiRole === 'danfo' || v.aiRole === 'civilian' || v.aiRole === 'convoy_target') {
                    v.heading += Math.PI * 0.45;
                }
            }

            for (let p = 0; p < this.world.props.length; p++) {
                const pr = this.world.props[p];
                if (pr.intact && pr.pos.distanceTo(v.pos) < v.spec.width * 0.85 && v.pos.y < 3) {
                    combat.breakProp(pr, this._tmpRelVel.copy(v.vel).multiplyScalar(0.8), v.driver === 'player' ? 'player' : 'ai');
                }
            }

            for (let j = i + 1; j < this.vehicles.length; j++) {
                const v2 = this.vehicles[j];
                if (v2.destroyed || Math.abs(v.pos.y - v2.pos.y) > 2.5) continue;
                const minD = (v.spec.width + v2.spec.width) * 0.62;
                this._vDiff.copy(v.pos).sub(v2.pos);
                this._vDiff.y = 0;
                const dist = this._vDiff.length();

                if (dist < minD && dist > 0.001) {
                    const n = this._vDiff.normalize();
                    const ov = minD - dist;
                    v.pos.addScaledVector(n, ov * 0.5);
                    v2.pos.addScaledVector(n, -ov * 0.5);

                    const rel = this._tmpRelVel.copy(v.vel).sub(v2.vel).length();
                    if (rel > 12) {
                        if (v.driver === 'player' || v2.driver === 'player') {
                            this.audio.playCrash(rel / 45);
                        }
                        v.vel.addScaledVector(n, rel * 0.45);
                        v2.vel.addScaledVector(n, -rel * 0.45);
                        const ramMult1 = (v2.spec.hasRam || v2.aiRole === 'swag_hunter_red') ? 2.2 : 1;
                        const ramMult2 = (v.spec.hasRam || v.aiRole === 'swag_hunter_red') ? 2.2 : 1;
                        combat.damageVehicle(v, rel * 0.35 * ramMult1, v2.driver === 'player' ? 'player' : 'ai');
                        combat.damageVehicle(v2, rel * 0.35 * ramMult2, v.driver === 'player' ? 'player' : 'ai');
                    }
                }
            }

            const spd = v.vel.length();
            if (spd > 9 && v.pos.y < 2.2) {
                combat.handleVehiclePedHits(v, spd, playerTargetPos, playerHasVehicle);
            }

            for (let w = 0; w < v.wheels.length; w++) {
                v.wheels[w].rotation.x += v.speed * dt * 1.8;
            }
            if (v.lightbar) {
                v.sirenPhase += dt * 13;
                v.lightbar.children[0].visible = Math.sin(v.sirenPhase) > 0;
                v.lightbar.children[1].visible = Math.sin(v.sirenPhase) <= 0;
            }

            v.mesh.position.copy(v.pos);
            v.mesh.rotation.y = v.heading;
        }
    }

    _updateAI(dt, v, playerTargetPos, raceCheckpoints, combat) {
        let target = null;
        let desiredSpd = v.spec.maxSpeed * 0.55;

        if (v.aiRole === 'swag_hunter_red' || v.aiRole === 'swag_hunter_blue') {
            target = v.chaseTargetPos || null;
            if (!target) {
                if (!v.aiNode || v.pos.distanceTo(v.aiNode) < 9) {
                    v.aiNode = this.world.roadNodes[Math.floor(Math.random() * this.world.roadNodes.length)];
                }
                target = v.aiNode;
                desiredSpd = 22;
            } else {
                const distToTgt = v.pos.distanceTo(target);
                desiredSpd = distToTgt > 26 ? v.spec.maxSpeed * 1.06 : v.spec.maxSpeed * 0.94;
                v.fireCd -= dt;
                if (distToTgt < 48 && v.fireCd <= 0) {
                    const clearLOS = this.world.hasLineOfSight(
                        v.pos.x, v.pos.y + 1.35, v.pos.z,
                        target.x, target.y + 1.2, target.z
                    );
                    if (clearLOS) {
                        v.fireCd = 0.62;
                        this._tmpRelVel.set(target.x - v.pos.x, (target.y + 1.15) - (v.pos.y + 1.35), target.z - v.pos.z).normalize();
                        this._tmpMuz.set(v.pos.x, v.pos.y + 1.35, v.pos.z).addScaledVector(this._tmpRelVel, v.spec.width * 0.65);
                        if (v.aiRole === 'swag_hunter_red') {
                            combat.fireWeapon(this._tmpMuz, this._tmpRelVel, combat.getWeaponSpec(1), 'enemy', v.racerName || 'Syndicate Raider', 0, 'red_gang');
                        } else {
                            combat.fireWeapon(this._tmpMuz, this._tmpRelVel, combat.getWeaponSpec(1), 'ai_ally', v.racerName || 'Blue Enforcer', 0, 'blue_gang');
                        }
                    } else {
                        v.fireCd = 0.25;
                    }
                }
            }
        } else if (v.aiRole === 'police' || v.aiRole === 'enemy_tank') {
            target = playerTargetPos;
            desiredSpd = v.aiRole === 'enemy_tank' ? v.spec.maxSpeed * 0.65 : v.spec.maxSpeed * 0.9;
            if (v.spec.hasCannon && v.pos.distanceTo(target) < 62) {
                v.fireCd -= dt;
                if (v.fireCd <= 0) {
                    v.fireCd = v.aiRole === 'enemy_tank' ? 2.6 : 2.2;
                    this._tmpRelVel.copy(target).sub(v.pos).normalize();
                    this._tmpMuz.copy(v.pos).setY(v.pos.y + 1.9).addScaledVector(this._tmpRelVel, 4.2);
                    if (v.turret) {
                        v.turret.rotation.y = Math.atan2(this._tmpRelVel.x, this._tmpRelVel.z) - v.heading;
                    }
                    combat.fireWeapon(this._tmpMuz, this._tmpRelVel, combat.getWeaponSpec(7), 'enemy');
                }
            }
        } else if (v.aiRole === 'racer' && raceCheckpoints && raceCheckpoints.length > 0) {
            const cp = raceCheckpoints[v.raceCp % raceCheckpoints.length];
            target = cp.pos || cp;
            desiredSpd = v.spec.maxSpeed * 0.92;
            if (v.pos.distanceTo(target) < 12) {
                v.raceCp++;
                if (v.raceCp >= raceCheckpoints.length) {
                    v.raceCp = 0;
                    v.lap = (v.lap || 1) + 1;
                }
            }
        } else if (v.aiRole === 'danfo' && this.world.busStops.length > 0) {
            const stop = this.world.busStops[v.busStopIdx % this.world.busStops.length];
            if (v.busState === 'dwelling') {
                v.busDwellTimer -= dt;
                v.speed = THREE.MathUtils.lerp(v.speed, 0, dt * 6);
                v.vel.multiplyScalar(Math.max(0, 1 - dt * 6));
                if (v.busDwellTimer <= 0) {
                    v.busState = 'driving';
                    v.busStopIdx = (v.busStopIdx + 1) % this.world.busStops.length;
                }
                return;
            }

            target = stop.stopPos;
            const dStop = v.pos.distanceTo(target);
            if (dStop < 4.5) {
                v.busState = 'dwelling';
                v.busDwellTimer = 2.6 + Math.random() * 1.4;
                v.speed = 0;
                v.vel.set(0, 0, 0);
                if (combat.peds.length < 34 && Math.random() < 0.45) {
                    combat.spawnPed(stop.pos.x + (Math.random() - 0.5) * 3, stop.pos.z, 'civilian');
                }
                return;
            }
            desiredSpd = dStop < 16 ? Math.max(8, dStop * 1.3) : 23;
        } else {
            if (!v.aiNode || v.pos.distanceTo(v.aiNode) < 9) {
                v.aiNode = this.world.roadNodes[Math.floor(Math.random() * this.world.roadNodes.length)];
            }
            target = v.aiNode;
            desiredSpd = v.aiRole === 'convoy_target' ? 24 : 20;
        }

        if (!target) return;

        if (v.aiRole === 'danfo' || v.aiRole === 'civilian' || v.aiRole === 'convoy_target') {
            this._vFwd.set(Math.sin(v.heading), 0, Math.cos(v.heading));
            for (let k = 0; k < this.vehicles.length; k++) {
                const other = this.vehicles[k];
                if (other === v || other.destroyed) continue;
                const d = v.pos.distanceTo(other.pos);
                if (d < 9.5) {
                    const toOther = this._vToTarget.copy(other.pos).sub(v.pos).normalize();
                    if (toOther.dot(this._vFwd) > 0.72) {
                        desiredSpd = Math.min(desiredSpd, 4);
                        break;
                    }
                }
            }
        }

        const steerTarget = (this.world.getNavTarget && !v.spec.isHeli && !v.spec.isBoat)
            ? this.world.getNavTarget(v.pos, target)
            : target;
        this._vToTarget.copy(steerTarget).sub(v.pos);
        this._vToTarget.y = 0;
        const dHead = Math.atan2(this._vToTarget.x, this._vToTarget.z);
        let diff = dHead - v.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        const isSwagHunter = v.aiRole === 'swag_hunter_red' || v.aiRole === 'swag_hunter_blue';
        v.heading += Math.max(-1, Math.min(1, diff * (isSwagHunter ? 3.2 : 2.5))) * v.spec.turn * dt;
        this._vFwd.set(Math.sin(v.heading), 0, Math.cos(v.heading));
        v.speed = THREE.MathUtils.lerp(v.speed, desiredSpd, dt * (isSwagHunter ? 3.4 : 2.6));
        v.vel.copy(this._vFwd).multiplyScalar(v.speed);
    }
}

function nitroSpeed(baseMax, isNitro) {
    return isNitro ? baseMax * 1.28 : baseMax;
}
