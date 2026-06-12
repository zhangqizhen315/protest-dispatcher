export const TICK_DT = 0.1           // seconds per tick
export const TICK_MS = 100           // milliseconds per tick

export const INITIAL_P = 3

// ─── Crowd attribute initial values ──────────────────────────────────────────
export const INITIAL_FATIGUE  = 0
export const INITIAL_FEAR     = 10
export const INITIAL_PASSION  = 80
export const INITIAL_ORDER    = 60
export const INITIAL_SUPPORT  = 30   // public support
export const INITIAL_O        = 0

// ─── Fatigue (疲劳) ────────────────────────────────────────────────────────
export const FATIGUE_NATURAL       = 0.15   // +/s always
export const FATIGUE_TEARGAS_BONUS = 0.40   // extra +/s while teargas active
export const FATIGUE_FOOD_RATE     = 0.30   // -/s per foodSupply unit

// ─── Fear (恐惧) ───────────────────────────────────────────────────────────
export const FEAR_TEARGAS       = 1.5    // gross +/s from teargas
export const FEAR_DECAY         = 0.08   // -/s baseline
export const FEAR_ORDER_COEFF   = 0.002  // -/s per Order point
export const FEAR_PASSION_COEFF = 0.001  // -/s per Passion point

// ─── Passion (激情) ────────────────────────────────────────────────────────
export const PASSION_DECAY   = 0.020   // -/s baseline decay
export const PASSION_FATIGUE = 0.002   // -/s per Fatigue point
export const PASSION_FEAR    = 0.001   // -/s per Fear point
export const PASSION_MIN     = 10      // floor

// ─── Order (秩序) ─────────────────────────────────────────────────────────
export const ORDER_ENTROPY        = 0.08   // -/s baseline entropy
export const ORDER_PASSION_CHAOS  = 0.002  // -/s per Passion point (high passion = disorder)
export const ORDER_CORE_MAINT     = 0.60   // +/s per coreToOrder member

// ─── Exposure (曝光度, derived) ────────────────────────────────────────────
export const EXPOSURE_P         = 0.003   // per person
export const EXPOSURE_CORE      = 1.5     // per coreToOpinion member
export const EXPOSURE_BROADCAST = 5.0     // per broadcast unit
export const EXPOSURE_PASSION   = 0.15    // per Passion point

// ─── Public Support (公众支持度) ──────────────────────────────────────────
export const SUPPORT_RATE      = 0.015   // amplitude at max Exposure / max orderOffset
export const SUPPORT_REVERSION = 0.003   // pull back toward 50 when Exposure≈0

// ─── Compromise — now Support-driven ──────────────────────────────────────
export const COMPROMISE_THRESHOLD = 50     // Support must exceed this
export const COMPROMISE_RATE      = 0.010  // C/s when Support = 100

// ─── P dynamics ───────────────────────────────────────────────────────────
export const PASSION_INFLOW_COEFF = 1.0     // P/s per coreToOpinion at Passion = 50
export const FATIGUE_SCATTER      = 0.00005 // P fraction lost /s per Fatigue point
export const FEAR_SCATTER         = 0.00008 // P fraction lost /s per Fear point

// ─── Teargas ──────────────────────────────────────────────────────────────
export const TEARGAS_TRIGGER_P = 1000
export const TEARGAS_WARNING_P = 600
export const TEARGAS_POLICE    = 200
export const TEARGAS_TACTICS   = 1.0

// ─── Economy ──────────────────────────────────────────────────────────────
export const INCOME_RATE = 0.01   // $ per P per second

// ─── Producers ────────────────────────────────────────────────────────────
export const PRODUCERS = {
  broadcast: {
    id: 'broadcast',
    label: '大喇叭广播',
    desc: '每台广播 +5 曝光度 & +10 舆论/s',
    baseCost: 10,
    multiplier: 1.12,
    oRate: 10,
  },
  core: {
    id: 'core',
    label: '招募核心成员',
    desc: '增加可分配人力',
    baseCost: 30,
    multiplier: 1.15,
  },
}

// ─── Defense ──────────────────────────────────────────────────────────────
export const UMBRELLA = {
  id: 'umbrella',
  label: '黄色雨伞',
  desc: '减少催泪弹人员伤亡',
  cost: 75,
  armorPerUnit: 1,
  maxUnits: 5,
}

// ─── Food supply ──────────────────────────────────────────────────────────
export const FOOD = {
  id: 'food',
  label: '食物与水',
  desc: '每单位 -0.30 疲劳/s',
  cost: 40,      // dollars
  maxUnits: 5,
}

// ─── Click ────────────────────────────────────────────────────────────────
export const CLICK_O = 5

// ─── Offline ──────────────────────────────────────────────────────────────
export const MAX_OFFLINE_TICKS = 72000  // 2 hours

// ─── Prestige ─────────────────────────────────────────────────────────────
export const SOCIAL_AWAKENING_DIVISOR = 1000

// ─── Simulation thresholds ────────────────────────────────────────────────
export const SIM_THRESHOLDS = {
  reach100:      [20, 100],   // P=100 in 20-100s
  support50:     [60, 180],   // Support > 50 in 60-180s
  win:           [240, 480],  // C=100% in 4-8 min
}
