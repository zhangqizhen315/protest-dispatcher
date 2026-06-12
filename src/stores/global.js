import { defineStore } from 'pinia'
import Decimal from '../lib/Decimal.js'

export const useGlobalStore = defineStore('global', {
  state: () => ({
    dollar:         new Decimal(0),
    firedEvents:    new Set(),
    pendingEvent:   null,
    feedLogs:       [],
    tick:           0,
    dismissedHints: new Set(),
  }),
  actions: {
    addLog(text) {
      this.feedLogs.unshift({ id: Date.now() + Math.random(), text })
      if (this.feedLogs.length > 60) this.feedLogs.pop()
    },
    reset() {
      this.dollar       = new Decimal(0)
      this.firedEvents  = new Set()
      this.pendingEvent = null
      this.feedLogs     = []
      this.tick         = 0
    },
  },
})
