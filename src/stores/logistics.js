import { defineStore } from 'pinia'
import Decimal from '../lib/Decimal.js'
import { PRODUCERS, UMBRELLA, FOOD } from '../logic/constants.js'
import { producerCost, umbrellaCost, foodCost } from '../logic/formulas.js'

export const useLogisticsStore = defineStore('logistics', {
  state: () => ({
    owned: { broadcast: 0 },

    // Core group allocation
    coreGroupTotal: 3,   // initial 3 core members
    coreToOrder: 1,      // 1 maintaining order, 2 on opinion by default

    // Defense
    umbrellaCount: 0,

    // Food supply
    foodSupply: 0,

    // Unlock flags
    producersUnlocked: false,
    umbrellaUnlocked:  false,
    foodUnlocked:      false,
  }),

  getters: {
    coreToOpinion: (s) => Math.max(0, s.coreGroupTotal - s.coreToOrder),

    broadcastCost: (s) => producerCost('broadcast', s.owned.broadcast),
    coreCost:      (s) => producerCost('core', s.coreGroupTotal),
    umbrellaFlatCost: () => umbrellaCost(),
    foodFlatCost:     () => foodCost(),

    canBuyUmbrella: (s) => s.umbrellaUnlocked && s.umbrellaCount < UMBRELLA.maxUnits,
    canBuyFood:     (s) => s.foodUnlocked     && s.foodSupply    < FOOD.maxUnits,
  },

  actions: {
    unlockProducers() { this.producersUnlocked = true },
    unlockUmbrella()  { this.umbrellaUnlocked  = true },
    unlockFood()      { this.foodUnlocked      = true },

    // Allocation: clamp coreToOrder to [0, coreGroupTotal]
    setAllocation(toOrder) {
      this.coreToOrder = Math.max(0, Math.min(this.coreGroupTotal, toOrder))
    },
    increaseOrder() { this.setAllocation(this.coreToOrder + 1) },
    decreaseOrder() { this.setAllocation(this.coreToOrder - 1) },

    buyBroadcast(movementStore) {
      if (!this.producersUnlocked) return false
      const cost = this.broadcastCost
      if (movementStore.O.lt(cost)) return false
      movementStore.O = movementStore.O.sub(cost)
      this.owned.broadcast++
      return true
    },

    buyCore(movementStore) {
      if (!this.producersUnlocked) return false
      const cost = this.coreCost
      if (movementStore.O.lt(cost)) return false
      movementStore.O = movementStore.O.sub(cost)
      this.coreGroupTotal++
      return true
    },

    buyUmbrella(movementStore, oppositionStore) {
      if (!this.canBuyUmbrella) return false
      const cost = this.umbrellaFlatCost
      if (movementStore.O.lt(cost)) return false
      movementStore.O = movementStore.O.sub(cost)
      this.umbrellaCount++
      oppositionStore.armorRating = this.umbrellaCount
      return true
    },

    buyFood(globalStore) {
      if (!this.canBuyFood) return false
      const cost = this.foodFlatCost
      if (globalStore.dollar.lt(cost)) return false
      globalStore.dollar = globalStore.dollar.sub(cost)
      this.foodSupply++
      return true
    },

    reset() {
      this.owned        = { broadcast: 0 }
      this.coreGroupTotal = 3
      this.coreToOrder  = 1
      this.umbrellaCount = 0
      this.foodSupply   = 0
      this.producersUnlocked = false
      this.umbrellaUnlocked  = false
      this.foodUnlocked      = false
    },
  },
})
