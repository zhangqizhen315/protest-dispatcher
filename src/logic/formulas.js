import Decimal from '../lib/Decimal.js'
import {
  TICK_DT,
  INCOME_RATE,
  FATIGUE_NATURAL, FATIGUE_TEARGAS_BONUS, FATIGUE_FOOD_RATE,
  FEAR_TEARGAS, FEAR_DECAY, FEAR_ORDER_COEFF, FEAR_PASSION_COEFF,
  PASSION_DECAY, PASSION_FATIGUE, PASSION_FEAR, PASSION_MIN,
  ORDER_ENTROPY, ORDER_PASSION_CHAOS, ORDER_CORE_MAINT,
  EXPOSURE_P, EXPOSURE_CORE, EXPOSURE_BROADCAST, EXPOSURE_PASSION,
  SUPPORT_RATE, SUPPORT_REVERSION,
  COMPROMISE_THRESHOLD, COMPROMISE_RATE,
  PASSION_INFLOW_COEFF, FATIGUE_SCATTER, FEAR_SCATTER,
  TEARGAS_POLICE, TEARGAS_TACTICS,
  PRODUCERS, UMBRELLA, FOOD,
} from './constants.js'

// ─── Crowd attribute deltas ───────────────────────────────────────────────────
// All return the delta for one tick (already multiplied by TICK_DT).
// Caller is responsible for clamping.

export function calcFatigueDelta(crowd, logistics, opposition) {
  const rate = FATIGUE_NATURAL
    + (opposition.isTeargas ? FATIGUE_TEARGAS_BONUS : 0)
    - logistics.foodSupply * FATIGUE_FOOD_RATE
  return rate * TICK_DT
}

export function calcFearDelta(crowd, opposition) {
  const gross = opposition.isTeargas ? FEAR_TEARGAS : 0
  const decay = FEAR_DECAY
    + crowd.Order   * FEAR_ORDER_COEFF
    + crowd.Passion * FEAR_PASSION_COEFF
  return (gross - decay) * TICK_DT
}

export function calcPassionDelta(crowd) {
  const rate = -(PASSION_DECAY
    + crowd.Fatigue * PASSION_FATIGUE
    + crowd.Fear    * PASSION_FEAR)
  return rate * TICK_DT
}

export function calcOrderDelta(crowd, logistics) {
  const rate = ORDER_CORE_MAINT * logistics.coreToOrder
    - ORDER_ENTROPY
    - ORDER_PASSION_CHAOS * crowd.Passion
  return rate * TICK_DT
}

// ─── Exposure (derived, per tick — no TICK_DT needed) ────────────────────────

export function calcExposure(P, crowd, logistics) {
  const p = P instanceof Decimal ? P.toNumber() : Number(P)
  return p * EXPOSURE_P
    + logistics.coreToOpinion * EXPOSURE_CORE
    + (logistics.owned?.broadcast ?? 0) * EXPOSURE_BROADCAST
    + crowd.Passion * EXPOSURE_PASSION
}

// ─── Public support delta ─────────────────────────────────────────────────────

export function calcSupportDelta(exposure, crowd, support) {
  const orderOffset = (crowd.Order - 50) / 50       // -1 to +1
  const driven    = exposure * orderOffset * SUPPORT_RATE
  const reversion = (50 - support) * SUPPORT_REVERSION
  return (driven + reversion) * TICK_DT
}

// ─── Compromise (Support-driven) ─────────────────────────────────────────────

export function calcCompromiseAdvance(support) {
  if (support <= COMPROMISE_THRESHOLD) return new Decimal(0)
  const fraction = (support - COMPROMISE_THRESHOLD) / (100 - COMPROMISE_THRESHOLD)
  return new Decimal(fraction * COMPROMISE_RATE * TICK_DT)
}

// ─── P dynamics ──────────────────────────────────────────────────────────────

/** P inflow from core members assigned to opinion (Passion-scaled). */
export function calcInflowNew(logistics, crowd) {
  const cto = logistics.coreToOpinion ?? 0
  return new Decimal(cto * (crowd.Passion / 50) * PASSION_INFLOW_COEFF)
}

/** P scatter loss from Fatigue + Fear (Decimal to stay compatible). */
export function calcScatterLoss(P, crowd) {
  const p = P instanceof Decimal ? P.toNumber() : Number(P)
  const rate = crowd.Fatigue * FATIGUE_SCATTER + crowd.Fear * FEAR_SCATTER
  return new Decimal(p * rate)
}

// ─── Teargas loss rate ────────────────────────────────────────────────────────

export function calcLossRate(opposition) {
  if (!opposition.isTeargas) return new Decimal(0)
  const armor = new Decimal(opposition.armorRating)
  return new Decimal(TEARGAS_POLICE * TEARGAS_TACTICS).div(armor.add(1))
}

// ─── O generation ────────────────────────────────────────────────────────────

export function calcOraw(logistics) {
  return new Decimal((logistics.owned?.broadcast ?? 0) * PRODUCERS.broadcast.oRate)
}

// ─── Upgrade costs ────────────────────────────────────────────────────────────

export function producerCost(producerId, owned) {
  const cfg = PRODUCERS[producerId]
  if (!cfg) return new Decimal(Infinity)
  return new Decimal(cfg.baseCost * Math.pow(cfg.multiplier, owned))
}

export function umbrellaCost() {
  return new Decimal(UMBRELLA.cost)
}

export function foodCost() {
  return new Decimal(FOOD.cost)
}

// ─── Helper: clamp ────────────────────────────────────────────────────────────
export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}
