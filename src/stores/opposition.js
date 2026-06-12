import { defineStore } from 'pinia'
import { TEARGAS_POLICE, TEARGAS_TACTICS } from '../logic/constants.js'
import Decimal from '../lib/Decimal.js'

export const useOppositionStore = defineStore('opposition', {
  state: () => ({
    isTeargas:     false,
    armorRating:   0,
    policeForce:   0,
    weaponTactics: 1.0,
  }),
  getters: {
    lossRate: (s) => {
      if (!s.isTeargas) return new Decimal(0)
      return new Decimal(s.policeForce * s.weaponTactics / (1 + s.armorRating))
    },
    teargasSuppressed: (s) => s.isTeargas && s.armorRating >= 3,
  },
  actions: {
    activateTeargas() {
      this.isTeargas     = true
      this.policeForce   = TEARGAS_POLICE
      this.weaponTactics = TEARGAS_TACTICS
    },
    reset() {
      this.isTeargas     = false
      this.armorRating   = 0
      this.policeForce   = 0
      this.weaponTactics = 1.0
    },
  },
})
