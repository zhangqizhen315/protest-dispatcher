import Decimal from '../lib/Decimal.js'

const SAVE_KEY     = 'protest-dispatcher-v2'
const SAVE_VERSION = 2
const CHUNK_SIZE   = 500
const MAX_OFFLINE_TICKS = 72000

function replacer(k, v) {
  if (v instanceof Decimal) return { __d: v.toNumber() }
  if (v instanceof Set)     return { __s: [...v] }
  return v
}
function reviver(k, v) {
  if (v && typeof v === 'object' && '__d' in v) return new Decimal(v.__d)
  if (v && typeof v === 'object' && '__s' in v) return new Set(v.__s)
  return v
}

export function saveGame(stores) {
  const data = {
    version: SAVE_VERSION, savedAt: Date.now(),
    movement: {
      P: stores.movement.P, O: stores.movement.O,
      C: stores.movement.C, Support: stores.movement.Support,
      peakP: stores.movement.peakP,
      isWon: stores.movement.isWon, isLost: stores.movement.isLost,
    },
    crowd: {
      Fatigue: stores.crowd.Fatigue, Fear: stores.crowd.Fear,
      Passion: stores.crowd.Passion, Order: stores.crowd.Order,
    },
    logistics: {
      owned: { ...stores.logistics.owned },
      coreGroupTotal: stores.logistics.coreGroupTotal,
      coreToOrder:    stores.logistics.coreToOrder,
      umbrellaCount:  stores.logistics.umbrellaCount,
      foodSupply:     stores.logistics.foodSupply,
      producersUnlocked: stores.logistics.producersUnlocked,
      umbrellaUnlocked:  stores.logistics.umbrellaUnlocked,
      foodUnlocked:      stores.logistics.foodUnlocked,
    },
    opposition: {
      isTeargas: stores.opposition.isTeargas,
      armorRating: stores.opposition.armorRating,
    },
    global: {
      dollar: stores.global.dollar,
      firedEvents: stores.global.firedEvents,
      feedLogs: stores.global.feedLogs.slice(0, 20),
      tick: stores.global.tick,
    },
    prestige: {
      socialAwakening: stores.prestige.socialAwakening,
      prestigeCount:   stores.prestige.prestigeCount,
    },
  }
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data, replacer)) } catch (e) { console.error('Save failed', e) }
}

export function loadGame(stores) {
  const raw = localStorage.getItem(SAVE_KEY)
  if (!raw) return false
  let data
  try { data = JSON.parse(raw, reviver) } catch { return false }
  if (!data || data.version !== SAVE_VERSION) return false

  Object.assign(stores.movement, data.movement)
  Object.assign(stores.crowd,    data.crowd)
  stores.logistics.owned          = { ...data.logistics.owned }
  stores.logistics.coreGroupTotal = data.logistics.coreGroupTotal
  stores.logistics.coreToOrder    = data.logistics.coreToOrder
  stores.logistics.umbrellaCount  = data.logistics.umbrellaCount
  stores.logistics.foodSupply     = data.logistics.foodSupply
  stores.logistics.producersUnlocked = data.logistics.producersUnlocked
  stores.logistics.umbrellaUnlocked  = data.logistics.umbrellaUnlocked
  stores.logistics.foodUnlocked      = data.logistics.foodUnlocked
  stores.opposition.isTeargas    = data.opposition.isTeargas
  stores.opposition.armorRating  = data.opposition.armorRating
  stores.global.dollar           = data.global.dollar
  stores.global.firedEvents      = data.global.firedEvents
  stores.global.feedLogs         = data.global.feedLogs || []
  stores.global.tick             = data.global.tick || 0
  Object.assign(stores.prestige, data.prestige)
  return data.savedAt
}

export function deleteSave() { localStorage.removeItem(SAVE_KEY) }

export function applyOffline(savedAt, applyTickFn, onDone) {
  if (!savedAt) { onDone(0); return }
  const elapsed = (Date.now() - savedAt) / 1000
  const ticks   = Math.min(Math.floor(elapsed / 0.1), MAX_OFFLINE_TICKS)
  if (ticks < 300) { onDone(0); return }
  let processed = 0
  function chunk() {
    const end = Math.min(processed + CHUNK_SIZE, ticks)
    for (; processed < end; processed++) applyTickFn()
    if (processed < ticks) setTimeout(chunk, 0)
    else onDone(elapsed)
  }
  chunk()
}
