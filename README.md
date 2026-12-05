<div align="center">

# 🎮 RETRO STRIKE

<!-- shot:start -->

![Screenshot](docs/shot.png)

<!-- shot:end -->

**A complete retro-styled third-person shooter that lives inside a single HTML file — no engine, no build step, no dependencies.**

[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/License-PolyForm_Noncommercial_1.0.0-3DA639.svg?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.4.6-ff8a00.svg?style=flat-square)](CHANGELOG.md)
[![Dependencies](https://img.shields.io/badge/dependencies-0-4ade80.svg?style=flat-square)](#-tech)
[![Stars](https://img.shields.io/github/stars/drsamonline/retro-strike?style=flat-square&logo=github)](https://github.com/drsamonline/retro-strike/stargazers)
[![Forks](https://img.shields.io/github/forks/drsamonline/retro-strike?style=flat-square&logo=github)](https://github.com/drsamonline/retro-strike/network/members)
[![Last commit](https://img.shields.io/github/last-commit/drsamonline/retro-strike?style=flat-square&logo=github)](https://github.com/drsamonline/retro-strike/commits)

### [🏠 Landing page](https://drsamonline.github.io/retro-strike/) &nbsp;·&nbsp; [▶️ Play the live demo](https://drsamonline.github.io/retro-strike/play/) &nbsp;·&nbsp; [📦 Source](https://github.com/drsamonline/retro-strike) &nbsp;·&nbsp; [🧭 All projects](https://drsamonline.github.io/)

**Download:** [Windows (.exe)](https://github.com/drsamonline/retro-strike/releases/latest/download/retro-strike-portable.exe) &nbsp;·&nbsp; [Android (.apk)](https://github.com/drsamonline/retro-strike/releases/latest/download/retro-strike.apk)

<sub>A custom software 3D renderer, a live chiptune synth and procedural arenas — all in one document.</sub>

</div>

---

<div align="center">

<img src="assets/banner.png" alt="RETRO STRIKE — retro 3rd-person shooter" width="860">

[![Release size](https://img.shields.io/badge/minified-110%20KB-e879f9.svg?style=flat-square)](dist/retro-strike.min.html)
[![Made with JavaScript](https://img.shields.io/badge/JavaScript-f7df1e.svg?style=flat-square&logo=javascript&logoColor=black)](#-tech)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26.svg?style=flat-square&logo=html5&logoColor=white)](#-tech)
[![Platform](https://img.shields.io/badge/platform-desktop%20%7C%20mobile%20%7C%20gamepad-38bdf8.svg?style=flat-square)](#-controls)
[![Offline](https://img.shields.io/badge/works-offline-94a3b8.svg?style=flat-square)](#-quick-start)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-fb923c.svg?style=flat-square)](#-contributing)

<!-- Dynamic badges — replace drsamonline/retro-strike with your GitHub username + repo name -->
[![Issues](https://img.shields.io/github/issues/drsamonline/retro-strike?style=flat-square&logo=github)](https://github.com/drsamonline/retro-strike/issues)

### [▶️ &nbsp;PLAY IN YOUR BROWSER](https://drsamonline.github.io/retro-strike/play/)

<sub>Point the two links above at your own repo — see <a href="#-publishing">Publishing</a>.</sub>

</div>

---

## 📖 Table of contents

- [✨ Features](#-features)
- [📸 Screenshots](#-screenshots)
- [🎮 Controls](#-controls)
- [🚀 Quick start](#-quick-start)
- [📦 Project structure](#-project-structure)
- [🛠️ Tech](#-tech)
- [⚡ Performance](#-performance)
- [🚢 Publishing](#-publishing)
- [🗺️ Roadmap](#-roadmap)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

---

## ✨ Features

| | |
|---|---|
| 🔫 **4 weapons** | Blaster, Spread (5 pellets), Rifle (full-auto), Beam (piercing) — each with a 3-tier upgrade path |
| 👾 **9 enemy types** | Grunt, Runner, Tank, Splitter, Kamikaze, Shield-bearer, **Sniper** (telegraphed long-range shot) and **Healer** (pulses health to allies), plus elite/gold variants |
| 👹 **Two bosses** | Every 5th wave, with an enraged second phase — the **Summoner** calls in reinforcements |
| 🌍 **Procedural arenas** | Seeded xorshift generator with flood-fill reachability, plazas, lava & ice biomes |
| 🗺️ **12-level campaign** | Hand-crafted layouts with objective variety (survive, find chests, defeat bosses) |
| 🎲 **Custom seeds** | Type a seed on the title screen to replay or share any arena |
| 📖 **Bestiary** | An in-game codex of all 11 enemies and bosses, with stats and tactics |
| 🎮 **Controller remapping** | Rebind fire / swap / throw / pause to any gamepad button |
| 👁️ **Colour-vision palettes** | Red-green and blue-yellow safe enemy palettes |
| 🖥️ **Variable arena size** | Standard / Large / Huge (48 / 64 / 80 tiles) |
| ♿ **Adjustable HUD** | Three HUD scales, plus FOV, crosshair, sensitivity, aim assist and more |
| 📅 **Daily Challenge** | A fresh date-seeded arena every day — and the same mutators, enemy types, elite rolls, wave objectives and **enemy spawn positions** on the same waves for everyone, with its own best-score tracking and a ghost replay that only replays the run it was recorded in |
| 👻 **Ghost replay** | Race the spectre of your best run on the same seed |
| 💣 **Throwables** | Grenades, proximity mines and cluster bombs, plus melee and a dash |
| 🛒 **Between-wave shop** | 10 items: medkits, shields, ammo, throwables, weapon upgrades, drone companion |
| 🎛️ **5 wave mutators** | Pea-soup Fog, Swarm, Speed Freaks, Bounty Hunt, Blackout |
| 🌗 **Living world** | Day/night cycle, rain, lightning, glowing lamps, CRT scanlines |
| 🏆 **Progression** | 14 achievements, lifetime stats, hi-score and a top-10 leaderboard |
| 💾 **Persistence** | Auto-save & continue, settings, achievements and scores in `localStorage` |
| 📸 **Photo mode** | Free-orbit camera + one-click PNG score card |
| ♿ **Accessibility** | Big buttons, left-handed layout, large HUD, FOV/sensitivity/crosshair/aim-assist options |
| 🕹️ **Three input schemes** | Keyboard + mouse (pointer lock), touch (dual-stick), and gamepad |

> 🧩 **Everything is one file.** Open `dist/retro-strike.min.html` and you are playing — no server, no install, no network.

---

## 📸 Screenshots

<div align="center">

| 📖 Bestiary (codex) | 🎮 Controller remapping |
|:---:|:---:|
| ![Bestiary](assets/screenshots/14-bestiary.png) | ![Controller](assets/screenshots/15-controller.png) |
| 🎯 Sniper (telegraphs its shot) | 💚 Healer (pulses health to allies) |
| ![Sniper](assets/screenshots/11-sniper.png) | ![Healer](assets/screenshots/12-healer.png) |
| 👹 Summoner boss | 👁️ Colour-vision safe palettes |
| ![Summoner](assets/screenshots/13-summoner.png) | ![Colour vision](assets/screenshots/16-colourblind.png) |
| 🎮 Combat | 👹 Boss fight |
| ![Combat](assets/screenshots/02-arena.png) | ![Boss](assets/screenshots/03-boss.png) |
| 🛒 Between-wave shop | 🗺️ Campaign |
| ![Shop](assets/screenshots/04-shop.png) | ![Campaign](assets/screenshots/05-campaign.png) |
| 🖥️ Huge HUD scale | 🌙 Night, rain & lightning |
| ![Huge HUD](assets/screenshots/18-hudscale.png) | ![Night](assets/screenshots/08-night.png) |
| ⚙️ Settings | 🏆 Leaderboard |
| ![Settings](assets/screenshots/06-settings.png) | ![Leaderboard](assets/screenshots/07-leaderboard.png) |

<sub>Captured from the live game — the real 320×200 software renderer, 4× nearest-neighbour upscale.</sub>

</div>

---

## 🎮 Controls

<details open>
<summary><b>⌨️ Keyboard &amp; Mouse</b></summary>

| Action | Key |
|---|---|
| Move | `W` `A` `S` `D` |
| Turn | `←` `→` *(or mouse)* |
| Fire | `Space` *(or left mouse)* |
| Sprint | `Shift` |
| Weapon select | `1` `2` `3` `4` |
| Cycle weapon | `X` |
| Grenade / Mine / Cluster | `G` / `B` / `H` |
| Cycle throwable | `T` |
| Melee | `V` |
| Dash | `C` |
| Pause | `Esc` / `P` |
| Mute | `M` |
| Shop (intermission) | `Tab`, buy with `1`–`0` |

</details>

<details>
<summary><b>📱 Touch</b></summary>

- **Left thumb** — virtual joystick to move (push to the edge to sprint)
- **Right thumb** — drag to aim/turn
- **FIRE** button — bottom-right
- **SWAP / NADE / DASH / MEL** — button cluster *(long-press NADE to cycle throwables)*
- **⛶** — fullscreen &nbsp;·&nbsp; tap the top of the screen in Photo Mode to exit

</details>

<details>
<summary><b>🎮 Gamepad</b></summary>

| Action | Button |
|---|---|
| Move / Turn | Left stick / Right stick |
| Fire | RT / RB |
| Swap weapon | LB |
| Throw | X |
| Pause | Start |
| Menus | D-pad + A / B |

</details>

Full reference: [`docs/CONTROLS.md`](docs/CONTROLS.md)

---

## 🚀 Quick start

**Play it now** — open the release file in any modern browser:

```bash
# clone
git clone https://github.com/drsamonline/retro-strike.git
cd REPO

# just open the playable build…
open dist/retro-strike.min.html      # macOS
xdg-open dist/retro-strike.min.html  # Linux
start dist\retro-strike.min.html     # Windows
```

Prefer a local server (needed only for the fullscreen button on some browsers):

```bash
python3 -m http.server 8080
# then visit http://localhost:8080/dist/retro-strike.min.html
```

**Edit the game** — the readable source lives in [`src/retro-strike.html`](src/retro-strike.html). Change it, then rebuild the release:

```bash
npm install     # installs terser (the only dev dependency)
npm run build   # src/retro-strike.html -> dist/retro-strike.min.html
```

---

## 📦 Project structure

```
retro-strike/
├── src/retro-strike.html        # 📜 readable, commented source (edit this)
├── dist/retro-strike.min.html   # 🎮 minified, playable release (~110 KB)
├── tools/build.mjs              # 🔧 minifier (extracts + compresses src -> dist)
├── assets/                      # 🎨 banner, logo, social preview, screenshots
├── docs/                        # 📚 architecture, controls, performance, audit
├── .github/                     # ⚙️ Pages workflow, issue & PR templates
├── package.json                 # 📦 build script (dev-only)
├── CHANGELOG.md · CONTRIBUTING.md · CODE_OF_CONDUCT.md · SECURITY.md
└── LICENSE
```

**Source vs release:** `src/` is the human-readable single file you edit; `dist/` is the same game compressed for shipping. The GitHub Pages workflow publishes `dist/` so the repo is instantly playable online.

---

## 🛠️ Tech

Built from scratch with **zero runtime dependencies** — only web-platform APIs:

- **Renderer** — a hand-written software rasteriser on **Canvas 2D**: per-face camera-space projection, near-plane clipping and a painter's-algorithm depth sort. Sprites are cached to offscreen canvases and blitted in one `drawImage`.
- **Audio** — procedural **chiptune** (bass + arpeggio) and all SFX synthesised live from `OscillatorNode` / noise buffers via the **Web Audio API**.
- **World** — a seeded **xorshift PRNG** for reproducible arenas, flood-fill reachability so nothing spawns in a sealed room, and biome quadrants (default / ice / lava).
- **Persistence** — settings, stats, achievements, leaderboard, campaign progress, run save and ghost replay in **`localStorage`** (every access guarded).
- **Input** — Pointer Lock for mouse aim, multi-touch with a virtual joystick, and the Gamepad API.

---

## ⚡ Performance

The game targets a smooth **~60 FPS** on modest hardware and caps its frame rate so high-refresh displays stay cool.

| Optimisation | Effect |
|---|---|
| Precomputed wall/lava cell lists | Minimap no longer rescans the 48×48 grid twice per frame |
| Quantised fog-colour cache | Avoids ~700 string builds per frame |
| Cached sprite atlases | One `drawImage` per sprite instead of per-pixel fills |
| Distance-culled particles/bullets | Fewer short-lived objects and closures per frame |
| Hoisted palettes & sort comparators | Removes per-frame allocations |
| `dt` clamp + FPS cap | Stable physics on any refresh rate |

See [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md) for the measured before/after.

---

## 🚢 Publishing

1. **Create the repo** and push:

   ```bash
   git init
   git add .
   git commit -m "Initial commit — RETRO STRIKE v1.1.0"
   git branch -M main
   git remote add origin https://github.com/drsamonline/retro-strike.git
   git push -u origin main
   ```

2. **Make the badges yours** — find-and-replace every `drsamonline/retro-strike` in `README.md` with your GitHub username and repo name (the banner, star/issue badges and the **▶️ Play** link all use it).

3. **Turn on the live demo** — go to **Settings → Pages → Build and deployment → Source: Deploy from a branch**, then pick the `main` branch and the `/docs` folder. The site is served from the `docs/` folder on `main` via the legacy Pages build and is published at `https://drsamonline.github.io/retro-strike/`.

4. **Cut a release** — create a tag and attach `dist/retro-strike.min.html` as the release asset so players can download a single file:

   ```bash
   git tag -a v1.1.0 -m "RETRO STRIKE v1.1.0"
   git push origin v1.1.0
   ```

5. *(Optional)* **Social preview** — upload `assets/social-preview.png` under **Settings → General → Social preview**.

---

## 🗺️ Roadmap

> 🧍 **Single-player only — permanently.** RETRO STRIKE has no servers, accounts, matchmaking or networking of any kind, and none are planned. Every item below runs entirely in your browser.

**✅ Shipped**

- [x] **v1.3.0** — new enemy archetypes (**Sniper**, **Healer**), a second boss (**Summoner**), and **custom arena seeds**
- [x] **v1.4.0** — **12 campaign levels** (4 new chapters), **Bestiary** codex, **controller remapping**, **colour-vision palettes**, **3-step HUD scale**, and **variable arena size** (48 / 64 / 80)

**💡 Ideas (all client-side)**

- [x] **v1.4.2** — the **daily mutator schedule**: the day's mutators are derived from the day, so every player meets the same modifier on the same wave
- [x] **v1.4.3** — the **whole daily wave is seeded**: enemy types, elite rolls, the wave objective and the speed/flawless bonus come from the day too, so two players on one day fight the same waves
- [x] **v1.4.4** — the **same arena, not just the same waves**: enemy spawn positions come from the day instead of the world-gen stream, so two players on one day meet the same enemies from the same sides; and a ghost replay now has to belong to the run it is replayed in
- [x] **v1.4.5–v1.4.7** — the ghost replay shows the fight it was recorded in: the wave's **spawns** are recorded and replayed on the same 0.4s clock, each enemy keeps a **track** so it moves, and each one **leaves the field at its own death** instead of six seconds after it was born
- [x] **v1.4.8** — the replay's **cast is the cast you faced**: each recorded enemy is drawn in its type's colour and size instead of one flat grey square, from the same `enemyColor()` table the death burst and the minimap now share (which also ends a boss bursting green and a summoner bursting purple)
- [ ] A weekly challenge (seven days, one scoreboard)
- [ ] Weapon mastery perks
- [ ] An endless "boss rush" mode
- [ ] Replay export — share a run as a file

> The old "optional WebGL renderer" idea is **dropped**: the software renderer already handles the largest arena size comfortably, so a second renderer would add a lot of complexity for no real gain. Large arenas are now a built-in setting instead.

Have an idea? [Open a feature request](issues/new?template=feature_request.md).

---

## 🤝 Contributing

Contributions are welcome — bug reports, balance tweaks, new content. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) and the [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) first.

Found a security issue? See [`SECURITY.md`](SECURITY.md).

---

## 📄 License

Released under the **PolyForm Noncommercial License 1.0.0** — see [`LICENSE`](LICENSE).

<sub>Art, code and sound are original to this project. Built as a single-file web game; not affiliated with any commercial title.</sub>

<!-- support:sweep -->
## Support

| | |
|---|---|
| UPI (India) | `drsohilboi@ybl` — payee Dr Sohil Momin, open amount, or scan [the QR](docs/assets/upi-qr.svg) |
| GitHub Sponsors | [github.com/sponsors/drsamonline](https://github.com/sponsors/drsamonline) |
| Ko-fi | [ko-fi.com/matneo](https://ko-fi.com/matneo) |
| PayPal | [paypal.me/drsohilmomin](https://paypal.me/drsohilmomin?locale.x=en_GB&country.x=IN) |
| My books | [Amazon author store](https://www.amazon.com/stores/author/B08ZT331LY/allbooks?ccs_id=aed72b9f-71d9-41dc-adee-e9368a317acc) |
| More apps | [drsamonline.github.io](https://drsamonline.github.io/) |
| Email | [sohilmomin2000@gmail.com](mailto:sohilmomin2000@gmail.com) |
