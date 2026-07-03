/**
 * DEEP SEA CITY — Story Engine
 * Manages acts, chapters, branching flags, endings
 */

const StoryEngine = (() => {
  let state = {
    act: 1,
    chapter: 1,
    flags: {},
    profession: null,
    choicesMade: [],
    endingPath: null,
    discoveryRevealed: null, // 'revealed' | 'hidden'
    horrorLevel: 0,
  };

  // Act thresholds in game-hours
  const ACT_TRIGGERS = {
    2: 24,   // Act 2 starts after 24 in-game hours (8 real minutes)
    3: 72,   // Act 3 starts after 72 in-game hours (24 real minutes)
    4: 144,  // Act 4 starts after 144 in-game hours (48 real minutes)
    final: 200,
  };

  // All major story events
  const EVENTS = {
    // ACT 1
    signal_detected: {
      act: 1, chapter: 1,
      title: 'SIGNAL DETECTED',
      text: 'Listening array 7 has picked up an anomalous transmission. Origin: sub-floor. Depth: unmapped. Classification: unknown.',
      horror: 0,
      ui: 'alert',
    },
    first_anomaly: {
      act: 1, chapter: 2,
      title: 'ANOMALY REPORT',
      text: 'Multiple citizens reporting unusual shared dreams. Medical is overwhelmed. The dreams share recurring imagery: a city below a city.',
      horror: 1,
      ui: 'narrative',
    },
    profession_clue_1: {
      act: 1, chapter: 3,
      title: 'INVESTIGATION BEGINS',
      text: 'Your professional instincts are triggered. Something about this pattern is wrong. You need to dig deeper.',
      horror: 1,
      ui: 'mission',
    },

    // ACT 2
    elevator_discovered: {
      act: 2, chapter: 1,
      title: 'CLASSIFIED DISCOVERY',
      text: 'An unregistered access shaft has been found beneath the Trench Facility. No construction records. No authorization codes. No one knows how it got there.',
      horror: 2,
      ui: 'alert',
      branches: ['reveal_discovery', 'hide_discovery'],
    },
    reveal_discovery: {
      act: 2, chapter: 2,
      title: 'CHOICE: REVEAL',
      text: 'You report the discovery to Nereus Command. Within hours, the city is locked down. A full investigation is launched. You have just changed everything.',
      horror: 2,
      flag: 'discovery_revealed',
      ui: 'choice_result',
    },
    hide_discovery: {
      act: 2, chapter: 2,
      title: 'CHOICE: CONCEAL',
      text: 'You seal the record and say nothing. The discovery is yours alone. Whatever is down there — you will face it on your own terms.',
      horror: 2,
      flag: 'discovery_hidden',
      ui: 'choice_result',
    },
    cross_profession_meeting: {
      act: 2, chapter: 3,
      title: 'CONVERGENCE',
      text: 'You aren\'t the only one. Representatives from every department have followed their own threads to the same place. The trench facility. The same door. The same question.',
      horror: 2,
      ui: 'narrative',
    },

    // ACT 3
    ancient_city_revealed: {
      act: 3, chapter: 1,
      title: 'THE ANCIENT CITY',
      text: 'The elevator descends. Past all known depths. Past all geological maps. And then — light. Bioluminescent. Vast. Alive. A city older than humanity, perfectly preserved. It looks exactly like Nereus.',
      horror: 3,
      ui: 'cinematic',
    },
    architecture_match: {
      act: 3, chapter: 2,
      title: 'IMPOSSIBLE TRUTH',
      text: 'Structural analysis is complete. The ancient city\'s architecture matches Nereus construction blueprints. Not similar. Identical. Nereus was built from recovered alien designs — without anyone knowing.',
      horror: 3,
      ui: 'revelation',
    },
    collective_begins: {
      act: 3, chapter: 3,
      title: 'THE CHANGE',
      text: 'Citizens are changing. Not physically. Mentally. They share memories they shouldn\'t have. They finish each other\'s sentences. They dream as one. Something is merging them.',
      horror: 3,
      ui: 'horror',
    },

    // ACT 4
    entity_contact: {
      act: 4, chapter: 1,
      title: 'FIRST CONTACT',
      text: 'You make contact. It is not alien. It is not mechanical. It is ancient. Planetary. A consciousness that has slept beneath the Earth since before mammals existed. And it is waking up.',
      horror: 4,
      ui: 'revelation',
    },
    civilization_truth: {
      act: 4, chapter: 2,
      title: 'WHAT HAPPENED TO THEM',
      text: 'The ancient civilization chose to connect. They merged with the planetary consciousness. They evolved beyond individuality. They didn\'t die. They became something else entirely.',
      horror: 4,
      ui: 'narrative',
    },
    final_choice: {
      act: 4, chapter: 3,
      title: 'CHOICE OF HUMANITY',
      text: 'Every path leads here. You have seen what others could not. You know what is being offered. And you must decide what humanity becomes.',
      horror: 4,
      ui: 'choice',
      branches: ['resist', 'join', 'control', 'lie'],
    },

    // ENDINGS
    ending_resist: {
      title: 'THE SILENCE',
      text: 'The signal source is destroyed. Nereus survives. The dreams stop. The migrations reverse. The city returns to normal. Humanity remains human. And the knowledge — the invitation, the ancient wisdom, the truth of what came before — is lost. Forever. You sit in the observation dome and watch the ocean. It is quiet now. You wonder if quiet is the same as safe.',
      type: 'resist',
    },
    ending_join: {
      title: 'THE OCEAN DREAM',
      text: 'You accept the connection. The consciousness expands. The citizens of Nereus stop being alone. They carry each other\'s memories. Their fears dissolve into a vast, warm collective understanding. There is no war. No suffering. No loneliness. No individuality. You cease to be you. You become something larger, something ancient, something that has always been waiting. The ocean has remembered what humanity forgot.',
      type: 'join',
    },
    ending_control: {
      title: 'THE SHEPHERD',
      text: 'You stand between two worlds. You are the bridge — human enough to speak for humanity, connected enough to translate for the entity. You carry the weight of both. You will never be fully one or the other again. But you will guide. For decades, for centuries, you mediate the slow conversation between a species and a planetary god. The price is everything you were. The reward is everything that might be.',
      type: 'control',
    },
    ending_lie: {
      title: 'THE DELAY',
      text: 'You seal the discovery. You destroy the evidence. You tell yourself you\'re protecting people. The city returns to normal. The signal continues. The dreams quiet — for now. In your private logs, you write: I bought us time. You don\'t write: for what. Twenty years later, your successors find the elevator. They find your notes. They find the locked door. And they have to make the same choice. The signal was patient. It always was.',
      type: 'lie',
    },
    ending_secret: {
      title: 'THE LOOP',
      text: 'In the deepest layer of the signal, you find something no one expected. The signal is not ancient. It is not alien. It is human. Future human. Transmitted backward through two million years of geological time by a civilization so advanced they learned to manipulate causality itself. They sent the blueprints. They sent the invitation. They sent the dreams. They are you — what you will become, if you make the right choice. The entity is not a god. It is a bridge. And you have always been on both ends.',
      type: 'secret',
      requiredFlags: ['decode_all', 'cross_reference_complete', 'trust_signal'],
    },
  };

  let listeners = {};

  function on(event, fn) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(fn);
  }

  function emit(event, data) {
    (listeners[event] || []).forEach(fn => fn(data));
  }

  function setProfession(pid) {
    state.profession = pid;
  }

  function setFlag(flag, value = true) {
    state.flags[flag] = value;
    emit('flagSet', { flag, value });
  }

  function hasFlag(flag) {
    return !!state.flags[flag];
  }

  function checkSecretEndingEligible() {
    const req = EVENTS.ending_secret.requiredFlags;
    return req.every(f => hasFlag(f));
  }

  function triggerEvent(eventId) {
    const event = EVENTS[eventId];
    if (!event) return;

    // Set flags if applicable
    if (event.flag) setFlag(event.flag);

    // Track choice
    if (event.branches) {
      // Will be resolved by player input
    }

    // Update horror level
    if (event.horror !== undefined) {
      state.horrorLevel = event.horror;
      TimeSystem.setHorrorLevel(event.horror);
    }

    emit('event', { id: eventId, event });
    return event;
  }

  function makeChoice(choiceId) {
    state.choicesMade.push({ id: choiceId, time: TimeSystem.getTotalHours() });

    // Track specific important choices
    if (choiceId === 'reveal_discovery') state.discoveryRevealed = 'revealed';
    if (choiceId === 'hide_discovery') state.discoveryRevealed = 'hidden';
    if (choiceId === 'lie') setFlag('truth_suppressed');

    triggerEvent(choiceId);
    emit('choice', { id: choiceId });
  }

  function setEnding(endingType) {
    state.endingPath = endingType;
    const endingKey = `ending_${endingType}`;
    const ending = EVENTS[endingKey];
    emit('ending', { type: endingType, data: ending });
  }

  function advanceAct(act) {
    state.act = act;
    state.chapter = 1;
    emit('actChange', { act });

    // Trigger act-specific events
    const actEvents = {
      2: 'elevator_discovered',
      3: 'ancient_city_revealed',
      4: 'entity_contact',
    };
    if (actEvents[act]) {
      setTimeout(() => triggerEvent(actEvents[act]), 3000);
    }
  }

  function checkActProgression(totalGameHours) {
    for (const [act, threshold] of Object.entries(ACT_TRIGGERS)) {
      const actNum = parseInt(act);
      if (!isNaN(actNum) && totalGameHours >= threshold && state.act < actNum) {
        advanceAct(actNum);
        return actNum;
      }
    }
    return state.act;
  }

  function getState() { return { ...state }; }
  function getEvent(id) { return EVENTS[id]; }
  function getAllEndings() {
    return Object.entries(EVENTS)
      .filter(([k]) => k.startsWith('ending_'))
      .map(([k, v]) => ({ id: k, ...v }));
  }

  return {
    on, emit, setProfession, setFlag, hasFlag,
    triggerEvent, makeChoice, setEnding, advanceAct,
    checkActProgression, getState, getEvent, getAllEndings,
    checkSecretEndingEligible
  };
})();

window.StoryEngine = StoryEngine;
