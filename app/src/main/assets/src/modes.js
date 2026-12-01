import * as THREE from 'https://esm.sh/three@0.160.0';
import { CITIES } from './world.js';
import { RIVAL_NAMES } from './combat.js';

export const EVENT_DURATION_SEC = 900;
export const BASE_CAPTURE_RADIUS = 11;
export const SWAG_RETURN_DURATION = 90;

export const CORE_MODES = [
    { id: 'brawl',    icon: '💀', name: 'Brawl',            desc: 'Free-for-all deathmatch. Score 30 rival kills within 15:00.' },
    { id: 'gang',     icon: '⚔️', name: 'Gang Warfare',     desc: 'Blue Squad vs Red Syndicate. Reach 20 Blue kills within 15:00.' },
    { id: 'swag',     icon: '💼', name: 'Capture the Swag', desc: 'Steal the Golden Briefcase & return it to Blue Base within 15:00.' },
    { id: 'kingpin',  icon: '👑', name: 'Kingpin',          desc: 'Hold the glowing hill zone to reach 500 points within 15:00.' },
    { id: 'conquest', icon: '🚩', name: 'Conquest',         desc: 'Capture & hold Sectors A, B, and C to hit 500 pts within 15:00.' },
    { id: 'race',     icon: '🏁', name: 'Race',             desc: 'Complete 3 laps around the street circuit within 15:00.' },
    { id: 'sprint',   icon: '⚡', name: 'Sprint',           desc: 'High-speed point-to-point dash to the finish within 15:00.' },
    { id: 'knockout', icon: '💥', name: 'Knockout',         desc: 'Eliminate all rival racers every 15s within 15:00!' },
    { id: 'rampage',  icon: '☎️', name: 'Rampage',          desc: 'Answer payphones & hit $1,500,000 in chaos within 15:00!' }
];

export const STORY_CHAPTERS = [
    {
        ch: 1,
        mode: 'rampage',
        title: 'Ready Or Not',
        city: 'freedom',
        target: 1200000,
        goldTime: 135,
        desc: 'Answer ringing payphones in Freedom City & hit $1,200,000 in chaos contracts!',
        whatToDo: 'Follow glowing Blue Payphones, complete hit contracts, and reach $1,200,000 within 15:00.'
    },
    {
        ch: 2,
        mode: 'sprint',
        title: 'Bridge Run',
        city: 'lagos',
        target: 1,
        goldTime: 85,
        desc: 'Burn rubber across Marina Rd & Third Mainland Bridge to beat rival racers to Victoria Island!',
        whatToDo: 'Race through every Cyan gate across Third Mainland Bridge and finish in 1st place within 15:00.'
    },
    {
        ch: 3,
        mode: 'swag',
        title: 'Vault Heist',
        city: 'housepark',
        target: 3,
        goldTime: 180,
        desc: 'Start at Blue Base in House Park, steal 3 Golden Briefcases 1 at a time from Red Base & deliver each home!',
        whatToDo: 'Follow your GPS to Red Base, grab 1 Golden Briefcase at a time, and return to Blue Base 3 times within 15:00.'
    },
    {
        ch: 4,
        mode: 'story_rc',
        title: 'Remote Syndicate',
        city: 'destra',
        target: 4,
        goldTime: 150,
        desc: 'Ambush and destroy all 4 armored Syndicate Convoy Vans in Destra City using RC Bomb Cars or C4!',
        whatToDo: 'Track all 4 Red Convoy Vans on radar and blow them up using C4 [9], Rockets [8], or RC Bomb [R].'
    },
    {
        ch: 5,
        mode: 'story_escape',
        title: 'Corona Breakout',
        city: 'corona',
        target: 1,
        goldTime: 115,
        desc: 'Escape Corona Prison under 4-Star SWAT heat! Reach the South Harbor Dock, grab a boat & hit the Extraction Buoy!',
        whatToDo: 'Break south past SWAT to the Harbor Dock, board the Speedboat, and sail into the Cyan Buoy.'
    },
    {
        ch: 6,
        mode: 'story_boss',
        title: 'Iron Avalanche',
        city: 'bigfreeze',
        target: 4,
        goldTime: 160,
        desc: 'Syndicate Heavy Tanks have locked down The Big Freeze. Hijack your allied Tank or fire Rockets to smash 4 Enemy Tanks!',
        whatToDo: 'Hop into your parked Tank or fire Rockets [8] to destroy all 4 Enemy Tanks before 15:00.'
    }
];

export const CAMPAIGN_EPISODES = [
    {
        name: 'Episode I: Crook', badge: 'ROOKIE', color: '#34d399',
        events: [
            {
                mode: 'sprint', city: 'freedom', title: 'Getaway Dash',
                story: 'Your first crew heist went sideways in Freedom City. Outrun rival wheelmen through downtown intersections to prove you can drive under pressure.',
                whatToDo: 'Wait for 3-2-1-GO, hit every glowing Cyan street gate, and reach the finish within 15:00.',
                tips: ['Follow the gold objective dot on your circular radar.', 'Tap Brake slightly before sharp 90-degree corners.', 'Cross the final finish gate within 15:00 to unlock the next job.']
            },
            {
                mode: 'brawl', city: 'housepark', title: 'Backalley Brawl',
                story: 'Local street crews in House Park put a bounty on your name. Every fighter on the block is hunting each other for turf points.',
                whatToDo: 'Take cover behind walls or cars [C], track named rivals on the radar or full map, and score 30 rival kills first.',
                tips: ['Opponents fight each other autonomously—every killer earns +1 point and victims respawn across the city.', 'Use [C] or hug buildings and parked cars for 40% cover protection.', 'Open the City Map [M] or watch your radar to hunt down distant named rivals.']
            },
            {
                mode: 'swag', city: 'allegro', title: 'River Heist',
                story: 'The Syndicate locked dirty river-cargo cash inside a Golden Briefcase at Red Base across Allegro River. Cross the bridge, steal 3 briefcases 1 at a time, and bring each back to Blue Base.',
                whatToDo: 'Start at Blue Base, follow your GPS route across the river bridge to Red Base, steal their Golden Briefcase, and deliver 3 bags (1 at a time) back to Blue Base.',
                tips: ['Follow the gold GPS route & 3D briefcase marker across Allegro River bridges to Red Base.', 'Once you grab their briefcase, Red interceptors will chase, ram, and shoot you on foot and in cars.', 'Only you can capture and deliver briefcases—deliver 3 bags 1 at a time within 15:00 to win!']
            }
        ]
    },
    {
        name: 'Episode II: Hit Man', badge: 'ENFORCER', color: '#fb923c',
        events: [
            {
                mode: 'rampage', city: 'destra', title: 'Payphone Contracts',
                story: 'You graduated to hired muscle in Destra City. Mysterious callers are paying six-figure bounties at blue street payphones.',
                whatToDo: 'Answer ringing Blue Payphones, complete hit & wreck contracts, and hit $1,500,000 within 15:00.',
                tips: ['Drive or sprint into glowing Blue Payphone booths to accept contracts.', 'Heavy weapons and stolen cars wreck Syndicate targets fast.', 'Reach $1,500,000 total chaos cash to clear the contract.']
            },
            {
                mode: 'knockout', city: 'housepark', title: 'Sudden Death Circuit',
                story: 'An underground House Park racing syndicate wires C4 beneath every chassis—every 15 seconds, the slowest car blows sky high.',
                whatToDo: 'Stay ahead of last place every 15 seconds through the street gates until all 5 AI racers are eliminated.',
                tips: ['Watch the Knockout countdown and your rank in the top-right scoreboard.', 'Passing checkpoints cleanly keeps you out of last-place danger.', 'Outlast every AI racer within 15:00 to take the win.']
            },
            {
                mode: 'gang', city: 'urbanshore', title: 'Canal Ambush',
                story: 'Red Syndicate gunmen crossed the Urban Shore canals to wipe out your Blue Squad. Push back together street by street.',
                whatToDo: 'Fight alongside your Blue Squad allies and eliminate 20 Red Gang fighters within 15:00.',
                tips: ['Blue Squad members push beside you and draw enemy fire.', 'Avoid crossing deep canal water on foot—stick to roads and bridges.', 'Hit 20 Blue Squad kills to break the Red ambush.']
            }
        ]
    },
    {
        name: 'Episode III: Goodfella', badge: 'MADE MAN', color: '#22d3ee',
        events: [
            {
                mode: 'conquest', city: 'metropolis', title: 'Neon Turf Control',
                story: 'Three downtown blocks in Metropolis—Sectors A, B, and C—decide who taxes the neon district.',
                whatToDo: 'Capture and hold Sectors A, B, and C with your Blue Squad until Blue reaches 500 points.',
                tips: ['Stand inside a Sector cylinder until it flips Blue.', 'Holding 2 or 3 sectors multiplies your score climb rapidly.', 'Watch radar notifications when Red tries to flip a sector back.']
            },
            {
                mode: 'race', city: 'losfrancos', title: 'Frozen Lake GP',
                story: 'Los Francos elites closed the winter boulevards for a 3-lap championship. Beat their supercars across slick asphalt.',
                whatToDo: 'Complete 3 full laps through the glowing Cyan circuit gates within 15:00.',
                tips: ['Follow the active Cyan checkpoint gate on the avenues.', 'Tap Boost on long straights and release throttle into corners.', 'Finish all 3 laps to earn Made Man standing.']
            },
            {
                mode: 'kingpin', city: 'corona', title: 'Prison Yard King',
                story: 'A riot broke out at Corona’s central compound. Hold the yard’s high ground against converging Syndicate killers.',
                whatToDo: 'Claim the glowing Hill Zone in the center yard and defend it until you hit 500 points.',
                tips: ['Standing alone in the zone turns it Cyan for 2x point speed.', 'When rivals step in, the ring turns Amber (Contested)—clear them out fast.', 'Use cover around the perimeter between waves.']
            }
        ]
    },
    {
        name: 'Episode IV: Yakuza', badge: 'SYNDICATE', color: '#c084fc',
        events: [
            {
                mode: 'swag', city: 'metropolis', title: 'Cyber Briefcase',
                story: 'Encrypted Yakuza ledger codes are locked inside Metropolis’s Red Tower vault. Snatch the briefcase under heavy crossfire.',
                whatToDo: 'Steal 3 Golden Briefcases from Red Base and bring them back to Blue Base within 15:00.',
                tips: ['Hijack a fast street car to cut travel time between Red and Blue bases.', 'If Red grabs your bag, chase the yellow thief marker immediately to recover it.', 'Blue Squad allies defend Blue Base and cover your escape.']
            },
            {
                mode: 'knockout', city: 'islanublar', title: 'Island Elimination',
                story: 'Isla Nublar’s coastal ring road hosts the Yakuza survival derby. One mistake drops you to last place when the 15s fuse burns.',
                whatToDo: 'Pass gates fast and eliminate all 5 rival racers via the 15-second Knockout timer.',
                tips: ['Keep clear of the ocean water along the island perimeter.', 'Use nitro on straightaways right before the 15s buzzer.', 'Eliminate the final rival racer within 15:00 to advance.']
            },
            {
                mode: 'gang', city: 'dtown', title: 'Winter Showdown',
                story: 'Snowfall settles over D-Town as Red Enforcers surround your Blue Crew. Hold the crossroads and win the turf war.',
                whatToDo: 'Team up with Blue Squad and score 20 kills against Red Syndicate fighters.',
                tips: ['Pick up Shotgun, Minigun, and Armor spawns along the main avenues.', 'Stick close to Blue allies and use vehicles for mobile cover.', 'Reach 20 Blue kills before the 15:00 timer hits zero.']
            }
        ]
    },
    {
        name: 'Episode V: Vigilante', badge: 'OVERLORD', color: '#fb7185',
        events: [
            {
                mode: 'kingpin', city: 'desert', title: 'Outpost Defense',
                story: 'At the Desert Fort compound, Syndicate mercenaries are storming the command ring from every dune road.',
                whatToDo: 'Hold the glowing Desert Command Zone and outscore rivals to 500 points within 15:00.',
                tips: ['Stay inside the ring for 2x Solo points whenever rivals are cleared.', 'Grab Rocket and Laser pickups nearby to stop rushing squads.', 'Hit 500 points to break the Syndicate siege.']
            },
            {
                mode: 'race', city: 'lagos', title: 'Lagos Bridge Fury',
                story: 'Eko’s highest-stakes street circuit loops past Third Mainland Bridge and Danfo traffic. Leave the Syndicate pros in your dust.',
                whatToDo: 'Blast through 3 full laps on the Lagos Island circuit within 15:00.',
                tips: ['Watch out for autonomous yellow Danfo buses along the avenue.', 'Use clean inside lines at every glowing Cyan checkpoint.', 'Complete all 3 laps to unlock the final showdown.']
            },
            {
                mode: 'brawl', city: 'bigfreeze', title: 'Total Annihilation',
                story: 'The final city-wide free-for-all erupts in The Big Freeze. Sixteen top syndicate killers are hunting each other and you.',
                whatToDo: 'Use cover [C], track named rivals on the radar & map, and be first to 30 rival kills within 15:00.',
                tips: ['Every killed fighter drops +1 point to their killer and respawns elsewhere in the city.', 'Watch overhead nameplates and the full City Atlas [M] to find active firefights.', 'Hit 30 rival kills before 15:00 expires to rule the Syndicate!']
            }
        ]
    }
];

