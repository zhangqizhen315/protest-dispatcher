<template>
  <div class="upgrade-card" :class="{ maxed: isMaxed, affordable: canBuy && !isMaxed, urgent }">
    <div class="card-header">
      <div class="card-meta">
        <div class="card-title">{{ title }}</div>
        <div class="card-desc">{{ desc }}</div>
      </div>
      <div class="card-count" :class="{ maxed: isMaxed }">
        {{ isMaxed ? '满' : count }}<span v-if="maxCount > 0" class="count-max">/{{ maxCount }}</span>
      </div>
    </div>
    <div class="card-footer">
      <span class="card-effect">{{ effect }}</span>
      <div class="buy-area">
        <div v-if="!canBuy && !isMaxed && shortage > 0" class="shortage">还差 {{ Math.ceil(shortage) }} {{ costUnit }}</div>
        <button class="buy-btn" :disabled="!canBuy || isMaxed" @click="onBuy" :class="{ flash: flashing }">
          {{ isMaxed ? '已满' : `${costUnit} ${costNum}` }}
        </button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue'
const props = defineProps({
  title: String, desc: String, count: { type: Number, default: 0 },
  maxCount: { type: Number, default: 0 }, cost: Object, costUnit: String,
  effect: String, canBuy: Boolean, urgent: { type: Boolean, default: false },
  currentO: Object,
})
const emit = defineEmits(['buy'])
const isMaxed  = computed(() => props.maxCount > 0 && props.count >= props.maxCount)
const costNum  = computed(() => props.cost ? Math.ceil(props.cost.toNumber()) : 0)
const shortage = computed(() => {
  if (!props.currentO || !props.cost) return 0
  const diff = props.cost.toNumber() - props.currentO.toNumber()
  return diff > 0 ? diff : 0
})
const flashing = ref(false)
function onBuy() {
  if (!props.canBuy || isMaxed.value) return
  flashing.value = true
  setTimeout(() => { flashing.value = false }, 400)
  emit('buy')
}
</script>
<style scoped>
.upgrade-card { background: #111122; border: 1px solid #222244; border-radius: 7px; padding: 9px 11px; margin-bottom: 6px; transition: border-color 0.2s; }
.upgrade-card.affordable { border-color: #2a3a6a; }
.upgrade-card.affordable:hover { border-color: #4a5a9a; background: #16182e; }
.upgrade-card.maxed { opacity: 0.4; pointer-events: none; }
.upgrade-card.urgent { border-color: #883333; animation: urgentPulse 1.5s ease infinite; }
@keyframes urgentPulse { 0%,100%{border-color:#883333} 50%{border-color:#cc5555;box-shadow:0 0 10px rgba(200,50,50,0.25)} }
.card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 7px; gap: 8px; }
.card-meta { flex: 1; min-width: 0; }
.card-title { font-size: 13px; font-weight: 600; color: #bbc8e8; }
.card-desc  { font-size: 11px; color: #556677; margin-top: 2px; }
.card-count { font-size: 20px; font-weight: 800; color: #6688cc; }
.card-count.maxed { color: #446644; }
.count-max { font-size: 11px; color: #445566; font-weight: 400; }
.card-footer { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.card-effect { font-size: 11px; color: #50aa70; flex-shrink: 0; }
.buy-area { display: flex; flex-direction: column; align-items: flex-end; gap: 3px; }
.shortage { font-size: 10px; color: #886644; font-weight: 500; }
.buy-btn { background: #1e3060; border: 1px solid #3a5a9a; color: #99bbee; padding: 5px 14px; border-radius: 5px; cursor: pointer; font-size: 12px; font-weight: 600; transition: all 0.12s; white-space: nowrap; }
.buy-btn:hover:not(:disabled) { background: #2a4080; border-color: #5a7abf; color: #bbddff; }
.buy-btn:disabled { opacity: 0.3; cursor: default; }
.buy-btn.flash { animation: buyFlash 0.4s ease; }
@keyframes buyFlash { 0%{background:#1e3060} 25%{background:#aa3333;border-color:#ff6666;color:#ffcccc} 100%{background:#1e3060} }
.urgent .buy-btn:not(:disabled) { background: #5a1515; border-color: #aa3333; color: #ffbbbb; }
</style>
