/**
 * DEEP SEA CITY — Main Game Engine
 * Orchestrates all systems, manages game state, renders UI
 */

const GameEngine = (() => {
  let gameState = {
    initialized: false,
    screen: 'splash',  // splash, intro, profession_select, game, ending
    profession: null,
    playerName: null,
    saveData: null,
  };

  // ─── SAVE / LOAD ───────────────────────────────────────────────────────────
  function save() {
    const data = {
      gameState,
      storyState: StoryEngine.getState(),
      timeState: TimeSystem.getState(),
      version: '1.0.0',
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem('deepseacity_save', JSON.stringify(data));
  }

  function load() {
    try {
      const raw = localStorage.getItem('deepseacity_save');
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null; }
  }

  function hasSave() {
    return !!localStorage.getItem('deepseacity_save');
  }

  // ─── SCREEN TRANSITIONS ────────────────────────────────────────────────────
  function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(`screen-${name}`);
    if (el) {
      el.classList.add('active');
      gameState.screen = name;
    }
  }

  function transitionTo(name, delay = 0) {
    setTimeout(() => {
      document.body.classList.add('screen-fade-out');
      setTimeout(() => {
        showScreen(name);
        document.body.classList.remove('screen-fade-out');
        document.body.classList.add('screen-fade-in');
        setTimeout(() => document.body.classList.remove('screen-fade-in'), 600);
      }, 400);
    }, delay);
  }

  // ─── PROFESSION SELECTION ──────────────────────────────────────────────────
  function buildProfessionSelect() {
    const grid = document.getElementById('profession-grid');
    if (!grid) return;
    grid.innerHTML = '';

    Professions.getAll().forEach(prof => {
      const card = document.createElement('div');
      card.className = 'profession-card';
      card.setAttribute('data-id', prof.id);
      card.style.setProperty('--prof-color', prof.color);
      card.innerHTML = `
        <div class="prof-icon">${prof.icon}</div>
        <div class="prof-content">
          <div class="prof-title">${prof.title}</div>
          <div class="prof-subtitle">${prof.subtitle}</div>
          <div class="prof-dept">${prof.department}</div>
          <div class="prof-desc">${prof.description}</div>
        </div>
        <div class="prof-select-btn">SELECT PROFESSION</div>
      `;
      card.addEventListener('click', () => selectProfession(prof.id));
      grid.appendChild(card);
    });
  }

  function selectProfession(profId) {
    const prof = Professions.get(profId);
    if (!prof) return;

    gameState.profession = profId;

    // Highlight selected
    document.querySelectorAll('.profession-card').forEach(c => c.classList.remove('selected'));
    const card = document.querySelector(`[data-id="${profId}"]`);
    if (card) card.classList.add('selected');

    // Brief delay then confirm
    setTimeout(() => startGame(profId), 800);
  }

  // ─── GAME START ────────────────────────────────────────────────────────────
  function startGame(profId) {
    const prof = Professions.get(profId);
    if (!prof) return;

    // Initialize sound
    SoundSystem.init();
    SoundSystem.playClick(600, 0.1);

    // Initialize systems
    StoryEngine.setProfession(profId);
    AISystem.init(profId);

    // Set body profession theme
    document.body.setAttribute('data-profession', profId);

    // Build game UI
    buildGameUI(prof);

    // Transition to game screen
    transitionTo('game');

    // Start time
    setTimeout(() => {
      TimeSystem.start();

      // Setup story progression
      setupStoryTimeline();

      // Greet player via AI
      setTimeout(() => {
        AISystem.showMessage(AISystem.getGreeting());
      }, 1500);

      // Fire first story event
      setTimeout(() => {
        StoryEngine.triggerEvent('signal_detected');
      }, 8000);

    }, 800);

    gameState.initialized = true;
    save();
  }

  // ─── GAME UI BUILDER ───────────────────────────────────────────────────────
  function buildGameUI(prof) {
    // Set profession color CSS var
    document.documentElement.style.setProperty('--profession-color', prof.color);

    // Update HUD profession
    const profEl = document.getElementById('hud-profession');
    if (profEl) {
      profEl.textContent = prof.title;
      profEl.style.color = prof.color;
    }

    const profIconEl = document.getElementById('hud-prof-icon');
    if (profIconEl) profIconEl.textContent = prof.icon;

    // Build ability buttons
    const abilitiesEl = document.getElementById('abilities-bar');
    if (abilitiesEl) {
      abilitiesEl.innerHTML = '';
      prof.abilities.forEach(ability => {
        const btn = document.createElement('button');
        btn.className = 'ability-btn';
        btn.id = `ability-${ability.id}`;
        btn.setAttribute('data-action', ability.id);
        btn.setAttribute('data-cooldown', ability.cooldown);
        btn.innerHTML = `
          <span class="ability-icon">${ability.icon}</span>
          <span class="ability-label">${ability.label}</span>
          <div class="ability-cooldown-bar"></div>
        `;
        btn.addEventListener('click', () => useAbility(ability, prof.id));
        abilitiesEl.appendChild(btn);
      });
    }

    // Build district navigator
    buildDistrictNav();
  }

  function buildDistrictNav() {
    const nav = document.getElementById('district-nav');
    if (!nav) return;
    nav.innerHTML = '';
    WorldSystem.getUnlockedDistricts().forEach(d => {
      const btn = document.createElement('button');
      btn.className = 'district-btn';
      btn.setAttribute('data-district', d.id);
      btn.innerHTML = `${d.icon} <span>Lv.${d.level} ${d.name}</span>`;
      btn.addEventListener('click', () => navigateToDistrict(d.id));
      nav.appendChild(btn);
    });
  }

  // ─── ABILITY SYSTEM ────────────────────────────────────────────────────────
  const cooldowns = {};

  function useAbility(ability, profId) {
    if (cooldowns[ability.id] && cooldowns[ability.id] > Date.now()) {
      showNotification(`${ability.label} is cooling down...`, 'warning');
      SoundSystem.playClick(200, 0.15, 'sawtooth'); // Error buzz
      return;
    }

    // Play action audio (Ping sound effect)
    SoundSystem.playPing();

    // Show action in main area
    renderActionScene(ability, profId);

    // AI Response
    const outcome = Math.random() > 0.3 ? 'correct' : 'incorrect';
    const response = AISystem.getActionResponse(ability.id, outcome);
    setTimeout(() => {
      if (outcome === 'incorrect') {
        SoundSystem.playGlitch(); // minor glitch sound
      } else {
        SoundSystem.playClick(900, 0.05);
      }
      AISystem.showMessage(response);
    }, 1200);

    // Flag tracking for secret ending
    if (ability.id === 'decode') StoryEngine.setFlag('decode_all');
    if (ability.id === 'blueprint') StoryEngine.setFlag('cross_reference_complete');
    if (ability.id === 'communicate') StoryEngine.setFlag('trust_signal');

    // Apply cooldown
    if (ability.cooldown > 0) {
      const coolMs = ability.cooldown * 1000; // ability.cooldown seconds real-time
      cooldowns[ability.id] = Date.now() + coolMs;
      startCooldownAnimation(ability.id, coolMs);
    }

    // Save
    save();
  }

  function startCooldownAnimation(abilityId, durationMs) {
    const btn = document.getElementById(`ability-${abilityId}`);
    if (!btn) return;
    btn.classList.add('cooling');
    const bar = btn.querySelector('.ability-cooldown-bar');
    if (bar) {
      bar.style.transition = `width ${durationMs}ms linear`;
      bar.style.width = '100%';
      setTimeout(() => {
        bar.style.width = '0%';
        btn.classList.remove('cooling');
      }, 50);
    }
    setTimeout(() => btn.classList.remove('cooling'), durationMs);
  }

  // ─── ACTION SCENE ──────────────────────────────────────────────────────────
  function renderActionScene(ability, profId) {
    const mainArea = document.getElementById('main-scene');
    if (!mainArea) return;

    mainArea.classList.add('action-flash');
    setTimeout(() => mainArea.classList.remove('action-flash'), 400);

    const logEl = document.getElementById('action-log');
    if (logEl) {
      const entry = document.createElement('div');
      entry.className = 'log-entry fade-in';
      entry.innerHTML = `
        <span class="log-time">${TimeSystem.formatTime()}</span>
        <span class="log-icon">${ability.icon}</span>
        <span class="log-text">${ability.label} initiated</span>
      `;
      logEl.insertBefore(entry, logEl.firstChild);

      // Keep max 10 entries
      while (logEl.children.length > 10) logEl.removeChild(logEl.lastChild);
    }
  }

  // ─── DISTRICT NAVIGATION ───────────────────────────────────────────────────
  function navigateToDistrict(districtId) {
    const result = WorldSystem.navigate(districtId);
    if (result && result.error) {
      showNotification(result.message, 'error');
      SoundSystem.playClick(150, 0.2, 'sawtooth'); // Error lock buzz
      return;
    }

    // Play click for deck transition
    SoundSystem.playClick(400, 0.08, 'triangle');

    // Update district display
    const district = result;
    const districtNameEl = document.getElementById('current-district-name');
    const districtDescEl = document.getElementById('current-district-desc');

    if (districtNameEl) districtNameEl.textContent = `${district.icon} ${district.name}`;
    if (districtDescEl) districtDescEl.textContent = district.description;

    // Update NPC panel
    renderNPCPanel(district);

    // Visual district change
    document.getElementById('main-scene')?.setAttribute('data-district', district.ambiance);
    document.querySelectorAll('.district-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-district="${districtId}"]`)?.classList.add('active');

    // Trigger district events occasionally
    if (Math.random() > 0.6) triggerDistrictEvent(district);
  }

  function renderNPCPanel(district) {
    const panel = document.getElementById('npc-panel');
    if (!panel) return;

    const npcs = WorldSystem.getDistrictNPCs(district.id);
    if (!npcs.length) {
      panel.innerHTML = '<div class="npc-empty">No contacts in this sector.</div>';
      return;
    }

    panel.innerHTML = npcs.map(npc => `
      <div class="npc-entry" data-npc="${npc.name}" onclick="GameEngine.talkToNPC('${npc.name.replace(/'/g, "\\'")}')">
        <span class="npc-portrait">${npc.portrait}</span>
        <div class="npc-info">
          <div class="npc-name">${npc.name}</div>
          <div class="npc-role">${npc.role}</div>
        </div>
        <span class="npc-talk-icon">💬</span>
      </div>
    `).join('');
  }

  function talkToNPC(npcName) {
    const npc = Object.values(WorldSystem.NPCS).find(n => n.name === npcName);
    if (!npc) return;

    SoundSystem.playClick(700, 0.04); // UI touch beep

    const storyState = StoryEngine.getState();
    let dialogue;
    if (storyState.act >= 4) dialogue = npc.dialogues.revealed;
    else if (storyState.act >= 2) dialogue = npc.dialogues.pressured;
    else dialogue = npc.dialogues.default;

    showDialogModal(npc, dialogue);
  }

  function showDialogModal(npc, text) {
    const overlay = document.getElementById('dialog-overlay');
    const nameEl = document.getElementById('dialog-npc-name');
    const roleEl = document.getElementById('dialog-npc-role');
    const portraitEl = document.getElementById('dialog-npc-portrait');
    const textEl = document.getElementById('dialog-text');

    if (!overlay) return;
    if (nameEl) nameEl.textContent = npc.name;
    if (roleEl) roleEl.textContent = npc.role;
    if (portraitEl) portraitEl.textContent = npc.portrait;
    if (textEl) textEl.textContent = '';

    overlay.classList.add('active');

    // Type text
    if (textEl) {
      let i = 0;
      const interval = setInterval(() => {
        textEl.textContent += text[i] || '';
        i++;
        if (i >= text.length) clearInterval(interval);
      }, 25);
    }
  }

  function closeDialog() {
    document.getElementById('dialog-overlay')?.classList.remove('active');
  }

  // ─── STORY EVENT HANDLER ───────────────────────────────────────────────────
  function triggerDistrictEvent(district) {
    // Show a random event hint
    const events = district.events || [];
    if (!events.length) return;
    const ev = events[Math.floor(Math.random() * events.length)];
    showNotification(`ANOMALY: ${ev.replace(/_/g, ' ').toUpperCase()} detected in this sector.`, 'info');
  }

  function setupStoryTimeline() {
    // Act progression based on game time
    TimeSystem.addCallback('hourly', (timeState) => {
      const newAct = StoryEngine.checkActProgression(timeState.totalGameHoursPassed);
      if (newAct > (StoryEngine.getState().act || 1)) {
        onActChange(newAct);
      }
      save();
    });

    // Specific time deadlines
    TimeSystem.addDeadline(6, () => {
      StoryEngine.triggerEvent('first_anomaly');
      showEventBanner('ANOMALY REPORT', 'Shared dream incidents across residential sector.');
    });

    TimeSystem.addDeadline(18, () => {
      StoryEngine.triggerEvent('profession_clue_1');
      const clue = AISystem.getContextPrompt();
      AISystem.showMessage(clue);
    });

    TimeSystem.addDeadline(24, () => {
      onActChange(2);
    });

    TimeSystem.addDeadline(72, () => {
      onActChange(3);
      WorldSystem.unlockDistrict('restricted');
      buildDistrictNav();
    });

    TimeSystem.addDeadline(144, () => {
      onActChange(4);
      WorldSystem.unlockDistrict('ancient_city');
      buildDistrictNav();
    });

    TimeSystem.addDeadline(200, () => {
      showFinalChoice();
    });

    // Listen for story events
    StoryEngine.on('event', ({ id, event }) => {
      if (event.ui === 'alert' || event.ui === 'revelation' || event.ui === 'horror') {
        showEventBanner(event.title, event.text);
        if (event.ui === 'horror') {
          SoundSystem.playGlitch();
        } else {
          SoundSystem.playPing();
        }
      }
      if (event.horror !== undefined) {
        document.body.setAttribute('data-horror', event.horror);
        SoundSystem.setHorrorTheme(event.horror);
      }
    });

    StoryEngine.on('actChange', ({ act }) => {
      updateActIndicator(act);
    });

    StoryEngine.on('ending', ({ type, data }) => {
      // Direct update to ending trigger
    });
  }

  function onActChange(act) {
    StoryEngine.advanceAct(act);
    const unlock = AISystem.getActUnlock(act);
    AISystem.showMessage(unlock);
    showEventBanner(`ACT ${act}`, getActLabel(act));
    updateActIndicator(act);
    
    // Play structural shift alarm
    SoundSystem.playAlarm();
  }

  function getActLabel(act) {
    const labels = {
      1: 'THE SIGNAL',
      2: 'THE DESCENT',
      3: 'THE ANCIENT CITY',
      4: 'THE ENTITY',
    };
    return labels[act] || 'THE UNKNOWN';
  }

  function updateActIndicator(act) {
    const el = document.getElementById('hud-act');
    if (el) el.textContent = `ACT ${act}`;
  }

  // ─── EVENT BANNER ──────────────────────────────────────────────────────────
  function showEventBanner(title, text) {
    const banner = document.getElementById('event-banner');
    const titleEl = document.getElementById('event-banner-title');
    const textEl = document.getElementById('event-banner-text');

    if (!banner) return;
    if (titleEl) titleEl.textContent = title;
    if (textEl) textEl.textContent = text;

    banner.classList.add('active');
    setTimeout(() => banner.classList.remove('active'), 6000);
  }

  // ─── FINAL CHOICE ──────────────────────────────────────────────────────────
  function showFinalChoice() {
    StoryEngine.triggerEvent('final_choice');
    const modal = document.getElementById('choice-modal');
    if (modal) modal.classList.add('active');
    
    // Alarm loop to highlight cosmic magnitude
    SoundSystem.playAlarm();
    setTimeout(() => SoundSystem.playAlarm(), 1000);
  }

  function makeEnding(type) {
    document.getElementById('choice-modal')?.classList.remove('active');

    // Check for secret ending
    if (type === 'control' && StoryEngine.checkSecretEndingEligible()) {
      type = 'secret';
    }

    // Play final dramatic transition ping
    SoundSystem.playPing();
    setTimeout(() => SoundSystem.playGlitch(), 500);

    StoryEngine.setEnding(type);
    transitionTo('ending', 1000);

    setTimeout(() => {
      const endingData = StoryEngine.getEvent(`ending_${type}`);
      if (endingData) {
        const titleEl = document.getElementById('ending-title');
        const textEl = document.getElementById('ending-text');
        const typeEl = document.getElementById('ending-type');
        if (titleEl) titleEl.textContent = endingData.title;
        if (textEl) textEl.textContent = '';
        if (typeEl) typeEl.textContent = type.toUpperCase();

        // Typewrite ending
        if (textEl) {
          let i = 0;
          const interval = setInterval(() => {
            textEl.textContent += (endingData.text[i] || '');
            i++;
            if (i >= endingData.text.length) {
              clearInterval(interval);
            } else if (i % 5 === 0) {
              // Soft keypress tick sound
              SoundSystem.playClick(1000, 0.01);
            }
          }, 30);
        }
      }
    }, 1500);
  }

  // ─── NOTIFICATIONS ─────────────────────────────────────────────────────────
  function showNotification(text, type = 'info') {
    const container = document.getElementById('notifications');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `notification notification-${type} slide-in`;
    el.textContent = text;
    container.appendChild(el);

    setTimeout(() => {
      el.classList.add('fade-out');
      setTimeout(() => el.remove(), 500);
    }, 4000);
  }

  // ─── INIT ──────────────────────────────────────────────────────────────────
  function init() {
    buildProfessionSelect();

    // Splash → Intro
    const startBtn = document.getElementById('btn-start');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        SoundSystem.init();
        SoundSystem.playPing();
        transitionTo('intro');
      });
    }

    const continueBtn = document.getElementById('btn-continue');
    if (continueBtn) {
      continueBtn.style.display = hasSave() ? 'block' : 'none';
      continueBtn.addEventListener('click', () => {
        SoundSystem.init();
        SoundSystem.playClick(600, 0.1);
        // Load and resume
        const data = load();
        if (data) {
          gameState = data.gameState;
          startGame(gameState.profession);
        }
      });
    }

    // Intro → Profession select
    const proceedBtn = document.getElementById('btn-proceed');
    if (proceedBtn) {
      proceedBtn.addEventListener('click', () => {
        SoundSystem.playClick(750, 0.06);
        transitionTo('profession_select');
      });
    }

    // Dialog close
    const dialogClose = document.getElementById('dialog-close');
    if (dialogClose) {
      dialogClose.addEventListener('click', () => {
        SoundSystem.playClick(500, 0.05);
        closeDialog();
      });
    }

    // Ending choices
    document.querySelectorAll('.ending-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => makeEnding(btn.getAttribute('data-ending')));
    });

    // Map toggle
    const mapBtn = document.getElementById('btn-map');
    if (mapBtn) {
      mapBtn.addEventListener('click', () => {
        SoundSystem.playClick(800, 0.05);
        toggleMap();
      });
    }

    // New game
    const newGameBtn = document.getElementById('btn-new-game');
    if (newGameBtn) {
      newGameBtn.addEventListener('click', () => {
        SoundSystem.playClick(400, 0.1);
        localStorage.removeItem('deepseacity_save');
        location.reload();
      });
    }
  }

  function toggleMap() {
    document.getElementById('map-overlay')?.classList.toggle('active');
  }

  return {
    init, startGame, talkToNPC, closeDialog,
    makeEnding, showNotification, showEventBanner,
    navigateToDistrict, showFinalChoice, toggleMap
  };
})();

window.GameEngine = GameEngine;
