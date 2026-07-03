/**
 * DEEP SEA CITY — World System
 * City districts, navigation, NPC encounters
 */

const WorldSystem = (() => {

  const DISTRICTS = {
    admin_dome: {
      id: 'admin_dome',
      name: 'Administration Dome',
      level: 1,
      description: 'The political heart of Nereus. Holographic conference rooms. Bureaucratic silence. Something is being hidden here.',
      icon: '🏛️',
      color: '#2c3e50',
      locked: false,
      npcs: ['director_chen', 'comm_officer_hayes', 'security_chief_ross'],
      ambiance: 'formal',
      events: ['protocol_breach', 'director_meeting', 'classified_briefing'],
    },
    medical_sector: {
      id: 'medical_sector',
      name: 'Medical Sector',
      level: 2,
      description: 'Gleaming white corridors. The smell of antiseptic and anxiety. The patient count has doubled this week.',
      icon: '🏥',
      color: '#1a6b7a',
      locked: false,
      npcs: ['nurse_liang', 'patient_7', 'dr_okafor', 'dr_vasquez'],
      ambiance: 'tense',
      events: ['mass_admission', 'patient_escape', 'neural_anomaly'],
    },
    research_labs: {
      id: 'research_labs',
      name: 'Research Laboratories',
      level: 3,
      description: 'The science wing. Specimen tanks glow in the dark. The bioluminescence has been changing its patterns.',
      icon: '🔬',
      color: '#145a32',
      locked: false,
      npcs: ['dr_tanaka', 'lab_tech_osei', 'specimen_7'],
      ambiance: 'scientific',
      events: ['specimen_behavior', 'migration_alert', 'bio_discovery'],
    },
    residential: {
      id: 'residential',
      name: 'Residential Sector',
      level: 4,
      description: 'Home for 35,000 souls. The neighbors used to speak to each other. Now they speak in the same voice.',
      icon: '🏠',
      color: '#2d4a6e',
      locked: false,
      npcs: ['resident_miriam', 'family_kolawole', 'missing_persons'],
      ambiance: 'eerie',
      events: ['mass_dreaming', 'disappearance', 'collective_speech'],
    },
    industrial: {
      id: 'industrial',
      name: 'Industrial Zone',
      level: 5,
      description: 'The mechanical heart of the city. Pressure systems. Life support. Structural integrity. The numbers don\'t add up anymore.',
      icon: '⚙️',
      color: '#4a2f1a',
      locked: false,
      npcs: ['engineer_adebayo', 'foreman_reyes', 'system_ai'],
      ambiance: 'industrial',
      events: ['pressure_anomaly', 'wall_shift', 'blueprint_mismatch'],
    },
    deep_observatory: {
      id: 'deep_observatory',
      name: 'Deep Observatory',
      level: 6,
      description: 'Massive glass dome. 180-degree view of the deep ocean. The ocean used to be empty. It isn\'t anymore.',
      icon: '🔭',
      color: '#0d2137',
      locked: false,
      npcs: ['observer_park', 'signal_tech_yuna'],
      ambiance: 'vast',
      events: ['signal_visible', 'migration_observed', 'first_contact_prep'],
    },
    trench_facility: {
      id: 'trench_facility',
      name: 'Trench Access Facility',
      level: 7,
      description: 'The lowest accessible point. Research submersibles dock here. There is a door that should not exist.',
      icon: '🌊',
      color: '#0a0f1e',
      locked: false,
      npcs: ['pilot_santos', 'tech_nakamura'],
      ambiance: 'oppressive',
      events: ['elevator_discovery', 'hatch_opening', 'descent_decision'],
    },
    restricted: {
      id: 'restricted',
      name: 'Level 8 — RESTRICTED',
      level: 8,
      description: 'No records exist. No map shows this level. You are not supposed to be here. Nothing is supposed to be here.',
      icon: '⛔',
      color: '#1a0000',
      locked: true,
      unlockCondition: 'access_restricted_level',
      npcs: [],
      ambiance: 'horror',
      events: ['truth_revealed', 'entity_presence', 'final_countdown'],
    },
    ancient_city: {
      id: 'ancient_city',
      name: 'The Ancient City',
      level: 9,
      description: 'Millions of years old. Perfectly preserved. It breathes bioluminescent light as if it is alive. It looks exactly like Nereus.',
      icon: '🏙️',
      color: '#0b1a2e',
      locked: true,
      unlockCondition: 'descent_complete',
      npcs: ['echo_of_the_ancient', 'the_entity'],
      ambiance: 'cosmic',
      events: ['architecture_match', 'consciousness_speaks', 'final_revelation'],
    },
  };

  const NPCS = {
    director_chen: {
      name: 'Director Lin Chen',
      role: 'City Administrator',
      disposition: 'controlled',
      portrait: '👩‍💼',
      secrets: ['knows_about_signal', 'authorized_level_8'],
      dialogues: {
        default: "Everything is under control. Please return to your post.",
        pressured: "You don't have clearance for that information.",
        revealed: "...I've known for three years. I thought we could manage it. I was wrong."
      }
    },
    patient_7: {
      name: 'Patient 7',
      role: 'Unknown / Changed',
      disposition: 'connected',
      portrait: '👁️',
      secrets: ['knows_ancient_city', 'first_connected'],
      dialogues: {
        default: "The city below the city has been waiting. It always knew you were coming.",
        pressured: "You don't need to be afraid. Fear is... temporary.",
        revealed: "We are the dream. The dream is us. Come down. Come down. Come down."
      }
    },
    dr_tanaka: {
      name: 'Dr. Aiko Tanaka',
      role: 'Deep-Sea Biologist',
      disposition: 'scientific',
      portrait: '🔬',
      secrets: ['specimen_intelligence', 'signal_biology'],
      dialogues: {
        default: "The migration data doesn't make sense. Unless... no. That's impossible.",
        pressured: "The bioluminescence isn't random. It's structured. It's talking.",
        revealed: "Every creature in the trench has been listening to this signal for 2 million years. They know what it is. They're answering it."
      }
    },
    engineer_adebayo: {
      name: 'Kai Adebayo',
      role: 'Structural Engineer',
      disposition: 'skeptical',
      portrait: '⚙️',
      secrets: ['wall_movement', 'sublevel_discovery'],
      dialogues: {
        default: "The measurements are wrong. They should not be wrong. The city is lying to me.",
        pressured: "I ran the scans three times. The hallway is 4.3 meters longer than it was on Monday.",
        revealed: "The original blueprints. Someone built this city from a template they found. They didn't know what it was."
      }
    },
    the_entity: {
      name: '[ UNKNOWN ]',
      role: 'Planetary Consciousness',
      disposition: 'ancient',
      portrait: '🌊',
      secrets: ['origin_truth', 'invitation_nature', 'loop_truth'],
      dialogues: {
        default: "You have arrived. We have been waiting since before your kind had language.",
        pressured: "We do not demand. We invite. The difference is yours to understand.",
        revealed: "Look closely at the signal. Count the years. Recognize the voice. You already know what you will become."
      }
    },
  };

  let currentDistrict = 'admin_dome';
  let unlockedDistricts = new Set(['admin_dome', 'medical_sector', 'research_labs', 'residential', 'industrial', 'deep_observatory', 'trench_facility']);

  function getCurrentDistrict() {
    return DISTRICTS[currentDistrict];
  }

  function navigate(districtId) {
    const district = DISTRICTS[districtId];
    if (!district) return false;

    if (district.locked && !unlockedDistricts.has(districtId)) {
      return { error: 'locked', message: `Access to ${district.name} requires clearance.` };
    }

    currentDistrict = districtId;
    window.dispatchEvent(new CustomEvent('districtChange', { detail: district }));
    return district;
  }

  function unlockDistrict(id) {
    if (DISTRICTS[id]) {
      unlockedDistricts.add(id);
      DISTRICTS[id].locked = false;
      window.dispatchEvent(new CustomEvent('districtUnlocked', { detail: DISTRICTS[id] }));
    }
  }

  function getNPC(id) {
    return NPCS[id] || null;
  }

  function getDistrictNPCs(districtId) {
    const district = DISTRICTS[districtId];
    if (!district) return [];
    return district.npcs.map(id => NPCS[id]).filter(Boolean);
  }

  function getAllDistricts() {
    return Object.values(DISTRICTS);
  }

  function getUnlockedDistricts() {
    return Object.values(DISTRICTS).filter(d => unlockedDistricts.has(d.id));
  }

  return {
    getCurrentDistrict, navigate, unlockDistrict,
    getNPC, getDistrictNPCs, getAllDistricts, getUnlockedDistricts,
    DISTRICTS, NPCS
  };
})();

window.WorldSystem = WorldSystem;
