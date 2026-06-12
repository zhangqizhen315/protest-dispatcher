import { defineStore } from 'pinia'
import Decimal from '../lib/Decimal.js'
import { SOCIAL_AWAKENING_DIVISOR } from '../logic/constants.js'

export const usePrestigeStore = defineStore('prestige', {
  state: () => ({
    socialAwakening: new Decimal(0),
    prestigeCount:   0,
  }),
  actions: {
    calcAwakeningGain(peakP, compromiseC) {
      const base = peakP.div(SOCIAL_AWAKENING_DIVISOR).mul(compromiseC)
      const mult = new Decimal(1 + this.prestigeCount * 0.1)
      return base.mul(mult).floor().max(1)
    },
    applyPrestige(peakP, compromiseC) {
      const gain = this.calcAwakeningGain(peakP, compromiseC)
      this.socialAwakening = this.socialAwakening.add(gain)
      this.prestigeCount++
      return gain
    },
  },
})