export const MODE_TUTORIALS = {
    brawl: {
        badge: 'FREE-FOR-ALL', icon: '💀', title: 'BRAWL DEATHMATCH',
        summary: 'Every named fighter in the city is out for blood—fighting each other and hunting you at the same time.',
        whatToDo: 'Take cover [C] behind walls or cars, track rivals on your radar & City Map [M], and score 30 rival kills within 15:00.',
        tips: [
            'Each rival has a unique name & location shown on your radar and full City Map [M].',
            'Every killer earns +1 point, and anyone killed respawns in another part of the city.',
            'Duck into cover with [C] or near walls/cars to block incoming gunfire and cut damage.'
        ]
    },
    gang: {
        badge: 'TEAM BATTLE', icon: '⚔️', title: 'GANG WARFARE',
        summary: 'Fight alongside your Blue Squad against the Red Syndicate across the avenues.',
        whatToDo: 'Team up with Blue allies and reach 20 Blue kills before the 15:00 countdown ends.',
        tips: [
            'Red Gang fighters appear as red dots around your circular radar and on the full map.',
            'Blue Squad reinforcements arrive automatically when squads take losses.',
            'Push with your squad and hit 20 Blue kills within 15:00 for EVENT COMPLETE.'
        ]
    },
    swag: {
        badge: 'CAPTURE THE SWAG', icon: '💼', title: 'CAPTURE THE SWAG',
        summary: 'Start at your Blue Base, cross the city to Enemy Red Base to steal their Golden Briefcase, and bring it back home.',
        whatToDo: 'Follow the GPS route on your map to Red Base, grab their Golden Briefcase, and deliver all target bags to Blue Base within 15:00.',
        tips: [
            'Follow the glowing street GPS route on your radar and City Map [M] to reach Red Base and return to Blue Base.',
            'Only YOU can capture and deliver Red’s Golden Briefcase—your Blue Squad will defend base and cover your escape.',
            'Once you pick up their swag, Red hunters will chase you in cars and on foot—ram, outrun, or fight your way back!'
        ]
    },
    kingpin: {
        badge: 'KING OF THE HILL', icon: '👑', title: 'KINGPIN',
        summary: 'One central Hill Zone decides the boss of the district as rivals rush from every block.',
        whatToDo: 'Hold the glowing Hill Zone until you reach 500 points within 15:00.',
        tips: [
            'Standing alone in the zone turns it Cyan for 2x bonus points per second.',
            'If rivals enter the ring, the zone turns Amber (Contested) until you clear them out.',
            'Reach 500 hill points before 15:00 runs out to clear the event.'
        ]
    },
    conquest: {
        badge: 'SECTOR CONTROL', icon: '🚩', title: 'CONQUEST',
        summary: 'Three strategic districts—Sectors A, B, and C—are locked in a tug-of-war.',
        whatToDo: 'Capture and defend Sectors A, B, and C with Blue Squad until Blue hits 500 points.',
        tips: [
            'Blue Squad allies push toward sectors alongside you to capture and defend them.',
            'Red Gang forces actively counter-capture neutral or Blue sectors.',
            'Hold 2 or all 3 sectors simultaneously to hit 500 points before 15:00 expires.'
        ]
    },
    race: {
        badge: '3-LAP STREET GP', icon: '🏁', title: 'STREET CIRCUIT RACE',
        summary: 'Five street racers line up alongside you for a 3-lap boulevard showdown.',
        whatToDo: 'Clear all 3 laps through the glowing Cyan street gates within 15:00.',
        tips: [
            'Wait for the 3-2-1-GO lights, then follow the glowing Cyan checkpoint gate.',
            'Hold Shift / Boost on straights and tap Brake lightly before 90-degree avenue turns.',
            'Finish all 3 laps before the 15:00 timer expires to complete the event.'
        ]
    },
    sprint: {
        badge: 'POINT-TO-POINT', icon: '⚡', title: 'SPRINT DASH',
        summary: 'A flat-out cross-city street dash from one district to the other against rival drivers.',
        whatToDo: 'Follow the glowing Cyan gates across town and cross the final finish gate within 15:00.',
        tips: [
            'Watch the yellow radar dot and glowing Cyan gate ahead along the avenues.',
            'Ram rival racers off the road or out-corner them across intersections.',
            'Cross the final finish gate before the 15:00 clock hits zero.'
        ]
    },
    knockout: {
        badge: 'ELIMINATION RACE', icon: '💥', title: 'KNOCKOUT CIRCUIT',
        summary: 'Every 15 seconds, whichever rival racer sits in last place detonates on the tarmac.',
        whatToDo: 'Stay ahead of last place through the Cyan checkpoints until every AI rival is eliminated.',
        tips: [
            'Keep pushing through Cyan checkpoints—ranking depends on laps, gates passed, and distance.',
            'Watch the Knockout countdown in the top-right scoreboard.',
            'Eliminate all rival racers before the 15:00 timer expires to claim EVENT COMPLETE!'
        ]
    },
    rampage: {
        badge: 'PAYPHONE CHAOS', icon: '☎️', title: 'RAMPAGE SANDBOX',
        summary: 'Ring-triggered underworld hit contracts pay huge cash across the city streets.',
        whatToDo: 'Answer ringing Blue Payphone booths and complete chaos contracts to hit $1,500,000 within 15:00.',
        tips: [
            'Walk or drive up to any glowing Blue Payphone booth to start a contract.',
            'Contracts rotate between wrecking vehicles and eliminating rivals for massive payouts.',
            'Use Pause [||] anytime to open the 18-Vehicle Garage or deploy an RC Bomb Car.'
        ]
    },
    story_1: {
        badge: 'STORY CH 1', icon: '☎️', title: 'READY OR NOT',
        summary: 'Freedom City owes you respect. Answer ringing Payphones and complete hit contracts until you reach $1,200,000.',
        whatToDo: 'Answer ringing Blue Payphones and reach $1,200,000 in contract payouts within 15:00.',
        tips: [
            'Follow the glowing Blue Payphone booths—new contracts ring automatically after each payout.',
            'Hijack fast cars or pick up Heavy Weapons to wreck vehicles faster.',
            'Beat the 135s Gold Medal target time for maximum rank!'
        ]
    },
    story_2: {
        badge: 'STORY CH 2', icon: '🌉', title: 'BRIDGE RUN',
        summary: 'Syndicate racers challenged you in Lagos (Eko). Tear across Marina Rd and Third Mainland Bridge to win the Sprint!',
        whatToDo: 'Hit every Cyan gate across Third Mainland Bridge and cross the Victoria Island finish within 15:00.',
        tips: [
            'Wait for 3-2-1-GO, then launch down Marina Rd toward the bridge.',
            'Hit the Third Mainland Bridge cleanly at center-span—don’t veer into Lagos Lagoon!',
            'Cross the Victoria Island finish gate first to clear Chapter 2.'
        ]
    },
    story_3: {
        badge: 'STORY CH 3', icon: '💼', title: 'VAULT HEIST',
        summary: 'Start at Blue Base in House Park! Cross town to Red Base, steal 1 Golden Briefcase at a time, and bring 3 home to win.',
        whatToDo: 'Steal 3 Golden Briefcases (1 at a time) from Red Base and deliver each back to Blue Base within 15:00.',
        tips: [
            'Follow your live GPS route from Blue Base to Red Base to steal the Golden Briefcase.',
            'Once picked up, a 90-second auto-return timer starts and Red hunters will chase you back to Blue Base.',
            'Deliver 3 Briefcases (1 at a time) to Blue Base before 15:00 runs out to win!'
        ]
    },
    story_4: {
        badge: 'STORY CH 4', icon: '🧨', title: 'REMOTE SYNDICATE',
        summary: 'Four armored Red Syndicate Convoy Vans are patrolling Destra City. Obliterate all 4 vans with RC Bomb Cars or C4!',
        whatToDo: 'Track down and destroy all 4 Red Convoy Vans using RC Bomb Cars [R], C4 [9], or Rockets [8].',
        tips: [
            'Tap PAUSE [||] -> RC BOMB CAR (or press [R]) to deploy and drive a remote bomb under a van.',
            'You also start with extra Remote C4 [Weapon 9] and Rockets [Weapon 8].',
            'Track convoy vans on your radar and destroy all 4 to finish Chapter 4.'
        ]
    },
    story_5: {
        badge: 'STORY CH 5', icon: '🚤', title: 'CORONA BREAKOUT',
        summary: 'Break out from Corona Penitentiary with 4-Star SWAT heat! Fight south to the Harbor Dock, grab the Speedboat & escape.',
        whatToDo: 'Fight south to the Harbor Dock, hijack the Speedboat, and sail into the Cyan Extraction Buoy.',
        tips: [
            'Head straight South down the central avenue toward the wooden Harbor Dock.',
            'Hijack the Speedboat moored at the dock (or steal a chopper) and evade police.',
            'Sail into the glowing Cyan Extraction Buoy offshore to escape!'
        ]
    },
    story_6: {
        badge: 'STORY CH 6', icon: '🛡️', title: 'IRON AVALANCHE',
        summary: 'Red Syndicate Tanks are rolling through The Big Freeze. Jump into your parked Heavy Tank or use Rockets to destroy 4 Enemy Tanks!',
        whatToDo: 'Board your parked Tank [F] or fire Rockets [8] to destroy all 4 Enemy Syndicate Tanks.',
        tips: [
            'An allied Heavy Tank is parked right next to you—tap ENTER to commandeer its cannon!',
            'Aim with the center reticle and fire main shells (or use your extra Rocket Launcher ammo).',
            'Destroy all 4 Syndicate Tanks to conquer the Story Campaign!'
        ]
    }
};

