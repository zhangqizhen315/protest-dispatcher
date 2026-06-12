import { defineStore } from 'pinia'
import Decimal from '../lib/Decimal.js'
import { INITIAL_P, INITIAL_O, INITIAL_SUPPORT } from '../logic/constants.js'
import { EVENTS } from '../logic/events.js'

export const useMovementStore = defineStore('movement', {
  state: () => ({
    P:       new Decimal(INITIAL_P),
    O:       new Decimal(INITIAL_O),
    C:       new Decimal(0),
    Support: INITIAL_SUPPORT,   // public support [0, 100], plain number
    peakP:   new Decimal(INITIAL_P),
    isWon:   false,
    isLost:  false,
  }),

  getters: {
    compromisePct: (s) => (s.C.toNumber() * 100).toFixed(1),
  },

  actions: {
    triggerWin() {
      this.C = new Decimal(1)
      this.isWon = true
    },

    scanEvents(stores) {
      const state = {
        P:        this.P,
        O:        this.O,
        C:        this.C,
        Support:  this.Support,
        Fatigue:  stores.crowd?.Fatigue ?? 0,
        Fear:     stores.crowd?.Fear    ?? 10,
        Passion:  stores.crowd?.Passion ?? 80,
        Order:    stores.crowd?.Order   ?? 60,
        isTeargas: stores.opposition.isTeargas,
      }
      for (const event of EVENTS) {
        if (stores.global.firedEvents.has(event.id)) continue
        if (!event.trigger(state)) continue

        stores.global.firedEvents.add(event.id)
        stores.global.addLog(event.log)

        if (event.modal || (event.choices && event.choices.length > 0)) {
          stores.global.pendingEvent = event
          break  // show one modal at a time; remaining events fire on next scan
        } else {
          event.effect(stores)
        }
      }
    },

    reset() {
      this.P       = new Decimal(INITIAL_P)
      this.O       = new Decimal(INITIAL_O)
      this.C       = new Decimal(0)
      this.Support = INITIAL_SUPPORT
      this.peakP   = new Decimal(INITIAL_P)
      this.isWon   = false
      this.isLost  = false
    },
  },
})
