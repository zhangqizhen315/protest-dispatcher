import { defineStore } from 'pinia'

const SHOWN_KEY = 'pd-guide-shown'

function loadShown() {
  try { return new Set(JSON.parse(localStorage.getItem(SHOWN_KEY) || '[]')) } catch { return new Set() }
}
function saveShown(s) {
  try { localStorage.setItem(SHOWN_KEY, JSON.stringify([...s])) } catch {}
}

export const useTutorialStore = defineStore('tutorial', {
  state: () => ({
    pendingCard: null,
    shown: loadShown(),
  }),

  actions: {
    tryShow(id, card) {
      if (this.shown.has(id)) return
      if (this.pendingCard) return  // don't stack
      this.pendingCard = { id, ...card }
    },

    dismiss() {
      if (!this.pendingCard) return
      this.shown.add(this.pendingCard.id)
      saveShown(this.shown)
      this.pendingCard = null
    },

    hasShown(id) {
      return this.shown.has(id)
    },
  },
})