export const ARENA_MODES = ['brawl', 'gang', 'swag', 'kingpin', 'conquest'];

export class GameModeManager {
    constructor(scene, world, vehicleMgr, combat, audio, callbacks = {}) {
        this.scene = scene;
        this.world = world;
        this.vehicleMgr = vehicleMgr;
        this.combat = combat;
        this.audio = audio;
        this.callbacks = callbacks;

        this.category = 'custom';
        this.storyIdx = 0;
        this.campEpIdx = 0;
        this.campEvIdx = 0;
        this.mode = 'brawl';
        this.city = 'freedom';

        this.timer = EVENT_DURATION_SEC;
        this.elapsed = 0;
        this.targetCash = 1500000;
        this.brawlTarget = 30;
        this.gangTarget = 20;
        this.kills = 0;
        this.vehiclesWrecked = 0;
        this.redKills = 0;
        this.blueKills = 0;
        this.blueSwags = 0;
        this.redSwags = 0;
        this.swagTarget = 3;
        this.kingpinPts = 0;
        this.rivalKingpinPts = 0;
        this.conquestPts = 0;
        this.redConquestPts = 0;
        this.koTimer = 15;
        this.raceCountdown = 0;
        this._lastCountdownNum = 0;

        this.hasSwag = false;
        this.redHasSwag = false;
        this.swagReturnTimer = 0;
        this.swagPos = new THREE.Vector3();
        this.basePos = new THREE.Vector3();
        this.redBasePos = new THREE.Vector3();
        this.blueSwagPos = new THREE.Vector3();
        this.redSwagPos = new THREE.Vector3();
        this.swagMesh = null;
        this.redSwagMesh = null;
        this.blueSwagMesh = null;
        this.stolenIndicator = null;
        this.redSwagCarrier = null;
        this.blueSwagCarrier = null;
        this.escapePos = new THREE.Vector3();
        this.storyTargetCount = 4;
        this.storyDestroyedCount = 0;

        this.checkpoints = [];
        this.cpIdx = 0;
        this.lap = 1;
        this.playerPosition = 1;
        this.totalRacers = 6;

        this.payphones = [];
        this.activeMission = null;
        this._payphoneReringTimer = 0;
        this.modeObjects = [];
        this.rivalScores = {};
        this._cachedCash = 0;
        this._respawnTimer = 0;
        this._hunterSpawnTimer = 0;
        this._hillStatus = 'NEUTRAL';
    }

