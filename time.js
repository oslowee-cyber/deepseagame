/**
 * DEEP SEA CITY — Time System
 * 1 real second = 3 in-game minutes
 * 1 real minute = 3 in-game hours
 * 1 real day = 72 in-game days
 * Full in-game day (24h) = 8 real minutes
 */

const TimeSystem = (() => {
  const REAL_SEC_TO_GAME_MINUTES = 3;
  const GAME_START_DATE = { year: 2287, month: 3, day: 14 };

  let state = {
    realStartTime: null,
    gameHours: 6,    // start at 6:00 AM
    gameMinutes: 0,
    gameDays: 0,
    gameMonth: 3,
    gameYear: 2287,
    paused: false,
    callbacks: [],
    deadlines: [],
    lastTick: null,
    horrorLevel: 0,   // 0-4, escalates with story
    dayPhase: 'dawn', // dawn, day, dusk, night, deep_night
    totalGameHoursPassed: 0,
  };

  const PHASES = [
    { name: 'deep_night', start: 0,  end: 5,  label: 'DEEP NIGHT' },
    { name: 'dawn',       start: 5,  end: 8,  label: 'DAWN' },
    { name: 'day',        start: 8,  end: 17, label: 'DAY CYCLE' },
    { name: 'dusk',       start: 17, end: 21, label: 'DUSK' },
    { name: 'night',      start: 21, end: 24, label: 'NIGHT CYCLE' },
  ];

  function getPhase(h) {
    return PHASES.find(p => h >= p.start && h < p.end) || PHASES[0];
  }

  function formatTime() {
    const h = String(Math.floor(state.gameHours)).padStart(2, '0');
    const m = String(Math.floor(state.gameMinutes)).padStart(2, '0');
    return `${h}:${m}`;
  }

  function formatDate() {
    const months = ['JAN','FEB','MAR','APR','MAY','JUN',
                    'JUL','AUG','SEP','OCT','NOV','DEC'];
    return `${months[state.gameMonth - 1]} ${state.gameYear}`;
  }

  function tick(realDeltaMs) {
    if (state.paused) return;

    const realDeltaSec = realDeltaMs / 1000;
    const gameMinutesDelta = realDeltaSec * REAL_SEC_TO_GAME_MINUTES;

    state.gameMinutes += gameMinutesDelta;
    state.totalGameHoursPassed += gameMinutesDelta / 60;

    while (state.gameMinutes >= 60) {
      state.gameMinutes -= 60;
      state.gameHours += 1;

      // Fire hourly callbacks
      state.callbacks
        .filter(c => c.type === 'hourly')
        .forEach(c => c.fn(state));
    }

    while (state.gameHours >= 24) {
      state.gameHours -= 24;
      state.gameDays += 1;

      // Month progression
      if (state.gameDays >= 30) {
        state.gameDays = 0;
        state.gameMonth += 1;
        if (state.gameMonth > 12) {
          state.gameMonth = 1;
          state.gameYear += 1;
        }
      }

      state.callbacks
        .filter(c => c.type === 'daily')
        .forEach(c => c.fn(state));
    }

    // Update day phase
    const newPhase = getPhase(state.gameHours);
    if (newPhase.name !== state.dayPhase) {
      state.dayPhase = newPhase.name;
      onPhaseChange(newPhase);
    }

    // Check deadlines
    checkDeadlines();

    // Update HUD
    updateHUD();
  }

  function checkDeadlines() {
    state.deadlines = state.deadlines.filter(d => {
      if (!d.triggered && state.totalGameHoursPassed >= d.atGameHour) {
        d.triggered = true;
        d.fn(state);
        return false;
      }
      return !d.triggered;
    });
  }

  function onPhaseChange(phase) {
    // Update ambient lighting class on body
    document.body.setAttribute('data-phase', phase.name);

    // Update HUD phase label
    const phaseEl = document.getElementById('hud-phase');
    if (phaseEl) phaseEl.textContent = phase.label;

    // Dispatch event for other systems
    window.dispatchEvent(new CustomEvent('phaseChange', { detail: phase }));
  }

  function updateHUD() {
    const timeEl = document.getElementById('hud-time');
    const dateEl = document.getElementById('hud-date');
    const progressEl = document.getElementById('hud-day-progress');

    if (timeEl) timeEl.textContent = formatTime();
    if (dateEl) dateEl.textContent = formatDate();
    if (progressEl) {
      const pct = ((state.gameHours * 60 + state.gameMinutes) / (24 * 60)) * 100;
      progressEl.style.width = `${pct}%`;
    }
  }

  function addDeadline(atGameHour, fn) {
    state.deadlines.push({ atGameHour, fn, triggered: false });
  }

  function addCallback(type, fn) {
    state.callbacks.push({ type, fn });
  }

  function pause() { state.paused = true; }
  function resume() { state.paused = false; }

  function setHorrorLevel(level) {
    state.horrorLevel = Math.min(4, Math.max(0, level));
    document.body.setAttribute('data-horror', state.horrorLevel);
    window.dispatchEvent(new CustomEvent('horrorLevelChange', { detail: level }));
  }

  function start() {
    state.realStartTime = Date.now();
    state.lastTick = Date.now();

    function loop() {
      const now = Date.now();
      const delta = now - state.lastTick;
      state.lastTick = now;
      tick(delta);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function getState() { return { ...state }; }
  function getTotalHours() { return state.totalGameHoursPassed; }

  return {
    start, pause, resume, getState, getTotalHours,
    formatTime, formatDate, addDeadline, addCallback,
    setHorrorLevel, tick
  };
})();

window.TimeSystem = TimeSystem;
