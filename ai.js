/**
 * DEEP SEA CITY — AI Assistant System
 * Evaluates player decisions, provides in-world guidance
 */

const AISystem = (() => {
  let professionId = null;
  let conversationHistory = [];
  let isTyping = false;
  let currentAct = 1;

  // Response trees keyed by profession + context
  const RESPONSES = {
    psychiatrist: {
      greet: [
        "Good morning, Dr. Okafor. Three new patients were admitted overnight. Two are refusing to speak. One hasn't stopped.",
        "The psych ward is unusually quiet today. That usually means something is wrong.",
        "Patient 7 is asking for you specifically. She says she knows what you're going to say before you say it."
      ],
      interview: {
        correct: [
          "Your diagnostic approach is textbook. The patient is opening up. You note the recurring geometric symbol in their description.",
          "The interview reveals critical information: the patient's dreams started exactly 72 hours after the signal detection.",
          "Excellent technique. The patient describes a city beneath the city. Their map matches the last three patients exactly."
        ],
        incorrect: [
          "The patient shuts down. Aggressive questioning without rapport-building has closed this avenue.",
          "Your diagnosis of anxiety disorder may be premature given the collective nature of the symptoms.",
          "The patient requested a different doctor. Consider building trust before pursuing the deeper symptoms."
        ]
      },
      diagnose: {
        correct: [
          "Mass psychogenic illness — but the shared imagery is too precise. This isn't hysteria. Something is causing synchronized neural events.",
          "Your profile is accurate. The trauma isn't personal — it's collective. Something is broadcasting to all of them simultaneously.",
        ],
        incorrect: [
          "Prescribing antipsychotics may mask the symptoms without treating the cause. Are you certain this is psychosis?",
        ]
      },
      act2_unlock: "Dr. Okafor — I've compiled the patient data. Every person who reported the dreams was within 400 meters of the trench access facility within the past week. This isn't coincidence.",
      act3_clue: "The neural patterns I'm seeing in your patients match something in the geological record. Specifically — fossil evidence of a species that evolved collective consciousness 2.3 million years ago.",
    },

    surgeon: {
      greet: [
        "Trauma bay is clear, Dr. Vasquez. Though the neural scan results from last night's admission are... unusual.",
        "We have a patient in recovery who hasn't woken up, but their brain activity is increasing. That's not medically possible.",
        "Incoming from the research sector. Pressure injury. But the preliminary scans show something in the cortex that has no business being there."
      ],
      operate: {
        correct: [
          "Flawless procedure. But during the operation, you notice the tissue. It's bioluminescent. Faint, but real. Impossible.",
          "Surgery successful. Post-op scans show the impossible structures are growing back. Whatever they are, the body is generating them.",
        ],
        incorrect: [
          "The patient is stable but you may have missed something. The tissue anomaly in the temporal lobe was not addressed.",
        ]
      },
      scan: {
        correct: [
          "Neural scan complete. The temporal lobe shows structures that do not appear in any medical database. They're organized. Deliberate.",
          "These aren't lesions. They're nodes. Interconnected. And they're in every patient you've scanned this week.",
        ]
      },
      act2_unlock: "Dr. Vasquez — cross-referencing your neural scan data with the biological samples from Dr. Tanaka's lab reveals identical architectural patterns. The ocean creatures and your patients share something.",
    },

    biologist: {
      greet: [
        "Good morning, Dr. Tanaka. The migration sensors are going critical. Every species in the trench is moving upward. Simultaneously.",
        "Specimen 7 did something last night. The containment log shows it was active for 6 hours straight. We can't explain the energy source.",
        "The bioluminescence patterns are changing. They were random. Now they're not."
      ],
      analyze: {
        correct: [
          "The specimen's neural architecture is unlike anything in the catalogued deep-sea species. The complexity rivals mammalian brains — but this organism has no brain structure.",
          "Analysis complete. The bioluminescence encodes a repeating sequence. If treated as binary — it resolves into prime number groupings. This is mathematical communication.",
          "Remarkable. The organism responds to your analysis. It's mirroring the light patterns back at you in modified form.",
        ],
        incorrect: [
          "Standard taxonomy won't cover this. The specimen doesn't fit any known classification. You'll need a different analytical framework.",
        ]
      },
      dive: {
        correct: [
          "Trench expedition complete. At depth 8,000m, you observed something extraordinary: a geometric structure on the ocean floor. Not geological. Architectural.",
          "The migration is not random. Every creature is moving toward a single point. A source. 12km below the trench floor.",
        ]
      },
      act2_unlock: "Dr. Tanaka — signal analysis from the communications hub matches the bioluminescence pattern of your specimens. The creatures are receiving the same transmission as our listening stations.",
    },

    engineer: {
      greet: [
        "Morning, Kai. Sector 7 is reading irregular pressure again. The measurements don't match structural logs.",
        "Engineering received a complaint from residential — the corridor to module 14B feels different. Residents say it takes longer to walk.",
        "Foundation sensors in Level 6 are showing a sub-level that isn't in our blueprints. Sensor malfunction, or...?"
      ],
      scan_structure: {
        correct: [
          "Structural scan complete. The anomaly is real — the corridor has extended by 4.3 meters since last calibration. The wall is not where the blueprint says it should be.",
          "Foundation analysis reveals a cavity below Level 7. Massive. Geometrically precise. This wasn't built — it was uncovered.",
          "The pressure differentials point to structural loading from below. Something beneath the city floor is generating upward force.",
        ],
        incorrect: [
          "Sensor recalibration won't explain this. The physical measurements of the corridor don't match construction records. This is real.",
        ]
      },
      blueprint: {
        correct: [
          "Cross-referencing blueprints with deep-sea geological surveys... Kai, the original Nereus foundation template matches a geological formation that is 2.1 million years old. We didn't design this city. We copied it.",
        ]
      },
      act2_unlock: "Kai — I've completed the subsonic mapping of the subfloor. There's a structure down there. I estimate it's larger than Nereus by a factor of eight. And it's intact.",
    },

    investigator: {
      greet: [
        "Morning, Callum. New disappearance report: module 22C. No airlock breach. No suit logs. The person's biometrics simply stopped at 03:47.",
        "We pulled the footage from last night. You need to see it. Deck 4, Corridor 9. At 02:13 AM.",
        "Security AI flagged something. Level 8 access was logged at 04:00. But Level 8 doesn't exist on our facility map."
      ],
      investigate: {
        correct: [
          "Crime scene analysis complete. No physical evidence of departure. But there's a residue on the floor — bioluminescent. Same substance as in Dr. Tanaka's specimens.",
          "Pattern analysis: all disappearances occur within 6 hours of the anomalous signal peaks. The signal isn't just causing dreams. It's taking people.",
          "You found something critical — a message scratched into the wall behind the disappeared person's bunk. Coordinates. In an unknown language.",
        ],
        incorrect: [
          "Treating this as a conventional missing persons case won't work. The evidence doesn't support any normal theory of escape or accident.",
        ]
      },
      access_restricted: {
        correct: [
          "Security override complete. Level 8 access log reveals 23 unauthorized entries over the past 14 days. All biometrics match people who later disappeared.",
        ]
      },
      act2_unlock: "Callum — I've compiled the disappearance map. Every incident occurs in a geometric pattern centered on the trench access facility. This is not random. Someone — or something — is choosing them.",
    },

    signals: {
      greet: [
        "Morning, Park. The listening array picked up something at 03:00. It's not acoustic. It's not electromagnetic. We don't have a classification for it.",
        "The signal has changed. For 72 hours it was a repeating pattern. Now it's responding to our own transmissions. It's having a conversation with us.",
        "I've been running decode cycles all night. The signal isn't just data. There's structure. Deep structure. Mathematical, biological, architectural."
      ],
      decode: {
        correct: [
          "Decode cycle complete. The signal carries three distinct layers: a mathematical sequence, a biological DNA-like code, and what appears to be architectural blueprints. The blueprints match Nereus.",
          "Pattern analysis reveals a 17.3-hour cycle — a prime number. The signal is using prime-based encoding. This is not natural. This is constructed.",
          "The signal responds when you transmit. It's adapting to your frequency. It's learning your language at a measurable rate.",
        ],
        incorrect: [
          "Standard decryption protocols won't work on this. The signal doesn't follow any known encoding standard. Try a base-prime analysis approach.",
        ]
      },
      trace: {
        correct: [
          "Trace complete. Origin is not geological. Not geological and not extraterrestrial. The signal appears to originate from approximately 15km below the ocean floor. A point that, geologically, should be solid magma.",
        ]
      },
      act2_unlock: "Park — cross-referencing the signal's architectural data with Nereus construction logs. The blueprints in the signal predate Nereus construction by 2.3 million years. Someone was transmitting our city's design long before humanity existed.",
    }
  };

  const GLOBAL_ACT_RESPONSES = {
    act1: {
      intro: "Welcome to Nereus City. Population 35,000. You are 12 kilometers beneath the Pacific Ocean. {date}, 2287.",
      signal_detected: "SYSTEM ALERT: Listening array has detected an anomalous signal. Origin: below the ocean floor. Classification: unknown. All department heads have been notified.",
    },
    act2: {
      elevator_found: "CLASSIFIED DISCOVERY: A structural anomaly has been identified in the Trench Access Facility. Unregistered access shaft detected. Depth: unmapped.",
      decision_prompt: "This discovery changes everything. What you do next will determine what Nereus knows — and what it doesn't.",
    },
    act3: {
      ancient_city: "Below the mapped ocean floor, something has been waiting. A city. Older than human language. And it looks familiar.",
      architecture_match: "ANALYSIS: Ancient city architectural signatures match Nereus construction templates with 99.7% accuracy. This was not coincidence.",
    },
    act4: {
      entity_presence: "The consciousness is not hostile. It is not mechanical. It does not want. It invites. The question is: what does humanity want?",
      final_choice_approaching: "Every path leads here. Every profession sees a different piece. But the choice belongs to you.",
    }
  };

  function init(pid) {
    professionId = pid;
  }

  function setAct(act) {
    currentAct = act;
  }

  function typeText(element, text, speed = 22) {
    return new Promise(resolve => {
      isTyping = true;
      element.textContent = '';
      let i = 0;
      const timer = setInterval(() => {
        element.textContent += text[i];
        i++;
        if (i >= text.length) {
          clearInterval(timer);
          isTyping = false;
          resolve();
        }
      }, speed);
    });
  }

  function getGreeting() {
    const pool = RESPONSES[professionId]?.greet || ["System online. Welcome to Nereus."];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getActionResponse(action, outcome) {
    const profResp = RESPONSES[professionId];
    if (!profResp) return "No response available.";
    const actionResp = profResp[action];
    if (!actionResp) return "Action logged.";
    const pool = actionResp[outcome] || actionResp.correct || ["Action complete."];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getActUnlock(act) {
    const profResp = RESPONSES[professionId];
    if (act === 2 && profResp?.act2_unlock) return profResp.act2_unlock;
    if (act === 3 && profResp?.act3_clue) return profResp.act3_clue;
    return GLOBAL_ACT_RESPONSES[`act${act}`]?.intro || "Story progresses.";
  }

  function getContextPrompt(context) {
    const profResp = RESPONSES[professionId];
    const prompts = profResp?.aiPrompts || [];
    if (!prompts.length) return "What is your next action?";
    return prompts[Math.floor(Math.random() * prompts.length)];
  }

  function getGlobalAlert(key) {
    for (const act of Object.values(GLOBAL_ACT_RESPONSES)) {
      if (act[key]) return act[key];
    }
    return null;
  }

  async function showMessage(text, panelId = 'ai-panel-text', options = {}) {
    const el = document.getElementById(panelId);
    if (!el) return;
    const speed = options.speed || 22;
    await typeText(el, text, speed);

    // Add to history
    conversationHistory.push({ role: 'ai', text, timestamp: Date.now() });

    // Optional: Add glow pulse
    const panel = el.closest('.ai-panel');
    if (panel) {
      panel.classList.add('ai-pulse');
      setTimeout(() => panel.classList.remove('ai-pulse'), 600);
    }
  }

  function addPlayerMessage(text) {
    conversationHistory.push({ role: 'player', text, timestamp: Date.now() });
  }

  return {
    init, setAct, getGreeting, getActionResponse,
    getActUnlock, getContextPrompt, getGlobalAlert,
    showMessage, addPlayerMessage,
    isTyping: () => isTyping
  };
})();

window.AISystem = AISystem;