    clearModeObjects() {
        for (let i = 0; i < this.modeObjects.length; i++) {
            const obj = this.modeObjects[i];
            this.scene.remove(obj);
            obj.traverse?.(child => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                    else child.material.dispose();
                }
            });
        }
        this.modeObjects.length = 0;
        this.swagMesh = null;
        this.redSwagMesh = null;
        this.blueSwagMesh = null;
        this.blueDeliveredMeshes = [];
        this.stolenIndicator = null;
        this.redSwagCarrier = null;
        this.blueSwagCarrier = null;

        for (let i = 0; i < this.payphones.length; i++) {
            const ph = this.payphones[i].mesh;
            this.scene.remove(ph);
            ph.traverse?.(child => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                    else child.material.dispose();
                }
            });
        }
        this.payphones.length = 0;
    }

    start(mode, city, title, subtitle, category = 'custom', storyIdx = 0, campEpIdx = 0, campEvIdx = 0, swagTarget = null) {
        this.clearModeObjects();
        this.mode = mode;
        this.city = city;
        this.category = category;
        this.storyIdx = storyIdx;
        this.campEpIdx = campEpIdx;
        this.campEvIdx = campEvIdx;

        this.timer = EVENT_DURATION_SEC;
        this.elapsed = 0;
        this.brawlTarget = 30;
        this.gangTarget = 20;
        this.targetCash = (category === 'story')
            ? (STORY_CHAPTERS[storyIdx]?.target || 1200000)
            : 1500000;
        this.kills = 0;
        this.vehiclesWrecked = 0;
        this.redKills = 0;
        this.blueKills = 0;
        this.blueSwags = 0;
        this.redSwags = 0;
        this.swagTarget = swagTarget || 3;
        this.kingpinPts = 0;
        this.rivalKingpinPts = 0;
        this.conquestPts = 0;
        this.redConquestPts = 0;
        this.koTimer = 15;
        this.raceCountdown = 0;
        this._lastCountdownNum = 0;
        this.hasSwag = false;
        this.redHasSwag = false;
        this.swagReturnTimer = 0;
        this.redSwagCarrier = null;
        this.blueSwagCarrier = null;
        this.checkpoints = [];
        this.cpIdx = 0;
        this.lap = 1;
        this.playerPosition = 1;
        this.totalRacers = 6;
        this.activeMission = null;
        this._payphoneReringTimer = 0;
        this.storyDestroyedCount = 0;
        this.storyTargetCount = 4;
        this._respawnTimer = 2.0;
        this._hunterSpawnTimer = 0;
        this._hillStatus = 'NEUTRAL';

        this.rivalScores = {};
        for (let i = 0; i < RIVAL_NAMES.length; i++) {
            this.rivalScores[RIVAL_NAMES[i]] = 0;
        }

        this.callbacks.onUpdateBanner?.(title, subtitle);

        const cityCfg = CITIES[city] || CITIES.freedom;
        const spawnX = cityCfg.water === 'river' ? -36 : 0;
        const spawnZ = 36;

        // Starter Vehicles parked cleanly on avenues (skipped on race & swag modes; swag spawns at Blue Squad Home)
        const isRaceMode = mode === 'race' || mode === 'sprint' || mode === 'knockout';
        if (!isRaceMode && mode !== 'swag') {
            this.vehicleMgr.spawn('danfo', spawnX - 10, spawnZ - 6, Math.PI / 2, 'parked');
            this.vehicleMgr.spawn('vapour', spawnX + 8, spawnZ - 4, 0, 'parked');
            this.vehicleMgr.spawn('rocketcar', spawnX - 8, spawnZ + 8, 0, 'parked');
            if (mode === 'story_boss') {
                this.vehicleMgr.spawn('tank', spawnX + 5, spawnZ + 6, Math.PI, 'parked');
            } else {
                this.vehicleMgr.spawn('tank', spawnX - 24, -36, Math.PI / 2, 'parked');
            }
            this.vehicleMgr.spawn('heli', spawnX + 28, -36, 0, 'parked');
            if (cityCfg.water === 'river') {
                this.vehicleMgr.spawn('boat', 0, 24, 0, 'parked');
            } else if (cityCfg.water === 'island') {
                this.vehicleMgr.spawn('boat', 11, this.world.halfWorld + 22, Math.PI, 'parked');
            }
        }

        // Autonomous Lagos Danfo Buses running Bus Stop Routes
        const stops = this.world.busStops;
        const danfoCount = isRaceMode ? 3 : (city === 'lagos' ? 7 : 4);
        for (let i = 0; i < danfoCount; i++) {
            const stop = stops.length > 0 ? stops[i % stops.length] : null;
            const spawnNode = stop ? stop.stopPos : this.world.roadNodes[i % this.world.roadNodes.length];
            if (!spawnNode) continue;
            const d = this.vehicleMgr.spawn('danfo', spawnNode.x + (i % 2 === 0 ? -5 : 5), spawnNode.z, 0, 'danfo');
            d.busStopIdx = (i + 1) % Math.max(1, stops.length);
        }

        // Waiting Passengers at Bus Stops
        for (let i = 0; i < stops.length; i++) {
            const st = stops[i];
            for (let p = 0; p < 2; p++) {
                this.combat.spawnPed(st.pos.x + (p === 0 ? -2.2 : 2.2), st.pos.z, 'civilian');
            }
        }

        // General Traffic & Civilians
        const civPool = ['taxi', 'fjord', 'pug', 'pickup', 'icecream', 'limo', 'bus', 'truck', 'x550r'];
        const civVehCount = isRaceMode ? 5 : 11;
        for (let i = 0; i < civVehCount; i++) {
            const node = this.world.roadNodes[(i * 3 + 2) % this.world.roadNodes.length];
            if (!node) continue;
            const v = this.vehicleMgr.spawn(civPool[i % civPool.length], node.x, node.z, 0, 'civilian');
            v.aiNode = this.world.roadNodes[Math.floor(Math.random() * this.world.roadNodes.length)];
        }
        for (let i = 0; i < 12; i++) {
            const node = this.world.roadNodes[Math.floor(Math.random() * this.world.roadNodes.length)];
            if (node) {
                this.combat.spawnPed(node.x + (Math.random() - 0.5) * 10, node.z + (Math.random() - 0.5) * 10, 'civilian');
            }
        }

        // Mode-Specific Setup
        if (mode === 'brawl') {
            const dryNodes = this.world.roadNodes.filter(n => !this.world.isInWater(n.x, n.z));
            const roster = RIVAL_NAMES.slice(0, 14);
            for (let i = 0; i < roster.length; i++) {
                const n = dryNodes.length > 0
                    ? dryNodes[(i * 3 + 2) % dryNodes.length]
                    : new THREE.Vector3(((i % 5) - 2) * 32, 0, (Math.floor(i / 5) - 1) * 32);
                let rx = n.x + (Math.random() - 0.5) * 6;
                let rz = n.z + (Math.random() - 0.5) * 6;
                if (Math.hypot(rx - spawnX, rz - spawnZ) < 22) {
                    rx += rx >= spawnX ? 28 : -28;
                    rz -= 28;
                }
                this.combat.spawnPed(rx, rz, 'rival', roster[i]);
            }
        } else if (mode === 'gang') {
            for (let i = 0; i < 7; i++) {
                const ally = this.combat.spawnPed(spawnX + (i - 3) * 3.5, spawnZ + 8, 'blue_gang');
                ally.goalPos = new THREE.Vector3(spawnX, 0, -36);
                const enemy = this.combat.spawnPed(spawnX + (i - 3) * 3.5, -36, 'red_gang');
                enemy.goalPos = new THREE.Vector3(spawnX, 0, spawnZ);
            }
        } else if (mode === 'swag') {
            // Opposite interior downtown crossroads across the city & river (~305m direct / ~360m via avenues & bridges)
            const blueX = -108;
            const blueZ = 108;
            const redX = 108;
            const redZ = -108;
            const blueY = this.world.getSurfaceElevation(blueX, blueZ);
            const redY = this.world.getSurfaceElevation(redX, redZ);

            this.basePos.set(blueX, blueY + 0.2, blueZ);
            this.redBasePos.set(redX, redY + 0.2, redZ);
            this.blueSwagPos.set(blueX, blueY + 1.15, blueZ);
            this.redSwagPos.set(redX, redY + 1.55, redZ);
            this.swagPos.copy(this.redBasePos);

            // Start player inside Blue Base HQ facing North toward getaway vehicles and the route across town
            this.callbacks.onPositionPlayer?.(blueX, blueZ + 3.2, Math.PI);
            this.vehicleMgr.spawn('vapour', blueX - 6.5, blueZ - 9.5, Math.PI, 'parked');
            this.vehicleMgr.spawn('pickup', blueX + 6.5, blueZ - 9.5, Math.PI, 'parked');
            this.vehicleMgr.spawn('rocketcar', blueX - 10.5, blueZ + 1.5, Math.PI, 'parked');
            // Parked cars near Red Base + optional river boat in river cities
            this.vehicleMgr.spawn('x550r', redX - 8, redZ + 10, 0, 'parked');
            this.vehicleMgr.spawn('fjord', redX + 8, redZ + 10, 0, 'parked');
            if (cityCfg.water === 'river') {
                this.vehicleMgr.spawn('boat', 0, 32, 0, 'parked');
            }

            const makeSignPlane = (text, bgHex, fgHex) => {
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
                ctx.font = 'bold 34px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(text, 256, 66);
                const tex = new THREE.CanvasTexture(c);
                tex.colorSpace = THREE.SRGBColorSpace;
                return new THREE.Mesh(
                    new THREE.PlaneGeometry(11.5, 2.9),
                    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
                );
            };

            const makeGoldBriefcase = (scale = 1.45) => {
                const caseGrp = new THREE.Group();
                const body = new THREE.Mesh(
                    new THREE.BoxGeometry(1.55, 1.02, 0.52),
                    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.18, emissive: 0xd97706, emissiveIntensity: 0.72 })
                );
                const trim = new THREE.Mesh(
                    new THREE.BoxGeometry(1.60, 0.18, 0.56),
                    new THREE.MeshBasicMaterial({ color: 0xef4444 })
                );
                const clasp = new THREE.Mesh(
                    new THREE.BoxGeometry(0.28, 0.24, 0.58),
                    new THREE.MeshBasicMaterial({ color: 0xffffff })
                );
                const handle = new THREE.Mesh(
                    new THREE.TorusGeometry(0.26, 0.06, 6, 12, Math.PI),
                    new THREE.MeshStandardMaterial({ color: 0xfef08a, metalness: 0.9 })
                );
                handle.position.y = 0.57;

                const padRing = new THREE.Mesh(
                    new THREE.RingGeometry(1.4, 2.2, 24),
                    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
                );
                padRing.rotation.x = -Math.PI / 2;
                padRing.position.y = -1.3;

                const beam = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.78, 1.25, 12, 16, 1, true),
                    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
                );
                beam.position.y = 4.6;

                caseGrp.add(body, trim, clasp, handle, padRing, beam);
                caseGrp.scale.setScalar(scale);
                caseGrp.userData.padRing = padRing;
                caseGrp.userData.beam = beam;
                return caseGrp;
            };

            const buildBaseCompound = (cx, cy, cz, colorHex, titleText, bgHex, fgHex, isRedTarget) => {
                const grp = new THREE.Group();
                grp.position.set(cx, cy, cz);

                const pad = new THREE.Mesh(
                    new THREE.CircleGeometry(BASE_CAPTURE_RADIUS, 32),
                    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
                );
                pad.rotation.x = -Math.PI / 2;
                pad.position.y = 0.06;

                const ring = new THREE.Mesh(
                    new THREE.RingGeometry(BASE_CAPTURE_RADIUS - 0.85, BASE_CAPTURE_RADIUS + 0.35, 36),
                    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
                );
                ring.rotation.x = -Math.PI / 2;
                ring.position.y = 0.09;

                const beaconH = isRedTarget ? 92 : 34;
                const beacon = new THREE.Mesh(
                    new THREE.CylinderGeometry(BASE_CAPTURE_RADIUS - 0.8, BASE_CAPTURE_RADIUS - 0.8, beaconH, 24, 1, true),
                    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: isRedTarget ? 0.22 : 0.18, side: THREE.DoubleSide, depthWrite: false })
                );
                beacon.position.y = beaconH * 0.5;

                const sign = makeSignPlane(titleText, bgHex, fgHex);
                sign.position.y = 8.4;

                grp.add(pad, ring, beacon, sign);

                // 4 glowing corner pylons framing the 11m capture perimeter
                const corners = [[-7.6, -7.6], [7.6, -7.6], [-7.6, 7.6], [7.6, 7.6]];
                corners.forEach(([ox, oz]) => {
                    const post = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.22, 0.28, 3.4, 8),
                        new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.6 })
                    );
                    post.position.set(ox, 1.7, oz);
                    grp.add(post);
                });

                this.scene.add(grp);
                this.modeObjects.push(grp);
                return grp;
            };

            // BLUE BASE (Your HQ + Delivery Vault showing delivered bags 1 by 1)
            const blueCompound = buildBaseCompound(
                this.basePos.x, blueY, this.basePos.z,
                0x3b82f6, 'BLUE BASE · YOUR HQ', '#0f172a', '#38bdf8', false
            );
            const vaultPedestal = new THREE.Mesh(
                new THREE.CylinderGeometry(1.75, 2.05, 0.55, 16),
                new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.65, roughness: 0.35 })
            );
            vaultPedestal.position.y = 0.28;
            blueCompound.add(vaultPedestal);

            this.blueDeliveredMeshes = [];
            for (let b = 0; b < 3; b++) {
                const mini = new THREE.Mesh(
                    new THREE.BoxGeometry(0.75, 0.52, 0.32),
                    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.6, metalness: 0.85 })
                );
                mini.position.set((b - 1) * 0.92, 0.82, 0);
                mini.visible = false;
                blueCompound.add(mini);
                this.blueDeliveredMeshes.push(mini);
            }

            // ENEMY RED BASE (Target Vault + Giant Stealable Golden Briefcase)
            buildBaseCompound(
                this.redBasePos.x, redY, this.redBasePos.z,
                0xef4444, 'RED BASE · STEAL BRIEFCASE', '#450a0a', '#facc15', true
            );

            this.redSwagMesh = makeGoldBriefcase(1.45);
            this.redSwagMesh.position.copy(this.redSwagPos);
            this.swagMesh = this.redSwagMesh;
            this.blueSwagMesh = null;
            this.stolenIndicator = null;

            this.scene.add(this.redSwagMesh);
            this.modeObjects.push(this.redSwagMesh);

            // Blue Squad: defend Blue Base HQ (never steal/deliver briefcases for player)
            for (let i = 0; i < 5; i++) {
                const ang = (i / 5) * Math.PI * 2;
                const ally = this.combat.spawnPed(blueX + Math.cos(ang) * 7.5, blueZ + Math.sin(ang) * 7.5, 'blue_gang');
                ally.goalPos = this.basePos.clone();
            }
            // Red Syndicate: 5 heavy guards around Red Base + 2 bridge patrol interceptors
            for (let i = 0; i < 7; i++) {
                const ang = (i / 5) * Math.PI * 2;
                const rx = i < 5 ? redX + Math.cos(ang) * 9 : (cityCfg.water === 'river' ? 36 : 0);
                const rz = i < 5 ? redZ + Math.sin(ang) * 9 : (i === 5 ? 0 : -144);
                const guard = this.combat.spawnPed(rx, rz, 'red_gang');
                guard.goalPos = i < 5 ? this.redBasePos.clone() : new THREE.Vector3(rx, 0, rz);
            }
        } else if (mode === 'kingpin') {
            const hillX = cityCfg.water === 'river' ? -36 : 0;
            const hillZ = cityCfg.water === 'river' ? -36 : 36;
            const hill = new THREE.Mesh(
                new THREE.CylinderGeometry(11, 11, 18, 24, 1, true),
                new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.36, side: THREE.DoubleSide })
            );
            hill.position.set(hillX, 9, hillZ);
            this.scene.add(hill);
            this.modeObjects.push(hill);
            for (let i = 0; i < 10; i++) {
                const ang = (i / 10) * Math.PI * 2;
                const p = this.combat.spawnPed(hillX + Math.cos(ang) * 26, hillZ + Math.sin(ang) * 26, 'rival');
                p.goalPos = new THREE.Vector3(hillX, 0, hillZ);
            }
        } else if (mode === 'conquest') {
            const zx = cityCfg.water === 'river' ? -36 : 0;
            const zones = [
                new THREE.Vector3(zx, 0, -108),
                new THREE.Vector3(zx, 0, -36),
                new THREE.Vector3(zx, 0, 108)
            ];
            zones.forEach(zp => {
                const m = new THREE.Mesh(
                    new THREE.CylinderGeometry(9, 9, 16, 20, 1, true),
                    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
                );
                m.position.set(zp.x, 8, zp.z);
                this.scene.add(m);
                this.modeObjects.push(m);
            });
            this.checkpoints = zones.map(z => ({ pos: z, owner: 'neutral', prog: 0 }));

            for (let i = 0; i < 4; i++) {
                const ally = this.combat.spawnPed(zx + (i - 1.5) * 4, 92, 'blue_gang');
                ally.goalPos = zones[i % zones.length].clone();
            }
            for (let i = 0; i < 8; i++) {
                const red = this.combat.spawnPed(zx + (i - 3.5) * 5, -92, 'red_gang');
                red.goalPos = zones[i % zones.length].clone();
            }
        } else if (isRaceMode) {
            let startPos;
            let startHeading;
            if (mode === 'sprint') {
                if (cityCfg.water === 'river') {
                    // Marina Rd -> Third Mainland Bridge -> Victoria Island Finish
                    startPos = new THREE.Vector3(-108, 0, 108);
                    startHeading = Math.PI; // North up x=-108
                    this.checkpoints = [
                        new THREE.Vector3(-108, 0, 36),
                        new THREE.Vector3(-36, 0, 36),
                        new THREE.Vector3(-36, 0, 0),
                        new THREE.Vector3(0, 0, 0),
                        new THREE.Vector3(36, 0, 0),
                        new THREE.Vector3(36, 0, -108),
                        new THREE.Vector3(108, 0, -108)
                    ];
                } else {
                    startPos = new THREE.Vector3(-108, 0, 108);
                    startHeading = Math.PI;
                    this.checkpoints = [
                        new THREE.Vector3(-108, 0, -108),
                        new THREE.Vector3(36, 0, -108),
                        new THREE.Vector3(36, 0, 36),
                        new THREE.Vector3(108, 0, 36),
                        new THREE.Vector3(108, 0, -108)
                    ];
                }
            } else if (cityCfg.water === 'river') {
                // West Island clean 18m-wide street circuit
                startPos = new THREE.Vector3(-108, 0, 36);
                startHeading = Math.PI;
                this.checkpoints = [
                    new THREE.Vector3(-108, 0, -108),
                    new THREE.Vector3(-36, 0, -108),
                    new THREE.Vector3(-36, 0, 108),
                    new THREE.Vector3(-108, 0, 108)
                ];
            } else {
                // Grand Prix perimeter avenue loop
                startPos = new THREE.Vector3(-108, 0, 36);
                startHeading = Math.PI;
                this.checkpoints = [
                    new THREE.Vector3(-108, 0, -108),
                    new THREE.Vector3(108, 0, -108),
                    new THREE.Vector3(108, 0, 108),
                    new THREE.Vector3(-108, 0, 108)
                ];
            }

            this.checkpoints.forEach((cp, idx) => {
                const gate = new THREE.Mesh(
                    new THREE.CylinderGeometry(8.5, 8.5, 20, 20, 1, true),
                    new THREE.MeshBasicMaterial({
                        color: idx === 0 ? 0x22d3ee : 0xf97316,
                        transparent: true,
                        opacity: idx === 0 ? 0.55 : 0.14,
                        side: THREE.DoubleSide
                    })
                );
                gate.position.set(cp.x, 10, cp.z);
                this.scene.add(gate);
                this.modeObjects.push(gate);
            });

            const pCar = this.vehicleMgr.spawn('vapour', startPos.x, startPos.z, startHeading, 'player_stolen', 0xf97316);
            this.callbacks.onBoardVehicle?.(pCar);

            const racerTypes = ['x550r', 'vapour', 'mundaneo', 'enzo', 'limo'];
            for (let r = 0; r < 5; r++) {
                const colOff = (r % 2 === 0 ? -3.4 : 3.4);
                const rowOff = Math.floor(r / 2) * 8 + 7;
                const ai = this.vehicleMgr.spawn(racerTypes[r], startPos.x + colOff, startPos.z + rowOff, startHeading, 'racer');
                ai.raceCp = 0;
                ai.lap = 1;
            }

            this.raceCountdown = 3.4;
            this._lastCountdownNum = 4;
        } else if (mode === 'rampage') {
            this.spawnPayphones();
            for (let i = 0; i < 8; i++) {
                this.combat.spawnPed(spawnX + (i - 4) * 10, -36, 'rival');
            }
        } else if (mode === 'story_rc') {
            // Chapter 4: Remote Syndicate — 4 armored Convoy Vans patrolling Destra City
            this.storyTargetCount = 4;
            const patrolStarts = [
                new THREE.Vector3(-108, 0, -108),
                new THREE.Vector3(108, 0, -108),
                new THREE.Vector3(108, 0, 108),
                new THREE.Vector3(-108, 0, 108)
            ];
            for (let i = 0; i < 4; i++) {
                const ps = patrolStarts[i];
                const van = this.vehicleMgr.spawn('boxtruck', ps.x, ps.z, i * (Math.PI / 2), 'convoy_target', 0xdc2626);
                van.aiNode = this.world.roadNodes[(i * 5 + 3) % this.world.roadNodes.length];
            }
            for (let i = 0; i < 6; i++) {
                this.combat.spawnPed(-36 + i * 12, -36, 'red_gang');
            }
        } else if (mode === 'story_escape') {
            // Chapter 5: Corona Breakout — Escape buoy south offshore
            this.escapePos.set(0, 1, this.world.halfWorld + 74);
            const buoy = new THREE.Mesh(
                new THREE.CylinderGeometry(7.5, 7.5, 28, 22, 1, true),
                new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
            );
            buoy.position.set(this.escapePos.x, 14, this.escapePos.z);
            this.scene.add(buoy);
            this.modeObjects.push(buoy);
            for (let i = 0; i < 6; i++) {
                this.combat.spawnPed((i - 2.5) * 6, 108, 'swat');
            }
        } else if (mode === 'story_boss') {
            // Chapter 6: Iron Avalanche — Destroy 4 Enemy Syndicate Tanks
            this.storyTargetCount = 4;
            const tankSpawns = [
                new THREE.Vector3(-108, 0, -108),
                new THREE.Vector3(108, 0, -108),
                new THREE.Vector3(108, 0, 36),
                new THREE.Vector3(-108, 0, -36)
            ];
            for (let i = 0; i < tankSpawns.length; i++) {
                this.vehicleMgr.spawn('tank', tankSpawns[i].x, tankSpawns[i].z, 0, 'enemy_tank', 0x991b1b);
            }
            for (let i = 0; i < 6; i++) {
                this.combat.spawnPed((i - 2.5) * 8, -36, 'red_gang');
            }
        }

        return spawnX;
    }

    spawnPayphones() {
        const offsets = [2, 8, 14, 21];
        for (let i = 0; i < 4; i++) {
            const node = this.world.roadNodes[offsets[i] % this.world.roadNodes.length];
            if (!node) continue;
            const grp = new THREE.Group();
            const booth = new THREE.Mesh(
                new THREE.BoxGeometry(1.25, 2.7, 1.25),
                new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.35, roughness: 0.45 })
            );
            booth.position.y = 1.35;
            const beacon = new THREE.Mesh(
                new THREE.CylinderGeometry(2.4, 2.4, 22, 16, 1, true),
                new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
            );
            beacon.position.y = 11;
            grp.add(booth, beacon);
            const px = node.x + 8;
            const pz = node.z + 8;
            const py = this.world.getSurfaceElevation(px, pz);
            grp.position.set(px, py, pz);
            this.scene.add(grp);
            this.payphones.push({ mesh: grp, pos: grp.position, ringing: true });
        }
    }

    hasRingingPayphone() {
        for (let i = 0; i < this.payphones.length; i++) {
            if (this.payphones[i].ringing) return true;
        }
        return false;
    }

    onPedKilled(ped) {
        if (this.mode === 'brawl') {
            if (ped.role === 'rival') this.kills++;
            return;
        }
        if (this.mode === 'gang') {
            if (ped.role === 'red_gang') {
                this.kills++;
                this.blueKills++;
            }
            return;
        }
        this.kills++;
        if (ped.role === 'red_gang' || ped.role === 'rival') this.blueKills++;
    }

    onVehicleWrecked(veh, attacker) {
        if (attacker === 'player') {
            this.vehiclesWrecked++;
        }
        if (this.mode === 'story_rc' && veh.aiRole === 'convoy_target') {
            this.storyDestroyedCount++;
            this.audio.playPickup();
            this.callbacks.onToast?.(`🚚 CONVOY VAN DESTROYED (${this.storyDestroyedCount}/${this.storyTargetCount})`, 'text-emerald');
            if (this.storyDestroyedCount >= this.storyTargetCount) {
                const ch = STORY_CHAPTERS[this.storyIdx];
                const medal = this.elapsed <= ch.goldTime ? '🥇 GOLD MEDAL' : (this.elapsed <= ch.goldTime + 45 ? '🥈 SILVER MEDAL' : '🥉 BRONZE MEDAL');
                this.callbacks.onFinishMatch?.('EVENT COMPLETE', 'Chapter 4 Complete — All Syndicate Convoys Destroyed!', medal, true);
            }
        } else if (this.mode === 'story_boss' && veh.aiRole === 'enemy_tank') {
            this.storyDestroyedCount++;
            this.audio.playPickup();
            this.callbacks.onToast?.(`🛡️ ENEMY TANK DESTROYED (${this.storyDestroyedCount}/${this.storyTargetCount})`, 'text-emerald');
            if (this.storyDestroyedCount >= this.storyTargetCount) {
                const ch = STORY_CHAPTERS[this.storyIdx];
                const medal = this.elapsed <= ch.goldTime ? '🥇 GOLD MEDAL' : (this.elapsed <= ch.goldTime + 45 ? '🥈 SILVER MEDAL' : '🥉 BRONZE MEDAL');
                this.callbacks.onFinishMatch?.('EVENT COMPLETE', 'Chapter 6 Complete — All Syndicate Heavy Armor Destroyed!', medal, true);
            }
        }
    }

    onAIKill(killerName) {
        if (killerName && Object.prototype.hasOwnProperty.call(this.rivalScores, killerName)) {
            this.rivalScores[killerName] = (this.rivalScores[killerName] || 0) + 1;
        }
    }

    onGangDeath(role) {
        if (role === 'blue_gang') this.redKills++;
    }

    _resetRedSwagToBase(bannerTitle = null, bannerSub = null, bannerTone = 'red') {
        this.redSwagCarrier = null;
        this.hasSwag = false;
        this.swagReturnTimer = 0;
        this.swagPos.copy(this.redBasePos);
        if (this.redSwagMesh) {
            this.redSwagMesh.visible = true;
            this.redSwagMesh.position.copy(this.redSwagPos);
            if (this.redSwagMesh.userData.padRing) this.redSwagMesh.userData.padRing.visible = true;
            if (this.redSwagMesh.userData.beam) this.redSwagMesh.userData.beam.visible = true;
        }
        for (let i = 0; i < this.vehicleMgr.vehicles.length; i++) {
            const v = this.vehicleMgr.vehicles[i];
            if (v.aiRole === 'swag_hunter_red') {
                v.aiRole = 'civilian';
                v.chaseTargetPos = null;
            }
        }
        if (bannerTitle) {
            this.callbacks.onBanner?.(bannerTitle, bannerSub || '', bannerTone);
        }
    }

    onPlayerKilled() {
        if (this.mode === 'swag' && this.redSwagCarrier === 'player') {
            this._resetRedSwagToBase(
                'RED SWAG RETURNED!',
                'You were eliminated — briefcase reset to Red Base!',
                'red'
            );
            this.callbacks.onToast?.('⚠️ YOU DROPPED THE SWAG! RETURNED TO RED BASE!', 'text-rose');
        }
    }

    getEventBriefing() {
        const base = MODE_TUTORIALS[this.mode] || MODE_TUTORIALS.brawl;
        if (this.category === 'campaign') {
            const ep = CAMPAIGN_EPISODES[this.campEpIdx] || CAMPAIGN_EPISODES[0];
            const ev = ep.events[this.campEvIdx] || ep.events[0];
            const cityName = CITIES[this.city]?.name || 'City';
            return {
                icon: base.icon,
                badge: `${ep.name.toUpperCase()} · JOB ${this.campEvIdx + 1}/3`,
                title: `${ev.title.toUpperCase()} (${cityName.toUpperCase()})`,
                summary: ev.story || base.summary,
                whatToDo: ev.whatToDo || base.whatToDo,
                tips: ev.tips || base.tips
            };
        }
        if (this.category === 'story') {
            const ch = STORY_CHAPTERS[this.storyIdx] || STORY_CHAPTERS[0];
            const tut = MODE_TUTORIALS[`story_${ch.ch}`] || base;
            return {
                icon: tut.icon,
                badge: tut.badge,
                title: `CH ${ch.ch}: ${ch.title.toUpperCase()}`,
                summary: tut.summary || ch.desc,
                whatToDo: ch.whatToDo || tut.whatToDo || ch.desc,
                tips: tut.tips || base.tips
            };
        }
        const cityName = CITIES[this.city]?.name || 'City';
        return {
            icon: base.icon,
            badge: `${base.badge} · ${cityName.toUpperCase()}`,
            title: base.title,
            summary: base.summary,
            whatToDo: base.whatToDo || base.summary,
            tips: base.tips
        };
    }

    _updateRespawns(dt, pPos) {
        this._respawnTimer -= dt;
        if (this._respawnTimer > 0) return;
        this._respawnTimer = this.mode === 'brawl' ? 1.4 : 2.6;

        const randNode = () => {
            const n = this.world.roadNodes[Math.floor(Math.random() * this.world.roadNodes.length)];
            return n || new THREE.Vector3(0, 0, 0);
        };

        if (this.mode === 'brawl') {
            const roster = RIVAL_NAMES.slice(0, 14);
            const activeNames = new Set(
                this.combat.peds.filter(p => !p.dead && p.role === 'rival').map(p => p.name)
            );
            const dryNodes = this.world.roadNodes.filter(n => !this.world.isInWater(n.x, n.z));
            const farNodes = dryNodes.filter(n => n.distanceTo(pPos) > 55);
            const midNodes = farNodes.length > 0 ? farNodes : dryNodes.filter(n => n.distanceTo(pPos) > 28);
            const poolNodes = midNodes.length > 0 ? midNodes : dryNodes;

            let spawned = 0;
            for (let i = 0; i < roster.length && spawned < 2; i++) {
                const name = roster[i];
                if (activeNames.has(name)) continue;
                const n = poolNodes.length > 0
                    ? poolNodes[Math.floor(Math.random() * poolNodes.length)]
                    : randNode();
                this.combat.spawnPed(
                    n.x + (Math.random() - 0.5) * 6,
                    n.z + (Math.random() - 0.5) * 6,
                    'rival',
                    name
                );
                spawned++;
            }
        } else if (this.mode === 'rampage') {
            const aliveRivals = this.combat.peds.filter(p => !p.dead && p.role === 'rival').length;
            if (aliveRivals < 7) {
                const n = randNode();
                if (n.distanceTo(pPos) > 16) this.combat.spawnPed(n.x, n.z, 'rival');
            }
        } else if (this.mode === 'gang') {
            const aliveBlue = this.combat.peds.filter(p => !p.dead && p.role === 'blue_gang').length;
            const aliveRed = this.combat.peds.filter(p => !p.dead && p.role === 'red_gang').length;
            if (aliveBlue < 6) {
                const ally = this.combat.spawnPed(pPos.x + (Math.random() - 0.5) * 18, pPos.z + 24, 'blue_gang');
                ally.goalPos = new THREE.Vector3(0, 0, -36);
            }
            if (aliveRed < 7) {
                const n = randNode();
                if (n.distanceTo(pPos) > 20) {
                    const red = this.combat.spawnPed(n.x, n.z, 'red_gang');
                    red.goalPos = pPos.clone();
                }
            }
        } else if (this.mode === 'kingpin') {
            const hillPos = this.modeObjects[0]?.position;
            const aliveRivals = this.combat.peds.filter(p => !p.dead && p.role === 'rival').length;
            if (aliveRivals < 9 && hillPos) {
                const ang = Math.random() * Math.PI * 2;
                const p = this.combat.spawnPed(hillPos.x + Math.cos(ang) * 34, hillPos.z + Math.sin(ang) * 34, 'rival');
                p.goalPos = hillPos.clone();
            }
        } else if (this.mode === 'conquest') {
            const aliveBlue = this.combat.peds.filter(p => !p.dead && p.role === 'blue_gang').length;
            const aliveRed = this.combat.peds.filter(p => !p.dead && p.role === 'red_gang').length;
            if (aliveBlue < 4 && this.checkpoints.length > 0) {
                const z = this.checkpoints.find(c => c.owner !== 'blue') || this.checkpoints[Math.floor(Math.random() * this.checkpoints.length)];
                const n = randNode();
                const ally = this.combat.spawnPed(n.x, n.z, 'blue_gang');
                ally.goalPos = z.pos.clone();
            }
            if (aliveRed < 8 && this.checkpoints.length > 0) {
                const z = this.checkpoints.find(c => c.owner !== 'red') || this.checkpoints[Math.floor(Math.random() * this.checkpoints.length)];
                const n = randNode();
                const red = this.combat.spawnPed(n.x, n.z, 'red_gang');
                red.goalPos = z.pos.clone();
            }
        } else if (this.mode === 'swag') {
            const aliveRed = this.combat.peds.filter(p => !p.dead && p.role === 'red_gang').length;
            const aliveBlue = this.combat.peds.filter(p => !p.dead && p.role === 'blue_gang').length;
            if (aliveRed < 7) {
                const rx = this.redBasePos.x + (Math.random() - 0.5) * 14;
                const rz = this.redBasePos.z + (Math.random() - 0.5) * 14;
                const red = this.combat.spawnPed(rx, rz, 'red_gang');
                red.goalPos = this.redSwagCarrier === 'player' ? pPos.clone() : this.redBasePos.clone();
            }
            if (aliveBlue < 5) {
                const bx = this.basePos.x + (Math.random() - 0.5) * 14;
                const bz = this.basePos.z + (Math.random() - 0.5) * 14;
                const ally = this.combat.spawnPed(bx, bz, 'blue_gang');
                ally.goalPos = this.basePos.clone();
            }
        }
    }

    update(dt, pPos, state) {
        this.elapsed += dt;
        this._cachedCash = state.cash || 0;

        // Race Countdown
        if (this.raceCountdown > 0) {
            this.raceCountdown = Math.max(0, this.raceCountdown - dt);
            const num = Math.ceil(this.raceCountdown);
            if (num > 0 && num < this._lastCountdownNum) {
                this._lastCountdownNum = num;
                this.audio.playPickup();
                this.callbacks.onToast?.(`🚦 ${num}...`, 'text-amber');
            } else if (this.raceCountdown === 0 && this._lastCountdownNum > 0) {
                this._lastCountdownNum = 0;
                this.audio.playHorn();
                this.callbacks.onToast?.('🟢 GO! GO! GO!', 'text-emerald');
            }
            return;
        }

        this._updateRespawns(dt, pPos);

        // Unified 15:00 countdown across ALL modes: never ends early until player wins or time runs out
        this.timer -= dt;
        if (this.timer <= 0) {
            this.timer = 0;
            this.callbacks.onFinishMatch?.('EVENT OVER', '15:00 elapsed before completing the task.', null, false);
            return;
        }

        if (this.mode === 'brawl' && this.kills >= this.brawlTarget) {
            this.callbacks.onFinishMatch?.('EVENT COMPLETE', `${this.brawlTarget} Brawl Kills Reached!`, null, true);
            return;
        }
        if (this.mode === 'gang' && this.blueKills >= this.gangTarget) {
            this.callbacks.onFinishMatch?.('EVENT COMPLETE', `Blue Squad reached ${this.gangTarget} Kills!`, null, true);
            return;
        }

        if (this.mode === 'swag') {
            // --- 1. ENEMY RED BASE GOLDEN BRIEFCASE (Picked up & Delivered 1 at a time ONLY by Player) ---
            const distToBlueXZ = Math.hypot(pPos.x - this.basePos.x, pPos.z - this.basePos.z);
            const distToRedXZ = Math.hypot(pPos.x - this.redBasePos.x, pPos.z - this.redBasePos.z);
            this.blueSwagCarrier = null;
            this.redHasSwag = false;

            if (this.redSwagCarrier === 'player') {
                this.hasSwag = true;
                this.swagPos.copy(this.basePos);
                if (this.redSwagMesh) {
                    this.redSwagMesh.visible = false;
                }

                // 90-Second Auto-Return Countdown (from Capture the Swag rules)
                this.swagReturnTimer = Math.max(0, this.swagReturnTimer - dt);
                if (this.swagReturnTimer <= 0) {
                    this.audio.playHorn();
                    this._resetRedSwagToBase(
                        'RED SWAG RETURNED!',
                        '90-second return timer expired — head back to Red Base!',
                        'red'
                    );
                    this.callbacks.onToast?.('⏱️ 90s RETURN TIMER EXPIRED — BRIEFCASE RESET TO RED BASE!', 'text-rose');
                } else if (distToBlueXZ <= BASE_CAPTURE_RADIUS && pPos.y < this.basePos.y + 8) {
                    this.blueSwags++;
                    if (Array.isArray(this.blueDeliveredMeshes)) {
                        for (let b = 0; b < this.blueDeliveredMeshes.length; b++) {
                            this.blueDeliveredMeshes[b].visible = b < this.blueSwags;
                        }
                    }
                    this._resetRedSwagToBase(null, null);
                    this.audio.playPickup();
                    this.callbacks.onRewardCash?.(500000, 0, '+1 PT · SWAG DELIVERED!', pPos);
                    if (this.blueSwags >= this.swagTarget) {
                        this.callbacks.onBanner?.('BLUE TEAM VICTORY!', `${this.swagTarget}/${this.swagTarget} Briefcases Delivered!`, 'emerald');
                        this.callbacks.onToast?.(`💼 +1 POINT SCORED! (${this.blueSwags}/${this.swagTarget})`, 'text-emerald');
                        const ch = STORY_CHAPTERS[this.storyIdx];
                        const medal = this.category === 'story'
                            ? (this.elapsed <= ch.goldTime ? '🥇 GOLD MEDAL' : '🥈 SILVER MEDAL')
                            : null;
                        this.callbacks.onFinishMatch?.('EVENT COMPLETE', `${this.swagTarget} Briefcases Delivered (1 at a time)!`, medal, true);
                        return;
                    }
                    this.callbacks.onBanner?.(
                        `BLUE TEAM SCORED! (${this.blueSwags}/${this.swagTarget})`,
                        '+1 Point! Cross town to Red Base for the next briefcase!',
                        'emerald'
                    );
                    this.callbacks.onToast?.(`💼 +1 POINT! (${this.blueSwags}/${this.swagTarget}) — STEAL NEXT BAG AT RED BASE!`, 'text-emerald');
                }
            } else {
                this.redSwagCarrier = null;
                this.hasSwag = false;
                this.swagReturnTimer = 0;
                this.swagPos.copy(this.redBasePos);
                if (this.redSwagMesh) {
                    this.redSwagMesh.visible = true;
                    if (this.redSwagMesh.userData.padRing) this.redSwagMesh.userData.padRing.visible = true;
                    if (this.redSwagMesh.userData.beam) this.redSwagMesh.userData.beam.visible = true;
                    this.redSwagMesh.rotation.y += dt * 2.4;
                    this.redSwagMesh.position.set(this.redSwagPos.x, this.redSwagPos.y + Math.sin(this.elapsed * 3.2) * 0.22, this.redSwagPos.z);
                }
                if (distToRedXZ <= 9.0 && pPos.y < this.redBasePos.y + 8) {
                    this.redSwagCarrier = 'player';
                    this.hasSwag = true;
                    this.swagReturnTimer = SWAG_RETURN_DURATION;
                    this._hunterSpawnTimer = 0.35;
                    if (this.redSwagMesh) this.redSwagMesh.visible = false;
                    this.audio.playPickup();
                    this.callbacks.onBanner?.(
                        'YOU STOLE THE RED SWAG!',
                        'Deliver it to Blue Base across town! (90s return timer)',
                        'amber'
                    );
                    this.callbacks.onToast?.('💼 BRIEFCASE STOLEN! RETURN TO BLUE BASE FOR +1 PT!', 'text-amber');
                }
            }

            // --- 2. DYNAMIC TAILING, VEHICLE HIJACKING & MANHUNT PURSUIT AI ---
            const redCarrierPos = this.redSwagCarrier === 'player' ? pPos : null;

            for (let i = 0; i < this.combat.peds.length; i++) {
                const p = this.combat.peds[i];
                p.swagPursuit = false;
                p.priorityGoal = false;
                if (p.dead) continue;

                if (p.role === 'red_gang') {
                    if (redCarrierPos) {
                        p.goalPos = redCarrierPos.clone();
                        p.swagPursuit = true;
                        // Nearby Red fighter can hijack any unoccupied street/parked car to ram & shoot the player
                        if (p.pos.distanceTo(redCarrierPos) > 18) {
                            for (let k = 0; k < this.vehicleMgr.vehicles.length; k++) {
                                const veh = this.vehicleMgr.vehicles[k];
                                if (veh.destroyed || veh.driver || veh.spec.isHeli || veh.spec.isBoat || veh.spec.isRC) continue;
                                if (veh.aiRole !== 'parked' && veh.aiRole !== 'civilian') continue;
                                if (p.pos.distanceTo(veh.pos) < 16) {
                                    veh.aiRole = 'swag_hunter_red';
                                    veh.hasNpcDriver = true;
                                    veh.racerName = p.name || 'Red Interceptor';
                                    veh.bodyMat?.color?.setHex(0xdc2626);
                                    veh.chaseTargetPos = redCarrierPos.clone();
                                    p.dead = true;
                                    this.scene.remove(p.mesh);
                                    break;
                                }
                            }
                        }
                    } else {
                        // Hold Red Base perimeter & bridge chokepoints (never abandon base to finish event)
                        p.goalPos = (i < 5) ? this.redBasePos.clone() : new THREE.Vector3(36, 0, i % 2 === 0 ? 0 : -108);
                    }
                } else if (p.role === 'blue_gang') {
                    // Blue Squad holds Blue Base & covers player whenever player comes within 55m
                    if (redCarrierPos && this.basePos.distanceTo(redCarrierPos) < 58) {
                        p.goalPos = redCarrierPos.clone();
                        p.swagPursuit = true;
                    } else {
                        p.goalPos = this.basePos.clone();
                    }
                }
            }

            let activeRedHunters = 0;
            for (let i = 0; i < this.vehicleMgr.vehicles.length; i++) {
                const v = this.vehicleMgr.vehicles[i];
                if (v.destroyed || v.driver === 'player') continue;
                if (v.aiRole === 'swag_hunter_red') {
                    if (redCarrierPos) {
                        v.chaseTargetPos = redCarrierPos.clone();
                        activeRedHunters++;
                    } else {
                        v.aiRole = 'civilian';
                        v.chaseTargetPos = null;
                    }
                } else if (v.aiRole === 'swag_hunter_blue') {
                    v.aiRole = 'civilian';
                    v.chaseTargetPos = null;
                }
            }

            // Spawn pursuit cars + foot ambushers whenever player holds Red's briefcase
            if (redCarrierPos) {
                this._hunterSpawnTimer -= dt;
                if (this._hunterSpawnTimer <= 0) {
                    this._hunterSpawnTimer = 2.2;
                    const hasRiver = this.world.bridges.length > 0
                        && this.world.waterZones.some(w => !w.frozen && w.minX < 0 && w.maxX > 0);
                    const dryNodes = this.world.roadNodes.filter(n => !this.world.isInWater(n.x, n.z));
                    const sameSideNodes = hasRiver && Math.abs(redCarrierPos.x) > 14
                        ? dryNodes.filter(n => Math.sign(n.x) === Math.sign(redCarrierPos.x))
                        : dryNodes;
                    const spawnNodes = sameSideNodes.length > 0 ? sameSideNodes : dryNodes;

                    if (activeRedHunters < 3 && spawnNodes.length > 0) {
                        const candidates = spawnNodes.filter(n => {
                            const d = n.distanceTo(redCarrierPos);
                            return d >= 34 && d <= 92;
                        });
                        const pick = candidates.length > 0
                            ? candidates[Math.floor(Math.random() * candidates.length)]
                            : spawnNodes[Math.floor(Math.random() * spawnNodes.length)];
                        const pool = ['x550r', 'vapour', 'pickup', 'fjord'];
                        const typeKey = pool[Math.floor(Math.random() * pool.length)];
                        const head = Math.atan2(redCarrierPos.x - pick.x, redCarrierPos.z - pick.z);
                        const hunter = this.vehicleMgr.spawn(typeKey, pick.x, pick.z, head, 'swag_hunter_red', 0xdc2626);
                        hunter.racerName = 'Red Interceptor';
                        hunter.chaseTargetPos = redCarrierPos.clone();

                        const nearFootRed = this.combat.peds.filter(
                            p => !p.dead && p.role === 'red_gang' && p.pos.distanceTo(redCarrierPos) < 85
                        ).length;
                        if (nearFootRed < 5) {
                            const foot = this.combat.spawnPed(pick.x + 3.5, pick.z, 'red_gang');
                            foot.goalPos = redCarrierPos.clone();
                            foot.swagPursuit = true;
                        }
                    }
                }
            }
        } else if (this.mode === 'kingpin') {
            const hillMesh = this.modeObjects[0];
            const hillPos = hillMesh?.position;
            if (hillPos) {
                const playerIn = pPos.distanceTo(hillPos) < 11.5;
                const rivalIn = this.combat.peds.some(p => !p.dead && p.role !== 'blue_gang' && p.role !== 'civilian' && p.pos.distanceTo(hillPos) < 11.5);

                if (playerIn && !rivalIn) {
                    this._hillStatus = '2X SOLO';
                    hillMesh.material.color.setHex(0x22d3ee);
                    this.kingpinPts += 2 * dt * 10;
                } else if (playerIn && rivalIn) {
                    this._hillStatus = 'CONTESTED';
                    hillMesh.material.color.setHex(0xfacc15);
                    this.kingpinPts += 1 * dt * 10;
                } else if (!playerIn && rivalIn) {
                    this._hillStatus = 'RIVAL HELD';
                    hillMesh.material.color.setHex(0xef4444);
                    this.rivalKingpinPts = Math.min(500, this.rivalKingpinPts + dt * 8);
                } else {
                    this._hillStatus = 'NEUTRAL';
                    hillMesh.material.color.setHex(0xa855f7);
                }

                if (this.kingpinPts >= 500) {
                    this.callbacks.onFinishMatch?.('EVENT COMPLETE', '500 Hill Points Reached!', null, true);
                    return;
                }
            }
        } else if (this.mode === 'conquest') {
            const labels = ['A', 'B', 'C'];
            this.checkpoints.forEach((z, idx) => {
                const playerOrAllyIn = pPos.distanceTo(z.pos) < 9.8
                    || this.combat.peds.some(p => !p.dead && p.role === 'blue_gang' && p.pos.distanceTo(z.pos) < 9.8);
                const redIn = this.combat.peds.some(p => !p.dead && p.role === 'red_gang' && p.pos.distanceTo(z.pos) < 9.8);

                if (playerOrAllyIn && !redIn) {
                    z.prog = Math.min(100, z.prog + dt * 38);
                    if (z.prog >= 100 && z.owner !== 'blue') {
                        z.owner = 'blue';
                        this.modeObjects[idx].material.color.setHex(0x3b82f6);
                        this.callbacks.onToast?.(`SECTOR ${labels[idx]} CAPTURED BY BLUE!`, 'text-cyan');
                    }
                } else if (redIn && !playerOrAllyIn) {
                    z.prog = Math.max(-100, z.prog - dt * 24);
                    if (z.prog <= -100 && z.owner !== 'red') {
                        z.owner = 'red';
                        this.modeObjects[idx].material.color.setHex(0xef4444);
                        this.callbacks.onToast?.(`⚠️ SECTOR ${labels[idx]} LOST TO RED!`, 'text-rose');
                    }
                }

                if (z.owner === 'blue') this.conquestPts += dt * 8;
                else if (z.owner === 'red') this.redConquestPts = Math.min(500, this.redConquestPts + dt * 6.5);
            });

            if (this.conquestPts >= 500) {
                this.callbacks.onFinishMatch?.('EVENT COMPLETE', '500 Sector Points Reached!', null, true);
                return;
            }
        } else if (this.mode === 'race' || this.mode === 'sprint' || this.mode === 'knockout') {
            const totalCp = Math.max(1, this.checkpoints.length);
            const racers = this.vehicleMgr.vehicles.filter(v => !v.destroyed && (v.aiRole === 'racer' || v.driver === 'player'));
            this.totalRacers = Math.max(1, racers.length);

            // Rank racers by progress: (lap * totalCp + cpIdx) - normalized dist to next gate
            const scoreRacer = (v) => {
                const isPlayer = v.driver === 'player';
                const rLap = isPlayer ? this.lap : (v.lap || 1);
                const rCp = isPlayer ? this.cpIdx : (v.raceCp || 0);
                const nextGate = this.checkpoints[rCp % totalCp];
                const dist = nextGate ? v.pos.distanceTo(nextGate) : 0;
                return (rLap * totalCp + rCp) * 1000 - dist;
            };
            racers.sort((a, b) => scoreRacer(b) - scoreRacer(a));
            const pIdx = racers.findIndex(v => v.driver === 'player');
            this.playerPosition = pIdx >= 0 ? pIdx + 1 : racers.length;

            if (this.mode === 'knockout') {
                const aiRacers = racers.filter(v => v.driver !== 'player');
                if (aiRacers.length === 0) {
                    this.callbacks.onFinishMatch?.('EVENT COMPLETE', 'All Rivals Eliminated — Last Car Standing!', null, true);
                    return;
                }
                this.koTimer -= dt;
                if (this.koTimer <= 0) {
                    this.koTimer = 15;
                    const last = racers[racers.length - 1];
                    if (last && last.driver === 'player') {
                        this.callbacks.onToast?.('💥 LAST PLACE HIT! BACK IN THE RACE — OVERTAKE!', 'text-rose');
                        this.callbacks.onKnockoutRespawnPlayer?.();
                    } else if (last) {
                        this.callbacks.onToast?.(`💥 KNOCKOUT ELIMINATION: ${last.spec.name}!`, 'text-amber');
                        this.combat.damageVehicle(last, 9999, 'knockout');
                        const remainingAi = racers.filter(v => !v.destroyed && v.driver !== 'player');
                        if (remainingAi.length === 0) {
                            this.callbacks.onFinishMatch?.('EVENT COMPLETE', 'All Rivals Eliminated — Last Car Standing!', null, true);
                            return;
                        }
                    }
                }
            }

            const cp = this.checkpoints[this.cpIdx];
            if (cp && pPos.distanceTo(cp) < 12.5) {
                this.audio.playPickup();
                this.modeObjects[this.cpIdx].material.opacity = 0.1;
                this.modeObjects[this.cpIdx].material.color.setHex(0xf97316);
                this.cpIdx++;
                if (this.cpIdx >= this.checkpoints.length) {
                    if (this.mode === 'sprint' || this.lap >= 3) {
                        const ch = STORY_CHAPTERS[this.storyIdx];
                        const medal = this.category === 'story'
                            ? (this.elapsed <= ch.goldTime ? '🥇 GOLD MEDAL' : '🥈 SILVER MEDAL')
                            : null;
                        this.callbacks.onFinishMatch?.(
                            'EVENT COMPLETE',
                            `${this.mode === 'sprint' ? 'Sprint' : '3-Lap Race'} Finished (${this.playerPosition}${this._ord(this.playerPosition)} Place) in ${Math.floor(this.elapsed)}s`,
                            medal,
                            true
                        );
                        return;
                    }
                    this.cpIdx = 0;
                    this.lap++;
                    this.callbacks.onToast?.(`🏁 LAP ${this.lap} / 3`, 'text-cyan');
                }
                this.modeObjects[this.cpIdx].material.opacity = 0.58;
                this.modeObjects[this.cpIdx].material.color.setHex(0x22d3ee);
            }
        } else if (this.mode === 'rampage') {
            if (this._payphoneReringTimer > 0) {
                this._payphoneReringTimer -= dt;
                if (this._payphoneReringTimer <= 0) {
                    const quiet = this.payphones.find(p => !p.ringing);
                    if (quiet) {
                        quiet.ringing = true;
                        quiet.mesh.children[1].visible = true;
                        this.callbacks.onToast?.('☎️ NEW PAYPHONE CONTRACT RINGING!', 'text-cyan');
                    }
                }
            }

            for (let idx = 0; idx < this.payphones.length; idx++) {
                const ph = this.payphones[idx];
                if (ph.ringing && pPos.distanceTo(ph.pos) < 5.5 && !this.activeMission) {
                    ph.ringing = false;
                    ph.mesh.children[1].visible = false;
                    const missions = [
                        { type: 'wrecks', title: 'WRECK 3 VEHICLES', goal: 3, reward: 550000 },
                        { type: 'kills',  title: 'ELIMINATE 5 RIVALS', goal: 5, reward: 600000 },
                        { type: 'wrecks', title: 'SMASH 4 CARS', goal: 4, reward: 700000 }
                    ];
                    const chosen = missions[idx % missions.length];
                    this.activeMission = {
                        ...chosen,
                        startKills: this.kills,
                        startWrecks: this.vehiclesWrecked,
                        prog: 0
                    };
                    this.audio.playPickup();
                    this.callbacks.onToast?.(`☎️ CONTRACT: ${this.activeMission.title}`, 'text-cyan');
                    for (let e = 0; e < 6; e++) {
                        this.combat.spawnPed(pPos.x + (e - 2.5) * 7, pPos.z - 22, 'rival');
                    }
                }
            }

            if (this.activeMission) {
                const m = this.activeMission;
                m.prog = m.type === 'wrecks'
                    ? (this.vehiclesWrecked - m.startWrecks)
                    : (this.kills - m.startKills);
                if (m.prog >= m.goal) {
                    this.callbacks.onRewardCash?.(m.reward, 40, 'CONTRACT COMPLETE!', pPos);
                    this.activeMission = null;
                    this._payphoneReringTimer = 4.0;
                }
            }

            if (state.cash >= this.targetCash) {
                const ch = STORY_CHAPTERS[this.storyIdx];
                const medal = this.category === 'story'
                    ? (this.elapsed <= ch.goldTime
                        ? '🥇 GOLD MEDAL'
                        : (this.elapsed <= ch.goldTime + 45 ? '🥈 SILVER MEDAL' : '🥉 BRONZE MEDAL'))
                    : null;
                this.callbacks.onFinishMatch?.('EVENT COMPLETE', `Cash Goal Reached: $${state.cash.toLocaleString()}!`, medal, true);
                return;
            }
        } else if (this.mode === 'story_escape') {
            if (pPos.distanceTo(this.escapePos) < 12 || pPos.z > this.world.halfWorld + 68) {
                const ch = STORY_CHAPTERS[this.storyIdx];
                const medal = this.elapsed <= ch.goldTime ? '🥇 GOLD MEDAL' : (this.elapsed <= ch.goldTime + 45 ? '🥈 SILVER MEDAL' : '🥉 BRONZE MEDAL');
                this.callbacks.onFinishMatch?.('EVENT COMPLETE', 'Chapter 5 Complete — You Escaped Corona Island!', medal, true);
                return;
            }
        }
    }

    _ord(n) {
        if (n === 1) return 'ST';
        if (n === 2) return 'ND';
        if (n === 3) return 'RD';
        return 'TH';
    }

    getObjectiveText(state) {
        if (this.raceCountdown > 0) {
            return `GET READY · STARTING IN ${Math.ceil(this.raceCountdown)}`;
        }
        if (this.mode === 'brawl') {
            return `BRAWL · ELIMINATE RIVALS (${this.kills}/${this.brawlTarget} KILLS)`;
        }
        if (this.mode === 'gang') {
            return `GANG WAR · BLUE ${this.blueKills}/${this.gangTarget} vs RED ${this.redKills}`;
        }
        if (this.mode === 'swag') {
            return this.hasSwag
                ? `💼 DELIVER BAG ${this.blueSwags + 1}/${this.swagTarget} TO BLUE BASE (+1 PT)`
                : `💼 BAG ${this.blueSwags + 1}/${this.swagTarget} · FOLLOW GPS TO RED BASE & STEAL BRIEFCASE`;
        }
        if (this.mode === 'kingpin') {
            return `KINGPIN · ZONE: ${this._hillStatus} (${Math.floor(this.kingpinPts)}/500)`;
        }
        if (this.mode === 'conquest') {
            const held = this.checkpoints.map((c, i) => `${['A', 'B', 'C'][i]}:${c.owner === 'blue' ? 'BLU' : (c.owner === 'red' ? 'RED' : '---')}`).join(' ');
            return `CONQUEST · ${held} (${Math.floor(this.conquestPts)}/500)`;
        }
        if (this.mode === 'race') {
            return `RACE ${this.playerPosition}${this._ord(this.playerPosition)}/${this.totalRacers} · LAP ${this.lap}/3`;
        }
        if (this.mode === 'sprint') {
            return `SPRINT ${this.playerPosition}${this._ord(this.playerPosition)}/${this.totalRacers} · GATE ${this.cpIdx + 1}/${Math.max(1, this.checkpoints.length)}`;
        }
        if (this.mode === 'knockout') {
            const danger = this.playerPosition === this.totalRacers && this.totalRacers > 1 ? ' · DANGER!' : '';
            return `KNOCKOUT ${this.playerPosition}${this._ord(this.playerPosition)}/${this.totalRacers} · ${Math.ceil(this.koTimer)}s${danger}`;
        }
        if (this.mode === 'rampage') {
            if (this.activeMission) {
                return `CONTRACT: ${this.activeMission.title} (${this.activeMission.prog}/${this.activeMission.goal}) · $${(state.cash || 0).toLocaleString()} / $${this.targetCash.toLocaleString()}`;
            }
            return `ANSWER PAYPHONES · $${(state.cash || 0).toLocaleString()} / $${this.targetCash.toLocaleString()}`;
        }
        if (this.mode === 'story_rc') {
            return `DESTROY CONVOY VANS WITH RC [R] OR C4: ${this.storyDestroyedCount}/${this.storyTargetCount}`;
        }
        if (this.mode === 'story_escape') {
            return 'GO SOUTH TO HARBOR DOCK · HIJACK BOAT & HIT EXTRACTION BUOY';
        }
        if (this.mode === 'story_boss') {
            return `DESTROY SYNDICATE TANKS: ${this.storyDestroyedCount}/${this.storyTargetCount}`;
        }
        return '';
    }

    getScoreboardHTML() {
        const row = (name, val, cls = '') =>
            `<div class="pb2-sb-row${cls ? ` ${cls}` : ''}"><span class="pb2-sb-name">${name}</span><span class="pb2-sb-score">${val}</span></div>`;

        if (this.mode === 'gang') {
            return row('You (Blue)', `${this.blueKills}/${this.gangTarget}`, 'is-player')
                + row('Red Gang', this.redKills);
        }
        if (this.mode === 'swag') {
            return row('You (Blue)', `${this.blueSwags}/${this.swagTarget} pts`, 'is-player')
                + row('Bag', this.hasSwag ? 'CARRYING' : 'RED BASE', this.hasSwag ? 'is-ally' : '');
        }
        if (this.mode === 'kingpin') {
            return row('You (Hill)', `${Math.floor(this.kingpinPts)}`, 'is-player')
                + row('Rivals', `${Math.floor(this.rivalKingpinPts)}`)
                + row('Goal', '500');
        }
        if (this.mode === 'conquest') {
            const labels = ['A', 'B', 'C'];
            const zoneRows = this.checkpoints.map((c, i) =>
                row(`Sector ${labels[i]}`, c.owner === 'blue' ? 'BLUE' : (c.owner === 'red' ? 'RED' : 'OPEN'), c.owner === 'blue' ? 'is-ally' : '')
            ).join('');
            return row('Blue Pts', `${Math.floor(this.conquestPts)}/500`, 'is-player')
                + row('Red Pts', `${Math.floor(this.redConquestPts)}`)
                + zoneRows;
        }
        if (this.mode === 'race' || this.mode === 'sprint') {
            return row(`Pos ${this.playerPosition}/${this.totalRacers}`, this.mode === 'race' ? `Lap ${this.lap}/3` : 'Sprint', 'is-player')
                + row('Gate', `${Math.min(this.cpIdx + 1, Math.max(1, this.checkpoints.length))}/${Math.max(1, this.checkpoints.length)}`);
        }
        if (this.mode === 'knockout') {
            return row(`Pos ${this.playerPosition}/${this.totalRacers}`, `${Math.ceil(this.koTimer)}s`, 'is-player')
                + row('Alive', `${this.totalRacers} cars`);
        }
        if (this.mode === 'story_rc') {
            return row('Convoys', `${this.storyDestroyedCount}/${this.storyTargetCount}`, 'is-player')
                + row('Cash', `$${(this._cachedCash || 0).toLocaleString()}`);
        }
        if (this.mode === 'story_escape') {
            return row('Target', 'Buoy', 'is-player')
                + row('Heat', 'CORONA');
        }
        if (this.mode === 'story_boss') {
            return row('Tanks', `${this.storyDestroyedCount}/${this.storyTargetCount}`, 'is-player')
                + row('Cash', `$${(this._cachedCash || 0).toLocaleString()}`);
        }
        if (this.mode === 'rampage' || this.category === 'story') {
            const cashStr = `$${(this._cachedCash || 0).toLocaleString()}`;
            return row('You', cashStr, 'is-player')
                + row('Goal', `$${this.targetCash.toLocaleString()}`);
        }

        // Brawl: vertical rival leaderboard with highlighted player row (target 15)
        const entries = [{ name: 'You', score: this.kills, label: `${this.kills}/${this.brawlTarget}`, isPlayer: true }];
        for (let i = 0; i < RIVAL_NAMES.length; i++) {
            const n = RIVAL_NAMES[i];
            const sc = this.rivalScores[n] || 0;
            entries.push({ name: n, score: sc, label: String(sc), isPlayer: false });
        }
        entries.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (a.isPlayer) return -1;
            if (b.isPlayer) return 1;
            return 0;
        });
        const maxRows = window.innerHeight <= 460 ? 8 : 11;
        let visible = entries.slice(0, maxRows);
        if (!visible.some(e => e.isPlayer)) {
            visible = visible.slice(0, maxRows - 1).concat(entries.find(e => e.isPlayer));
        }
        return visible.map(e => row(e.name, e.label, e.isPlayer ? 'is-player' : '')).join('');
    }
}
