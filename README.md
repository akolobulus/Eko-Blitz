# EKO BLITZ: STREET SYNDICATE

**Eko Blitz** *(full title: **Eko Blitz: Street Syndicate**)* is a 3D open-city arcade action, vehicular mayhem, and street-warfare game built with **Kotlin + Jetpack Compose (Android)** and a custom **Three.js WebGL** 3D engine.

**Created & Built by Akolo Bulus**

### Download and Play

- **Android:** [Download the latest APK](https://github.com/akolobulus/Eko-Blitz/releases/latest/download/eko-blitz-android.apk) (Android 7.0 or later).
- **iPhone and iPad:** [Play in Safari on GitHub Pages](https://akolobulus.github.io/Eko-Blitz/). iOS devices use the web version; this Android project does not produce an iOS IPA.
- **Web:** [Play on Vercel](https://ekoblitz.vercel.app/).

The Android APK is a free, debug-signed sideload build. Android may show a sideloading or Play Protect warning; no warning-free guarantee is possible. Each automated build uses a temporary debug key, so uninstall the previous build before installing an update. Internet access is needed to load Three.js. GitHub publishes the APK when a `v*` version tag is pushed.

### Member accounts and signup count

The Vercel web game uses Supabase Auth for email/password signup and sign-in. Supabase stores member accounts, and sessions persist in each browser; members can sign in from another device. The displayed total is registered Supabase Auth accounts, not currently online players. Email confirmation follows your Supabase Auth settings.

#### Supabase setup

1. **Create a Supabase project.** Go to [supabase.com](https://supabase.com/), sign in, and create a project. Save the database password somewhere secure; it is not needed in the game or Vercel.
2. **Create the member-count function.** In your Supabase project, open **SQL Editor → New query**. Open [`supabase/migrations/20261201000000_member_count.sql`](supabase/migrations/20261201000000_member_count.sql) in this repository, copy all its SQL into the editor, and click **Run**. This creates a function that exposes only the total member count; it does not expose member emails or account records.
3. **Copy the public project settings.** In Supabase, open **Project Settings → API** (or **API Keys**). Copy the **Project URL** and the **publishable/anon key**. In the Vercel dashboard, open the Eko Blitz project at **Settings → Environment Variables** and add:
   - `SUPABASE_URL` — the Supabase Project URL.
   - `SUPABASE_ANON_KEY` — the Supabase publishable key (or legacy anon key).

   Apply both variables to **Production**. These are public client settings. **Never add the Supabase `service_role` or secret key**; the website must only use the publishable/anon key.
4. **Allow the website URL for email confirmation.** In Supabase, open **Authentication → URL Configuration**. Set **Site URL** to `https://ekoblitz.vercel.app`. Add `https://ekoblitz.vercel.app/**` under **Redirect URLs**, then save. Keep email confirmation enabled if you want new members to verify their email before signing in.
5. **Redeploy the website.** In Vercel, open **Deployments**, select the latest production deployment, and choose **Redeploy** after adding the environment variables. The Supabase settings are inserted into the static site during its build; the current deployment will not pick them up until it is rebuilt.
6. **Test it.** Visit [ekoblitz.vercel.app](https://ekoblitz.vercel.app/), choose **JOIN / SIGN IN**, create an account with an email you can access, and follow the confirmation email if prompted. The registered-player count should update. Sign out and sign back in to verify the account persists.

Until Supabase is configured and the Vercel site redeployed, gameplay remains available but signup and the live count are unavailable. The displayed number is the total registered Supabase Auth accounts, **not** a count of players currently online.

---

## Table of Contents

1. [Overview](#overview)
2. [Game Modes (9 Core Modes)](#game-modes-9-core-modes)
3. [Story Mode (6 Chapters)](#story-mode-6-chapters)
4. [Campaign Mode (5 Episodes / 15 Events)](#campaign-mode-5-episodes--15-events)
5. [Cities & World Landmarks (13 Playable Cities)](#cities--world-landmarks-13-playable-cities)
6. [Vehicles & Garage (18 Drivable Rides)](#vehicles--garage-18-drivable-rides)
7. [Weapons & Tactical Arsenal (10 Weapons)](#weapons--tactical-arsenal-10-weapons)
8. [Police & SWAT Wanted System](#police--swat-wanted-system)
9. [Interactive Street Atlas, Radar & GPS](#interactive-street-atlas-radar--gps)
10. [Demo Showcase (Interactive Tour, Voiceover & Music)](#demo-showcase-interactive-tour-voiceover--music)
11. [Controls (Touch & Keyboard/Mouse)](#controls-touch--keyboardmouse)
12. [Graphics, Audio & Gameplay Settings](#graphics-audio--gameplay-settings)
13. [Technical Architecture](#technical-architecture)

---

## Overview

Drop into sprawling, sunlit, neon, snow-covered, desert, and coastal cities inspired by Lagos (Eko) and classic top-down/third-person urban mayhem sandboxes. Hijack any vehicle on the road, summon heavy armor or aircraft from your Garage, unleash 10 heavy weapons, outrun 4-Star SWAT roadblocks, ride or dodge autonomous Danfo buses, and fight through Story Chapters, 5 Syndicate Campaign Episodes, or custom Free-Roam and Arena skirmishes.

---

## Game Modes (9 Core Modes)

| Mode | Goal & Rules |
| :--- | :--- |
| **Brawl** | Free-for-all deathmatch against 16 named street rivals fighting each other and you simultaneously. Take cover (`C`), track rivals on radar/map, and reach **30 kills** within `15:00`. |
| **Gang Warfare** | Team battle pitting your **Blue Squad** against the **Red Syndicate**. Coordinate pushes with AI allies and reach **20 Blue kills** within `15:00`. |
| **Capture the Swag** | Start at Blue Base, follow your GPS route across town to Red Base, steal the **Golden Briefcase**, and bring it safely back to Blue Base **3 times** (1 briefcase at a time) while Red interceptors hunt you down. |
| **Kingpin** | King-of-the-Hill showdown over a central glowing Hill Zone. Standing solo awards **2x points** (Cyan ring); contested zones turn Amber until cleared. First to **500 points** wins. |
| **Conquest** | Sector-control tug-of-war across **Sectors A, B, and C**. Hold multiple zones simultaneously with Blue Squad to multiply point gain and hit **500 points** before Red. |
| **Race** | 3-lap high-speed street circuit against 5 rival drivers through glowing Cyan checkpoint gates. Wait for the `3-2-1-GO` light and finish 1st within `15:00`. |
| **Sprint** | Flat-out point-to-point street dash across city districts and bridges to the final finish gate ahead of rival racers. |
| **Knockout** | Sudden-death survival race: every **15 seconds**, the last-place driver detonates. Outlast all 5 rival racers to take the win. |
| **Rampage** | Answer ringing **Blue Payphones** around the city to trigger high-paying destruction/hit contracts and reach **$1,500,000** in chaos cash within `15:00`. |

All modes also support **Freeroam / Sandbox** exploration and city-wide chaos with live police escalation.

---

## Story Mode (6 Chapters)

| Chapter | Title | City | Mode / Twist | Objective |
| :--- | :--- | :--- | :--- | :--- |
| **Chapter 1** | **Ready Or Not** | Freedom City | Rampage | Answer ringing payphones and hit **$1,200,000** in chaos contracts. |
| **Chapter 2** | **Bridge Run** | Lagos (Eko) | Sprint | Burn rubber across Marina Rd & Third Mainland Bridge to beat rivals to Victoria Island. |
| **Chapter 3** | **Vault Heist** | House Park | Capture the Swag | Infiltrate Red Base and deliver **3 Golden Briefcases** (1 at a time) back to Blue Base. |
| **Chapter 4** | **Remote Syndicate** | Destra City | Story RC Ambush | Track and destroy **4 armored Syndicate Convoy Vans** using RC Bomb Cars (`R`), Remote C4 (`9`), or Rockets (`8`). |
| **Chapter 5** | **Corona Breakout** | Corona City | Story Escape | Break out of Corona Prison under **4-Star SWAT heat**, fight to South Harbor Dock, hijack the Speedboat, and hit the Extraction Buoy. |
| **Chapter 6** | **Iron Avalanche** | The Big Freeze | Story Boss | Hijack an allied Military Tank or fire Rockets to destroy **4 Syndicate Heavy Tanks** locking down the city. |

---

## Campaign Mode (5 Episodes / 15 Events)

Progress through 5 escalating Syndicate ranks, each featuring 3 curated events:

1. **Episode I: Crook (`ROOKIE`)**
   - *Getaway Dash* — Sprint in Freedom City
   - *Backalley Brawl* — Brawl in House Park
   - *River Heist* — Capture the Swag in Allegro City
2. **Episode II: Hit Man (`ENFORCER`)**
   - *Payphone Contracts* — Rampage in Destra City ($1.5M target)
   - *Sudden Death Circuit* — Knockout in House Park
   - *Canal Ambush* — Gang Warfare in Urban Shore
3. **Episode III: Goodfella (`MADE MAN`)**
   - *Neon Turf Control* — Conquest in Metropolis
   - *Frozen Lake GP* — 3-Lap Race in Los Francos City
   - *Prison Yard King* — Kingpin in Corona City
4. **Episode IV: Yakuza (`SYNDICATE`)**
   - *Cyber Briefcase* — Capture the Swag in Metropolis
   - *Island Elimination* — Knockout in Isla Nublar
   - *Winter Showdown* — Gang Warfare in D-Town
5. **Episode V: Vigilante (`OVERLORD`)**
   - *Outpost Defense* — Kingpin in Desert Outpost
   - *Lagos Bridge Fury* — 3-Lap Race in Lagos (Eko)
   - *Total Annihilation* — 30-Kill Brawl in The Big Freeze

---

## Cities & World Landmarks (13 Playable Cities)

Every city features procedural building facades (glass curtain walls, brutalist Marina fins, framed windows), traffic, named districts, and weather/lighting themes:

1. **Lagos (Eko)** — Flagship sunlit coastal hub featuring **Lagos Lagoon**, **Third Mainland Bridge**, **NECOM House**, **National Theatre**, Eko Blitz billboards, and **autonomous yellow Danfo buses** serving marked transit stops.
2. **Freedom City** — Sunlit metropolis showcasing **TBS Independence Arch**, **National Mosque**, **Zuma Rock**, and Danfo transit lines.
3. **Allegro City** — Split East/West by a wide river crossed by cable-stayed bridges and offshore speedboats.
4. **Corona City** — Ocean island city centered around a fortified penitentiary and South Harbor Dock.
5. **Destra City** — Dense high-rise skyline packed with heavy traffic, convoy avenues, and tight alleys.
6. **Metropolis** — Bright daylight neon-trimmed cyberpunk cityscape with glowing towers and overhead billboards.
7. **The Big Freeze** — Sunlit snow-blanketed metropolis built for winter tank warfare and long-range firefights.
8. **Los Francos City** — Wintry daylight city with a driveable frozen central lake and sweeping racing boulevards.
9. **D-Town** — Crisp daylight winter industrial town built for squad ambushes.
10. **Urban Shore** — Sunlit canal city laced with waterways and urban bridges.
11. **House Park** — Fast outer-ring highway racing circuit wrapping suburban blocks.
12. **Desert Outpost** — Arid sunlit military desert compound with sand dunes and heavy armor.
13. **Isla Nublar** — Tropical island city ringed by turquoise ocean and coastal circuits.

---

## Vehicles & Garage (18 Drivable Rides)

Press **`B`** (or tap **Garage**) to spawn any ride on demand, or press **`F` / `E`** to hijack any traffic car on the street:

| Category | Vehicles |
| :--- | :--- |
| **Lagos Transit & Utility** | **Lagos Danfo Bus**, **BRT Transit Bus**, **Metro Taxi**, **Ranger Pickup**, **Ice Cream Van**, **Hauler Semi Truck** |
| **Street & Luxury** | **Fjord Sedan**, **Pug GTI**, **Stretch Limo** |
| **Sports & Hypercars** | **Vapour GT**, **X550R Hypercar**, **Rocket Car** *(94 top speed + nitro boost)* |
| **Police & Tactical** | **Cop Interceptor**, **Armored SWAT Van** *(ram bar)*, **Military Tank** *(main cannon + heavy armor)* |
| **Air, Marine & Remote** | **Attack Helicopter** *(full vertical flight)*, **Offshore Speedboat** *(water physics)*, **RC Bomb Car** *(remote-driven explosive via `R` + `G`)* |

---

## Weapons & Tactical Arsenal (10 Weapons)

Cycle with **`1`–`0`**, mouse wheel, or the HUD weapon bar:

| Slot | Weapon | Type & Role |
| :---: | :--- | :--- |
| **1** | **Combat Knife** | High-impact close-quarters melee (`55` dmg) |
| **2** | **9mm Pistol** | Accurate semi-auto sidearm (`96m` range) |
| **3** | **Combat Shotgun** | Heavy close-range pellet spread with knockback |
| **4** | **M134 Minigun** | Rapid-fire automatic rotary suppression |
| **5** | **Flamethrower** | Continuous close-range thermal stream |
| **6** | **Plasma Laser** | High-velocity precision energy beam (`145m` range) |
| **7** | **Frag Grenades** | Arced explosive grenades (`185` blast dmg) |
| **8** | **Rocket Launcher** | Heavy anti-armor & anti-helicopter rockets (`230` dmg) |
| **9** | **Remote C4 Bomb** | Sticky satchel charges detonated remotely via **`G`** / Right-Click / Detonate button |
| **0** | **Auto Sentry Turret** | Deployable autonomous defense turret covering zones or chokepoints |

---

## Police & SWAT Wanted System

Causing mayhem, hijacking law enforcement vehicles, or attacking targets escalates your **Wanted Stars**:

- **1–2 Stars**: Patrol **Cop Interceptors** pursue and box in your vehicle.
- **3–4+ Stars**: **Armored SWAT Vans**, roadblocks, heavy tactical units, and flashing sirens deploy across intersections until you break line-of-sight or clear your heat.
- **Siren Toggle (`K`)**: Trigger police/emergency lights and sirens while driving law-enforcement rides.

---

## Interactive Street Atlas, Radar & GPS

- **Circular HUD Radar**: Shows live team dots, Swag briefcases, Danfo buses, racing gates, police, and named Brawl rivals.
- **Full City Street Atlas (`M` / tap Radar)**: Opens an interactive pan-and-zoom map showing street grids, water, landmarks, bases, active objectives, and dynamic **GPS routing**. Click/tap locations on the Atlas to inspect coordinates or **Teleport** during sandbox exploration.

---

## Demo Showcase (Interactive Tour, Voiceover & Music)

Accessible directly from the main menu (**Watch Demo**):

- **Opening Sequence**: Opens with a cinematic **Lagos Bridge** 3D flyover, transitions into **BUILT BY AKOLO BULUS**, and reveals **EKO BLITZ: STREET SYNDICATE**.
- **9 Live Animated Segments**: Automatically pilots vehicles, helicopters, tanks, and on-foot gunfights across 9 mode/city showcases (*Capture the Swag in Lagos*, *Street Brawl in Freedom City*, *Circuit Race in House Park*, *Gang Warfare in Destra City*, *Conquest in Allegro City*, *Kingpin in Metropolis*, *Winter Sprint in Los Francos*, *Knockout at Desert Outpost*, and *Rampage Chaos on Corona Island*).
- **Voice Guide & Music**: Narrated by an African male Android `TextToSpeech` voice explaining each mode's rules and objectives, backed by an original synthesized Nigerian Afrobeats **"Vibes"** groove (Web Audio API), seamless kinetic non-black transitions, and unobtrusive top-edge status notifications.
- **Take Over Anytime**: Touch or press movement/fire controls during the demo to temporarily take manual control, or press **Back** to return cleanly to the main menu.

---

## Controls (Touch & Keyboard/Mouse)

### Mobile / Touch Controls
- **On Foot**: Left floating virtual analog joystick (move), right drag (camera look), **Fire Reticle**, **Jump**, **Sprint**, **Enter/Exit Vehicle**, **Take Cover**, **Detonate C4**, **RC Car**, and **Garage**.
- **Driving / Helicopter**: Left **Steer Left / Right** chevrons, right **Gas / Brake-Reverse** pedals, **Boost**, **Ascend / Descend** (Helicopter), **Fire / Cannon**, and **Exit**.
- **Hardware Back Button**: Steps cleanly out of Demo, Pause, Atlas, or Garage dialogs back to the main menu.

### Keyboard & Mouse
| Input | Action |
| :--- | :--- |
| **`W A S D` / Arrow Keys** | Move / Drive / Steer |
| **Mouse Drag** | Rotate 3rd-person camera |
| **Left Click / `Ctrl`** | Fire weapon / Tank cannon / Heli guns |
| **Right Click / `G`** | Detonate planted C4 or RC Bomb Car |
| **`Space`** | Jump / Handbrake & Drift |
| **`Shift`** | Sprint / Vehicle Nitro Boost |
| **`C`** | Take Cover (40% damage reduction near walls/cars) |
| **`F` / `E`** | Enter / Hijack / Exit nearest vehicle |
| **`1`–`0` / Mouse Wheel** | Switch weapons (`1`–`0`) |
| **`R`** | Deploy RC Bomb Car |
| **`B`** | Open Garage & Spawn Vehicle |
| **`M`** | Open Full City Street Atlas |
| **`Z` / `H` / `K` / `N`** | Camera Zoom / Toggle HUD / Police Siren / Mute Audio |
| **`Esc` / `P`** | Pause / Settings |

---

## Graphics, Audio & Gameplay Settings

Configurable in-game via the **Pause / Settings** menu:
- **Graphics Quality**: `Low`, `Medium`, `High` (controls pixel ratio, shadows, and visual effects).
- **Audio Controls**: Independent Music (Nigerian Afrobeats synth groove) and SFX toggles plus master mute (`N`).
- **Touch Controls**: `Auto`, `Always On`, or `Off`.

---

## Technical Architecture

- **Android Host (`Kotlin` / `Jetpack Compose`)**:
  - `MainActivity.kt` hosts a full-screen, edge-to-edge hardware-accelerated `WebView` (`EkoBlitzWebViewScreen`) serving bundled assets via `WebViewAssetLoader` (`https://appassets.androidplatform.net/`).
  - Implements a native **`AndroidVoice` JavaScriptInterface** backed by Android `TextToSpeech` with African male locale selection (`en-NG`, `en-KE`, `en-GH`, `en-ZA`, male pitch/rate tuning) and lifecycle-safe audio/WebView pause & back-navigation handling.
- **3D WebGL Engine (`Three.js r160`)**:
  - `src/main.js` — Core game loop, camera rig, Demo Showcase director, story/campaign/custom orchestration, HUD syncing.
  - `src/world.js` — Procedural 13-city builder, PBR-textured buildings, bridges, frozen lakes, water, Danfo transit stops, and landmarks.
  - `src/vehicles.js` — 18 extruded 3D vehicle models, arcade suspension/drift physics, boats, helicopters, tanks, and autonomous traffic/Danfo buses.
  - `src/combat.js` — Object-pooled bullets/rockets/lasers/flames/explosions, AI gang squads, Brawl rivals, 4-Star SWAT escalation, C4, and Sentry Turrets.
  - `src/modes.js` — Rulesets and AI logic for all 9 core modes, 6 Story chapters, and 15 Campaign events.
  - `src/map.js` — Circular radar renderer, full interactive Street Atlas, and A*/street-grid GPS pathfinding.
  - `src/audio.js` — Procedural Web Audio API synthesizer for weapons, engines, sirens, and the Nigerian Afrobeats "Vibes" soundtrack.
  - `src/controls.js` & `src/ui.js` — Adaptive touch + keyboard/mouse input manager and Tactical HUD/menus.
