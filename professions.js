/**
 * DEEP SEA CITY — Professions System
 * Defines all 6 playable professions, their abilities, and gameplay loops
 */

const Professions = (() => {

  const PROFESSIONS = {
    psychiatrist: {
      id: 'psychiatrist',
      title: 'Chief Psychiatrist',
      subtitle: 'Dr. Mira Okafor',
      department: 'Medical Sector — Level 2',
      icon: '🧠',
      color: '#7c5cbf',
      description: 'You read minds. You map madness. You are the last line between collective sanity and the abyss.',
      abilities: [
        { id: 'interview', label: 'Patient Interview', cooldown: 0, icon: '💬' },
        { id: 'diagnose', label: 'Psychological Profile', cooldown: 2, icon: '🔬' },
        { id: 'interrogate', label: 'Deep Interrogation', cooldown: 4, icon: '🔍' },
        { id: 'medicate', label: 'Emergency Sedation', cooldown: 6, icon: '💉' },
      ],
      startScene: 'psych_ward_morning',
      uniqueLore: [
        'Patient journals describe impossible geometries.',
        'Memory fragmentation follows a mathematical pattern.',
        'Every map drawn independently. Every map identical.',
        'The collective dream predates Nereus by 2.3 million years.',
      ],
      aiPrompts: [
        'Patient exhibits retrograde amnesia with preserved procedural memory. What\'s your assessment?',
        'Three patients, no prior contact, drew the same 7-pointed symbol today. Coincidence?',
        'The EEG shows synchronized brainwave patterns across non-adjacent patients.',
        'Patient 7 is refusing medication. She says she "remembers what comes next."',
      ],
      skillChecks: {
        diagnose_mass_hysteria: { difficulty: 'medium', knowledge: 'psychology' },
        identify_collective_consciousness: { difficulty: 'hard', knowledge: 'neurology' },
        contain_outbreak: { difficulty: 'expert', knowledge: 'psychiatry' },
      }
    },

    surgeon: {
      id: 'surgeon',
      title: 'Trauma Surgeon',
      subtitle: 'Dr. Remy Vasquez',
      department: 'Emergency Surgery — Level 2',
      icon: '🏥',
      color: '#c0392b',
      description: 'In the deep, death waits at every pressure seal. You are the only thing standing between a patient and the ocean floor.',
      abilities: [
        { id: 'triage', label: 'Emergency Triage', cooldown: 0, icon: '⚕️' },
        { id: 'operate', label: 'Perform Surgery', cooldown: 5, icon: '🔪' },
        { id: 'scan', label: 'Neural Scan', cooldown: 3, icon: '🧬' },
        { id: 'stabilize', label: 'Stabilize Patient', cooldown: 2, icon: '❤️' },
      ],
      startScene: 'trauma_bay_shift_start',
      uniqueLore: [
        'Neural tissue showing bioluminescent inclusions — impossible in human biology.',
        'Autopsy report: patient had no identifiable cause of death. Brain was intact.',
        'Cortex samples match deep-sea organism neural architecture — by 94.7%.',
        'The dead patients\' brains still show activity. Thirty-six hours post-mortem.',
      ],
      aiPrompts: [
        'Incoming trauma — pressure suit failure at 200m. Patient unresponsive. What\'s your protocol?',
        'Neural scans show impossible structures forming in the temporal lobe. Proceed with surgery?',
        'Post-op patient is awake, but speaking in patterns. Is this neurological?',
        'Three patients. Same injury. No recorded incident. How did they all get here?',
      ],
      skillChecks: {
        perform_open_brain: { difficulty: 'expert', knowledge: 'surgery' },
        identify_alien_tissue: { difficulty: 'hard', knowledge: 'biology' },
        save_changed_patient: { difficulty: 'medium', knowledge: 'medicine' },
      }
    },

    biologist: {
      id: 'biologist',
      title: 'Deep-Sea Biologist',
      subtitle: 'Dr. Aiko Tanaka',
      department: 'Research Labs — Level 3',
      icon: '🐙',
      color: '#16a085',
      description: 'You study creatures that have never seen sunlight. But now they\'re watching you back.',
      abilities: [
        { id: 'analyze', label: 'Specimen Analysis', cooldown: 0, icon: '🔭' },
        { id: 'dive', label: 'Trench Expedition', cooldown: 8, icon: '🤿' },
        { id: 'catalog', label: 'Species Catalog', cooldown: 1, icon: '📋' },
        { id: 'communicate', label: 'Signal Interpretation', cooldown: 4, icon: '📡' },
      ],
      startScene: 'bio_lab_specimen_arrival',
      uniqueLore: [
        'Migration event unprecedented in 4 million years of oceanic data.',
        'Organism exhibits collective intelligence behavior without neural connection.',
        'Bioluminescence pattern encodes information. Language? Mathematics?',
        'The migration vector points directly beneath the trench access facility.',
      ],
      aiPrompts: [
        'Specimen exhibits neural architecture that shouldn\'t exist at this depth. Analyze?',
        'Seventeen species migrating in synchronized formation. What\'s drawing them?',
        'Bioluminescence is pulsing in prime number sequences. Deliberate?',
        'The organism responded to your voice. None of this species should have hearing.',
      ],
      skillChecks: {
        decode_migration: { difficulty: 'hard', knowledge: 'marine_biology' },
        communicate_with_entity: { difficulty: 'expert', knowledge: 'xenobiology' },
        trace_signal_source: { difficulty: 'medium', knowledge: 'oceanography' },
      }
    },

    engineer: {
      id: 'engineer',
      title: 'Structural Engineer',
      subtitle: 'Kai Adebayo',
      department: 'Industrial Zone — Level 5',
      icon: '⚙️',
      color: '#e67e22',
      description: 'You keep 35,000 people alive with 12km of ocean above them. Now the city itself is lying to you.',
      abilities: [
        { id: 'scan_structure', label: 'Structural Scan', cooldown: 0, icon: '📐' },
        { id: 'repair', label: 'Emergency Repair', cooldown: 3, icon: '🔧' },
        { id: 'blueprint', label: 'Blueprint Analysis', cooldown: 2, icon: '🗺️' },
        { id: 'seal', label: 'Emergency Seal', cooldown: 6, icon: '🚨' },
      ],
      startScene: 'engineering_bay_anomaly',
      uniqueLore: [
        'Corridor 7G is 4.3 meters longer than on record. The wall moved.',
        'Foundation readings show an additional sub-level that doesn\'t exist.',
        'The original Nereus blueprints match a 2.1 million year old geological structure perfectly.',
        'Pressure readings in Sector 8 are impossible — the ocean should have crushed it.',
      ],
      aiPrompts: [
        'Pressure anomaly in Sector 5. Readings are impossible given current depth. Investigate?',
        'Structural scan shows a room behind the wall. No door. No records. What now?',
        'The hallway measurements change every 6 hours. By exactly 2.3 centimeters.',
        'Foundation core sample matches no known geological formation. Analysis?',
      ],
      skillChecks: {
        map_city_changes: { difficulty: 'hard', knowledge: 'structural_engineering' },
        access_hidden_level: { difficulty: 'expert', knowledge: 'civil_engineering' },
        prevent_collapse: { difficulty: 'expert', knowledge: 'physics' },
      }
    },

    investigator: {
      id: 'investigator',
      title: 'Security Investigator',
      subtitle: 'Agent Soren Callum',
      department: 'Security Division — Level 1',
      icon: '🔍',
      color: '#2980b9',
      description: 'In a city with nowhere to go, people are still disappearing. You will find out why.',
      abilities: [
        { id: 'investigate', label: 'Crime Scene Analysis', cooldown: 0, icon: '🔍' },
        { id: 'surveil', label: 'Surveillance Review', cooldown: 1, icon: '📹' },
        { id: 'interrogate_npc', label: 'Witness Interrogation', cooldown: 2, icon: '👤' },
        { id: 'access_restricted', label: 'Override Access', cooldown: 8, icon: '🔐' },
      ],
      startScene: 'security_office_first_case',
      uniqueLore: [
        'Surveillance shows 47 people simply stop existing mid-corridor.',
        'No doors used. No airlocks. No suits. They just... aren\'t there anymore.',
        'Security logs show impossible loop — same footage from 6 hours replaying.',
        'The missing persons\' quarters show signs of habitation from after they vanished.',
      ],
      aiPrompts: [
        'Three vanishing reports overnight. No exits triggered. Where did they go?',
        'Surveillance footage shows a person walking through a solid wall. Glitch?',
        'The missing are leaving notes. Dated tomorrow.',
        'Security override logs show someone accessed Restricted Level 8. No ID registered.',
      ],
      skillChecks: {
        trace_disappearances: { difficulty: 'medium', knowledge: 'investigation' },
        crack_restricted_access: { difficulty: 'hard', knowledge: 'security_systems' },
        compile_evidence: { difficulty: 'hard', knowledge: 'deduction' },
      }
    },

    signals: {
      id: 'signals',
      title: 'Signals Analyst',
      subtitle: 'Yuna Park',
      department: 'Communications Hub — Level 1',
      icon: '📡',
      color: '#27ae60',
      description: 'You hear everything that travels through the water. And something has been speaking for a very long time.',
      abilities: [
        { id: 'decode', label: 'Signal Decode', cooldown: 0, icon: '📡' },
        { id: 'pattern', label: 'Pattern Analysis', cooldown: 1, icon: '〰️' },
        { id: 'broadcast', label: 'Emergency Broadcast', cooldown: 5, icon: '📢' },
        { id: 'trace', label: 'Signal Trace', cooldown: 3, icon: '🗺️' },
      ],
      startScene: 'comms_hub_anomalous_signal',
      uniqueLore: [
        'Signal predates all known communication technology by 2.3 million years.',
        'Pattern repeats every 17.3 hours — a prime number. Not random.',
        'The signal carries embedded imagery — mathematical, architectural, biological.',
        'Signal strength increases when citizens dream. Synchronized with REM cycles.',
      ],
      aiPrompts: [
        'Signal detected from below the ocean floor. Source unknown. Decode it?',
        'Pattern suggests language structure. 47 base symbols. What does that mean?',
        'The signal is changing. It\'s responding to our transmissions.',
        'Signal decode reveals coordinates. They lead straight down. Authorization to trace?',
      ],
      skillChecks: {
        decode_ancient_signal: { difficulty: 'hard', knowledge: 'signal_theory' },
        communicate_back: { difficulty: 'expert', knowledge: 'xenolinguistics' },
        trace_to_source: { difficulty: 'medium', knowledge: 'geophysics' },
      }
    }
  };

  function get(id) {
    return PROFESSIONS[id] || null;
  }

  function getAll() {
    return Object.values(PROFESSIONS);
  }

  function getAbilities(professionId) {
    const p = get(professionId);
    return p ? p.abilities : [];
  }

  function getSkillCheck(professionId, checkId) {
    const p = get(professionId);
    return p && p.skillChecks ? p.skillChecks[checkId] : null;
  }

  return { get, getAll, getAbilities, getSkillCheck };
})();

window.Professions = Professions;
