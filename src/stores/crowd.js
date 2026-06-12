import { defineStore } from 'pinia'
import {
  INITIAL_FATIGUE, INITIAL_FEAR, INITIAL_PASSION, INITIAL_ORDER,
  PASSION_MIN,
} from '../logic/constants.js'

export const useCrowdStore = defineStore('crowd', {
  state: () => ({
    Fatigue: INITIAL_FATIGUE,
    Fear:    INITIAL_FEAR,
    Passion: INITIAL_PASSION,
    Order:   INITIAL_ORDER,
  }),

  actions: {
    boostPassion(amount) {
      this.Passion = Math.min(100, this.Passion + amount)
    },
    boostOrder(amount) {
      this.Order = Math.min(100, this.Order + amount)
    },
    spikeFear(amount) {
      this.Fear = Math.min(100, this.Fear + amount)
    },
    reset() {
      this.Fatigue = INITIAL_FATIGUE
      this.Fear    = INITIAL_FEAR
      this.Passion = INITIAL_PASSION
      this.Order   = INITIAL_ORDER
    },
  },
})
