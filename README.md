# 🌊 DEEP SEA CITY

> *"The ocean remembers what humanity forgot."*

**A profession-based AI RPG thriller set 12km beneath the Pacific Ocean. Year: 2287.**

---

## 🎮 How to Play

1. **Open `index.html`** in any modern browser (Chrome, Firefox, Edge)
2. No installation. No build step. No dependencies. Just open and play.
3. **Select your profession** — each reveals a different piece of the truth
4. **Use your abilities** to investigate the anomalies in Nereus City
5. **Navigate districts** to uncover clues and talk to NPCs
6. **Watch the clock** — time passes in real-time (1 min = 3 in-game hours)

---

## 🕐 Time System

| Real Time | In-Game Time |
|---|---|
| 1 second | 3 in-game minutes |
| 1 minute | 3 in-game hours |
| 8 minutes | 1 full in-game day |
| ~67 minutes | Full story playthrough |

The city has a live **day/night cycle** that affects NPC behavior, lighting, and horror escalation.

**Story acts unlock at:**
- Act 1 → Start (Arrival)
- Act 2 → 24 in-game hours (~8 real minutes)
- Act 3 → 72 in-game hours (~24 real minutes)
- Act 4 → 144 in-game hours (~48 real minutes)
- Final Choice → 200 in-game hours (~67 real minutes)

---

## 👤 Professions

| Profession | Character | Unique Angle |
|---|---|---|
| 🧠 Chief Psychiatrist | Dr. Mira Okafor | Patient interviews, mental profiles, collective consciousness |
| 🏥 Trauma Surgeon | Dr. Remy Vasquez | Neural anomalies, impossible biology in living tissue |
| 🐙 Deep-Sea Biologist | Dr. Aiko Tanaka | Migration patterns, specimen intelligence, ocean signals |
| ⚙️ Structural Engineer | Kai Adebayo | Shifting walls, blueprint mismatches, hidden sub-levels |
| 🔍 Security Investigator | Agent Soren Callum | Disappearances, surveillance gaps, restricted access |
| 📡 Signals Analyst | Yuna Park | Signal decoding, pattern recognition, first contact |

---

## 🗺️ City Districts

| Level | District | Status |
|---|---|---|
| 1 | Administration Dome | Open |
| 2 | Medical Sector | Open |
| 3 | Research Laboratories | Open |
| 4 | Residential Sector | Open |
| 5 | Industrial Zone | Open |
| 6 | Deep Observatory | Open |
| 7 | Trench Access Facility | Open |
| 8 | **RESTRICTED** | Unlocks Act 3 |
| 9 | **Ancient City** | Unlocks Act 4 |

---

## 📖 The Story (No Spoilers)

**Act 1 — The Signal**
Life in Nereus is normal. Until a listening station detects something from below the ocean floor.

**Act 2 — The Descent**
Something is found that shouldn't exist. A decision must be made.

**Act 3 — The Ancient City**
The truth is older than humanity itself.

**Act 4 — The Entity**
Not alien. Not a machine. Something that has been here since before we had language.

**The Choice**
Resist. Join. Control. Conceal. Or discover something nobody expected.

---

## 🔚 Endings

- **The Silence** — Destroy the signal. Humanity survives, unchanged.
- **The Ocean Dream** — Accept connection. Individuality ends.
- **The Shepherd** — Become the bridge between two forms of existence.
- **The Delay** — Seal it away. Someone else will deal with it.
- **🔒 The Loop** *(secret)* — Only achievable through specific choices. Requires: decoding all signals, cross-referencing data, trusting the signal.

---

## 🗂️ File Structure

```
DeepSeaCity/
├── index.html          ← Open this
├── css/
│   ├── style.css       ← Core design system
│   ├── hud.css         ← HUD and game UI
│   └── screens.css     ← Splash, intro, profession, ending screens
├── js/
│   ├── main.js         ← Boot, canvas, effects
│   ├── engine.js       ← Game orchestrator
│   ├── time.js         ← Time/day-night system
│   ├── story.js        ← Acts, chapters, flags, endings
│   ├── professions.js  ← 6 professions + abilities
│   ├── ai.js           ← AI dialogue system
│   └── world.js        ← Districts, NPCs, navigation
└── README.md
```

---

## 💾 Save System

Your progress is automatically saved to `localStorage`. To start a new game, click **"NEW DIVE"** from the ending screen.

---

## 🖥️ Browser Requirements

- Chrome 90+ (recommended)
- Firefox 88+
- Edge 90+
- **WebGL and Canvas** must be enabled
- Internet connection required for Google Fonts (works offline with fallback fonts)

---

## 📤 GitHub Deployment

This project requires **zero build steps**.

```bash
git init
git add .
git commit -m "feat: initial release — Deep Sea City v1.0"
git remote add origin https://github.com/yourusername/deep-sea-city.git
git push -u origin main
```

For GitHub Pages:
- Go to **Settings → Pages**
- Source: **Deploy from branch: main**
- It will be live at `https://yourusername.github.io/deep-sea-city/`

---

## 🌊 Credits

**Deep Sea City** — A narrative RPG concept brought to life.

*The ocean has always been patient.*

---

*Version 1.0 · 2287 A.D. · Nereus Station · Pacific Floor · 12,000m*
