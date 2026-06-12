<template>
  <div class="modal-overlay">
    <div class="modal" :class="isWin ? 'win' : 'loss'">
      <div class="modal-icon">{{ isWin ? '🎉' : '💔' }}</div>
      <div class="modal-title">{{ isWin ? '诉求初步实现！' : '运动暂时受挫' }}</div>
      <div class="modal-subtitle">{{ isWin ? '运动成果凝结为「社会觉醒度」，下次从更高起点出发。' : '但历史不会忘记每一次抗争。觉醒的种子已种下。' }}</div>
      <div class="stats-summary">
        <div class="stat-row"><span>峰值人数</span><span>{{ movStore.peakP }}</span></div>
        <div class="stat-row"><span>公众支持</span><span>{{ movStore.Support.toFixed(0) }}%</span></div>
        <div class="stat-row"><span>妥协度</span><span>{{ (movStore.C.toNumber()*100).toFixed(1) }}%</span></div>
        <div class="stat-row highlight"><span>获得社会觉醒度</span><span>+{{ awakenGain }}</span></div>
      </div>
      <button class="prestige-btn" :class="isWin ? 'win' : 'loss'" @click="onConfirm">
        {{ isWin ? '✨ 确认转生' : '🔄 继续抗争' }}
      </button>
    </div>
  </div>
</template>
<script setup>
import { computed } from 'vue'
import { useMovementStore }  from '../stores/movement.js'
import { useLogisticsStore } from '../stores/logistics.js'
import { useOppositionStore } from '../stores/opposition.js'
import { useGlobalStore }    from '../stores/global.js'
import { usePrestigeStore }  from '../stores/prestige.js'
import { useCrowdStore }     from '../stores/crowd.js'
import { deleteSave } from '../stores/save.js'
const props = defineProps({ isWin: Boolean })
const emit  = defineEmits(['close'])
const movStore  = useMovementStore()
const logStore  = useLogisticsStore()
const oppStore  = useOppositionStore()
const gloStore  = useGlobalStore()
const presStore = usePrestigeStore()
const crdStore  = useCrowdStore()
const awakenGain = computed(() => presStore.calcAwakeningGain(movStore.peakP, movStore.C).toString())
function onConfirm() {
  presStore.applyPrestige(movStore.peakP, movStore.C)
  movStore.reset(); logStore.reset(); oppStore.reset(); gloStore.reset(); crdStore.reset()
  gloStore.addLog('新的一轮运动开始了。历史将铭记上一次的抗争。')
  deleteSave(); emit('close')
}
</script>
<style scoped>
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center; z-index: 200; }
.modal { background: #14142a; border-radius: 12px; padding: 32px; max-width: 380px; width: 90%; text-align: center; box-shadow: 0 12px 48px rgba(0,0,80,0.6); }
.modal.win  { border: 2px solid #c0a030; box-shadow: 0 12px 48px rgba(180,120,0,0.4); }
.modal.loss { border: 2px solid #663333; box-shadow: 0 12px 48px rgba(100,0,0,0.4); }
.modal-icon { font-size: 48px; margin-bottom: 12px; }
.modal-title { font-size: 22px; font-weight: 700; margin-bottom: 8px; }
.win .modal-title  { color: #f0c040; }
.loss .modal-title { color: #cc6666; }
.modal-subtitle { font-size: 13px; color: #9999bb; line-height: 1.6; margin-bottom: 20px; }
.stats-summary { background: #1a1a2e; border-radius: 8px; padding: 12px 16px; margin-bottom: 20px; text-align: left; }
.stat-row { display: flex; justify-content: space-between; font-size: 13px; color: #8888aa; padding: 4px 0; }
.stat-row.highlight { color: #ffffcc; font-weight: 600; border-top: 1px solid #2a2a44; margin-top: 6px; padding-top: 10px; }
.prestige-btn { width: 100%; padding: 12px; border-radius: 8px; border: none; cursor: pointer; font-size: 15px; font-weight: 600; transition: filter 0.2s; }
.prestige-btn:hover { filter: brightness(1.2); }
.prestige-btn.win  { background: #c0a030; color: #fff8e0; }
.prestige-btn.loss { background: #7a2222; color: #ffcccc; }
</style>
