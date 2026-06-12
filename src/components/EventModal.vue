<template>
  <Teleport to="body">
    <div class="event-overlay" :class="`type-${event.type || 'info'}`">
      <div class="event-topbar">
        <div class="topbar-left">
          <span class="live-dot" /><span class="live-label">LIVE</span>
          <span class="event-type-badge">{{ typeLabel }}</span>
        </div>
        <div v-if="hasChoices" class="topbar-right">
          <span class="countdown-label">自动选择剩余</span>
          <span class="countdown" :class="{ urgent: timeLeft <= 10 }">{{ timeLeft }}s</span>
        </div>
      </div>

      <div class="event-card" :class="`card-${event.type || 'info'}`">
        <div class="event-icon">{{ typeIcon }}</div>
        <h2 class="event-title">{{ event.title }}</h2>
        <div class="event-body">
          <p v-for="(para, i) in paragraphs" :key="i">{{ para }}</p>
        </div>
        <div v-if="hasChoices" class="choice-grid">
          <button v-for="(choice, i) in event.choices" :key="i" class="choice-card" :class="{ recommended: i===0 }" @click="choose(i)">
            <div class="choice-label">{{ choice.label }}</div>
            <div class="choice-desc">{{ choice.desc }}</div>
            <div v-if="choice.consequence" class="choice-consequence">{{ choice.consequence }}</div>
            <div v-if="i===0" class="recommended-badge">推荐</div>
          </button>
        </div>
        <div v-else class="dismiss-area">
          <button class="dismiss-btn" @click="dismiss">我明白了，继续行动</button>
        </div>
      </div>

      <div v-if="hasChoices" class="timer-bar">
        <div class="timer-fill" :style="{ width: (timeLeft/30*100)+'%' }" />
      </div>
    </div>
  </Teleport>
</template>
<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useGlobalStore } from '../stores/global.js'
const glo = useGlobalStore()
const event = computed(() => glo.pendingEvent)
const hasChoices = computed(() => event.value?.choices?.length > 0)
const TYPE_META = { info: { label:'重大进展', icon:'📣' }, crisis: { label:'紧急警报', icon:'🚨' }, victory: { label:'胜利时刻', icon:'🎉' } }
const typeLabel = computed(() => TYPE_META[event.value?.type]?.label ?? '事件')
const typeIcon  = computed(() => TYPE_META[event.value?.type]?.icon ?? '⚡')
const paragraphs = computed(() => (event.value?.body ?? '').split('\n').filter(s => s.trim()))
const timeLeft = ref(30)
let timer = null
function choose(i) {
  const ev = glo.pendingEvent; if (!ev) return
  const stores = window.__gameStores
  if (ev.choices?.[i]) { ev.choices[i].effect(stores); stores.global.addLog(`选择：${ev.choices[i].label}`) }
  glo.pendingEvent = null; clearInterval(timer)
}
function dismiss() {
  const ev = glo.pendingEvent; if (!ev) return
  const stores = window.__gameStores
  if (ev.effect) ev.effect(stores)
  glo.pendingEvent = null; clearInterval(timer)
}
function autoChoose() {
  const ev = glo.pendingEvent; if (!ev) return
  const stores = window.__gameStores
  const idx = ev.choices?.length > 1 ? 1 : 0
  if (ev.choices?.[idx]) { ev.choices[idx].effect(stores); stores.global.addLog(`超时自动执行：${ev.choices[idx].label}`) }
  glo.pendingEvent = null
}
onMounted(() => {
  if (!hasChoices.value) return
  timeLeft.value = 30
  timer = setInterval(() => { timeLeft.value--; if (timeLeft.value <= 0) { clearInterval(timer); autoChoose() } }, 1000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>
<style scoped>
.event-overlay { position: fixed; inset: 0; z-index: 300; display: flex; flex-direction: column; align-items: center; justify-content: center; animation: overlayIn 0.25s ease; backdrop-filter: blur(3px) brightness(0.35); }
@keyframes overlayIn { from{opacity:0} to{opacity:1} }
.type-crisis { box-shadow: inset 0 0 80px 20px rgba(200,30,30,0.35); animation: overlayIn 0.25s ease, crisisVignette 2s ease infinite; }
@keyframes crisisVignette { 0%,100%{box-shadow:inset 0 0 80px 20px rgba(200,30,30,0.25)} 50%{box-shadow:inset 0 0 120px 40px rgba(200,30,30,0.45)} }
.event-topbar { width: 100%; max-width: 640px; display: flex; align-items: center; justify-content: space-between; padding: 8px 20px; background: rgba(0,0,0,0.6); border-bottom: 1px solid rgba(255,255,255,0.06); }
.topbar-left { display: flex; align-items: center; gap: 8px; }
.live-dot { width: 8px; height: 8px; border-radius: 50%; background: #ff4444; animation: liveBlink 1s ease infinite; }
@keyframes liveBlink { 0%,100%{opacity:1} 50%{opacity:0.3} }
.live-label { font-size: 11px; font-weight: 800; color: #ff6666; letter-spacing: 2px; }
.event-type-badge { font-size: 11px; font-weight: 600; color: #aabbdd; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); border-radius: 4px; padding: 2px 8px; }
.type-crisis .event-type-badge { color: #ffaaaa; }
.topbar-right { display: flex; align-items: center; gap: 8px; }
.countdown-label { font-size: 11px; color: #556677; }
.countdown { font-size: 22px; font-weight: 800; color: #7aaaf0; min-width: 40px; text-align: right; }
.countdown.urgent { color: #ff5555; animation: urgentBlink 0.4s ease infinite; }
@keyframes urgentBlink { 0%,100%{opacity:1} 50%{opacity:0.4} }
.event-card { width: 100%; max-width: 640px; background: #10121e; padding: 32px 36px; animation: cardSlide 0.3s cubic-bezier(0.22,1,0.36,1); }
@keyframes cardSlide { from{transform:translateY(-20px);opacity:0} to{transform:none;opacity:1} }
.card-crisis { border-left: 3px solid #cc3333; border-right: 3px solid #cc3333; }
.card-info   { border-left: 3px solid #3366cc; border-right: 3px solid #3366cc; }
.event-icon { font-size: 40px; margin-bottom: 12px; display: block; animation: iconPop 0.4s 0.15s cubic-bezier(0.34,1.56,0.64,1) both; }
@keyframes iconPop { from{transform:scale(0.3);opacity:0} to{transform:scale(1);opacity:1} }
.event-title { font-size: 26px; font-weight: 800; color: #eeeeff; margin-bottom: 18px; line-height: 1.2; }
.card-crisis .event-title { color: #ffcccc; }
.card-info   .event-title { color: #ccddff; }
.event-body { margin-bottom: 24px; }
.event-body p { font-size: 14px; color: #8899bb; line-height: 1.8; margin-bottom: 10px; }
.event-body p:last-child { margin-bottom: 0 }
.choice-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.choice-card { position: relative; background: #181a2e; border: 1px solid #2a2a50; border-radius: 8px; padding: 16px; cursor: pointer; text-align: left; transition: all 0.15s; }
.choice-card:hover { border-color: #4a6abf; background: #1e2240; transform: translateY(-2px); }
.choice-card.recommended { border-color: #3a6abf; background: #151d38; }
.choice-label { font-size: 14px; font-weight: 600; color: #c8d8f8; margin-bottom: 8px; line-height: 1.3; }
.choice-desc { font-size: 12px; color: #7788aa; line-height: 1.6; margin-bottom: 10px; }
.choice-consequence { font-size: 11px; color: #556680; background: rgba(255,255,255,0.04); border-radius: 4px; padding: 4px 8px; border: 1px solid rgba(255,255,255,0.06); }
.recommended-badge { position: absolute; top: 8px; right: 8px; font-size: 10px; font-weight: 700; color: #80b0ff; background: rgba(60,100,220,0.25); border: 1px solid rgba(60,100,220,0.4); border-radius: 4px; padding: 2px 7px; letter-spacing: 1px; }
.dismiss-area { text-align: center; }
.dismiss-btn { background: rgba(60,100,180,0.2); border: 1px solid #3366bb; color: #99bbee; font-size: 14px; font-weight: 600; padding: 12px 40px; border-radius: 6px; cursor: pointer; transition: all 0.15s; }
.dismiss-btn:hover { background: rgba(60,100,180,0.35); border-color: #5588dd; color: #bbddff; }
.type-crisis .dismiss-btn { background: rgba(180,40,40,0.2); border-color: #883333; color: #ffaaaa; }
.type-crisis .dismiss-btn:hover { background: rgba(180,40,40,0.35); border-color: #bb5555; }
.timer-bar { width: 100%; max-width: 640px; height: 3px; background: rgba(255,255,255,0.06); }
.timer-fill { height: 100%; background: #5588cc; transition: width 1s linear; }
.type-crisis .timer-fill { background: #cc4444; }
</style>
