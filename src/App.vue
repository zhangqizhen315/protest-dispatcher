<template>
  <div class="app">
    <IntroScreen v-if="showIntro" @start="onStart" />

    <template v-else>
      <header class="game-header">
        <div class="game-brand">
          <span class="brand-icon">✊</span>
          <span class="brand-title">抗议调度</span>
          <span v-if="prestigeStore.prestigeCount > 0" class="brand-round">第 {{ prestigeStore.prestigeCount + 1 }} 轮</span>
        </div>
        <div class="header-tagline">反媒体垄断运动 · 2014</div>
      </header>

      <StatBar />

      <Transition name="freeze-bar">
        <div v-if="globalStore.pendingEvent" class="freeze-bar">
          <span>⏸</span> 游戏已暂停 — 等待你的决策
        </div>
      </Transition>

      <div class="main-grid" :class="{ frozen: globalStore.pendingEvent }">
        <div class="col-left"><UpgradePanel /></div>
        <div class="col-center">
          <ConnectionsPanel />
          <EventModal v-if="globalStore.pendingEvent" />
        </div>
        <div class="col-right"><NewsFeed /></div>
      </div>

      <!-- Click zone -->
      <div class="click-zone" ref="clickZoneRef">
        <div class="float-container">
          <TransitionGroup name="float">
            <div v-for="fb in clickFeedbacks" :key="fb.id" class="float-text" :style="{ left: fb.x+'px', top: fb.y+'px' }">
              +5 舆论
            </div>
          </TransitionGroup>
        </div>
        <button class="click-btn" :class="{ pulse: !logisticsStore.producersUnlocked }" @click="onSocialPost">
          <span class="click-icon">📢</span>
          <span class="click-label">社群发文</span>
          <span class="click-badge">+5 舆论</span>
        </button>
      </div>

      <GuideCard />
      <PrestigeModal v-if="showPrestige" :is-win="movementStore.isWon" @close="closePrestige" />

      <Transition name="banner">
        <div v-if="offlineSeconds > 0" class="offline-banner">
          <span>💤 离线 {{ formatTime(offlineSeconds) }}，运动在继续…</span>
          <button @click="offlineSeconds = 0">×</button>
        </div>
      </Transition>
    </template>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useMovementStore }  from './stores/movement.js'
import { useLogisticsStore } from './stores/logistics.js'
import { useOppositionStore } from './stores/opposition.js'
import { useGlobalStore }    from './stores/global.js'
import { usePrestigeStore }  from './stores/prestige.js'
import { useCrowdStore }     from './stores/crowd.js'
import { saveGame, loadGame, applyOffline, deleteSave } from './stores/save.js'
import {
  calcFatigueDelta, calcFearDelta, calcPassionDelta, calcOrderDelta,
  calcExposure, calcSupportDelta, calcCompromiseAdvance,
  calcInflowNew, calcScatterLoss, calcLossRate, calcOraw, clamp,
} from './logic/formulas.js'
import { TICK_MS, TICK_DT, INCOME_RATE, PASSION_MIN } from './logic/constants.js'
import Decimal from './lib/Decimal.js'

import IntroScreen      from './components/IntroScreen.vue'
import StatBar          from './components/StatBar.vue'
import UpgradePanel     from './components/UpgradePanel.vue'
import ConnectionsPanel from './components/ConnectionsPanel.vue'
import EventModal       from './components/EventModal.vue'
import NewsFeed         from './components/NewsFeed.vue'
import PrestigeModal    from './components/PrestigeModal.vue'
import GuideCard        from './components/GuideCard.vue'
import { useTutorialStore } from './stores/tutorial.js'

const movementStore   = useMovementStore()
const logisticsStore  = useLogisticsStore()
const oppositionStore = useOppositionStore()
const globalStore     = useGlobalStore()
const prestigeStore   = usePrestigeStore()
const crowdStore      = useCrowdStore()
const tutorialStore   = useTutorialStore()

window.__gameStores = {
  movement: movementStore, logistics: logisticsStore,
  opposition: oppositionStore, global: globalStore,
  prestige: prestigeStore, crowd: crowdStore, feed: globalStore,
}

// ─── Intro ────────────────────────────────────────────────────────────────────
const showIntro = ref(!localStorage.getItem('pd-seen-intro'))
function onStart() {
  localStorage.setItem('pd-seen-intro', '1')
  showIntro.value = false
}

// ─── Tutorial stages ──────────────────────────────────────────────────────────
// Stage 1: fires right after intro is dismissed (first playthrough only)
watch(showIntro, (nowHidden) => {
  if (!nowHidden) tutorialStore.tryShow('stage1', STAGE1_CARD)
})

// Stage 4: fires right after the teargas EventModal is dismissed
let teargasModalSeen = false
watch(() => globalStore.pendingEvent?.id, (id) => {
  if (id === 'teargas') { teargasModalSeen = true; return }
  if (!id && teargasModalSeen) {
    teargasModalSeen = false
    tutorialStore.tryShow('stage4', {
      stage: '第四阶段 · 危机洗礼',
      title: '🛡️ 催泪弹管理指南',
      body: `催泪弹正在持续消耗人群！三步应对策略：

① 左侧购买「**黄色雨伞**」→ 直接减少每秒伤亡
② 购买「**食物与水**」→ 降低疲劳积累速度
③ 调整分配：秩序过低时，增加「**维护秩序**」成员

【核心机制】
• 恐惧↑ → 人群散逸加速（高秩序可以抑制恐惧）
• 疲劳↑ → 激情↓ → 流入减少，曝光度下降
• 保持秩序 + 激情平衡，公众支持才不会崩塌！`,
      action: '明白，我来应对！',
    })
  }
})

// ─── Prestige ─────────────────────────────────────────────────────────────────
const showPrestige = ref(false)
watch(() => movementStore.isWon,  (v) => { if (v) showPrestige.value = true })
watch(() => movementStore.isLost, (v) => { if (v) showPrestige.value = true })
function closePrestige() { showPrestige.value = false }

// ─── Offline ──────────────────────────────────────────────────────────────────
const offlineSeconds = ref(0)

// ─── Click feedback ───────────────────────────────────────────────────────────
const clickFeedbacks = ref([])
const clickZoneRef   = ref(null)
let feedbackId = 0
function spawnFeedback() {
  const x = 60 + Math.random() * 100, y = 15 + Math.random() * 20
  const id = feedbackId++
  clickFeedbacks.value.push({ id, x, y })
  setTimeout(() => { clickFeedbacks.value = clickFeedbacks.value.filter(f => f.id !== id) }, 800)
}

// ─── Game loop ────────────────────────────────────────────────────────────────
function gameTick() {
  if (movementStore.isWon || movementStore.isLost) return
  if (globalStore.pendingEvent) return

  const crowd   = crowdStore
  const log     = logisticsStore
  const opp     = oppositionStore
  const mov     = movementStore

  // 1. Crowd attribute deltas
  const dFatigue = calcFatigueDelta(crowd, log, opp)
  const dFear    = calcFearDelta(crowd, opp)
  const dPassion = calcPassionDelta(crowd)
  const dOrder   = calcOrderDelta(crowd, log)

  // 2. Exposure (derived, no TICK_DT)
  const exposure = calcExposure(mov.P, crowd, log)

  // 3. Public support delta
  const dSupport = calcSupportDelta(exposure, crowd, mov.Support)

  // 4. Compromise (Support-driven)
  const dC = calcCompromiseAdvance(mov.Support)

  // 5. P dynamics
  const inflow   = calcInflowNew(log, crowd)
  const scatter  = calcScatterLoss(mov.P, crowd)
  const lossRate = calcLossRate(opp)
  const dP = inflow.sub(scatter).sub(lossRate).mul(TICK_DT)

  // 6. O generation (broadcasts only)
  const dO = calcOraw(log).mul(TICK_DT)

  // 7. Income
  const d$ = mov.P.mul(INCOME_RATE * TICK_DT)

  // Apply crowd attrs (clamped)
  crowdStore.Fatigue = clamp(crowd.Fatigue + dFatigue, 0, 100)
  crowdStore.Fear    = clamp(crowd.Fear    + dFear,    0, 100)
  crowdStore.Passion = clamp(crowd.Passion + dPassion, PASSION_MIN, 100)
  crowdStore.Order   = clamp(crowd.Order   + dOrder,   0, 100)

  // Apply main values
  movementStore.P       = mov.P.add(dP).max(0)
  movementStore.O       = mov.O.add(dO)
  movementStore.Support = clamp(mov.Support + dSupport, 0, 100)
  movementStore.C       = mov.C.add(dC).min(1)
  if (movementStore.P.gt(movementStore.peakP)) movementStore.peakP = movementStore.P
  globalStore.dollar    = globalStore.dollar.add(d$)
  globalStore.tick++

  // Win condition via C
  if (!movementStore.isWon && movementStore.C.gte(1)) {
    movementStore.isWon = true
    globalStore.addLog('🎉 妥协度达到 100%！政府宣布让步！运动胜利！')
  }

  // Loss: P collapses under teargas
  if (!movementStore.isLost && movementStore.P.lte(0) && opp.isTeargas) {
    movementStore.isLost = true
    globalStore.addLog('💔 运动暂时受挫，但历史不会忘记每一次抗争。')
  }

  movementStore.scanEvents(window.__gameStores)

  if (globalStore.tick % 600 === 0) saveGame(window.__gameStores)
}

let intervalId = null

function onSocialPost() {
  movementStore.O = movementStore.O.add(5)
  spawnFeedback()
}

function formatTime(s) {
  if (s < 60) return `${Math.round(s)}秒`
  if (s < 3600) return `${Math.floor(s/60)}分${Math.round(s%60)}秒`
  return `${Math.floor(s/3600)}小时${Math.floor((s%3600)/60)}分`
}

const STAGE1_CARD = {
  stage: '第一阶段 · 点燃星火',
  title: '🗺️ 认识你的战场',
  body: `界面分为三列：

【左侧 操控区】积累 **100 舆论** 后解锁。届时可以：分配核心成员、购买设备、补充物资。

【中央 三方态势】核心面板，实时显示：
• **抗议者**：激情 / 秩序 / 疲劳 / 恐惧 四项属性
• **公众**：支持度 > 50% 才能推动妥协
• **政府**：妥协度达 100% 运动胜利

【右侧 动态墙】重大事件日志，危机来临时必看。

现在：点击底部「**社群发文**」积累舆论，目标 **100**。`,
  action: '我知道了，开始行动！',
}

onMounted(() => {
  const savedAt = loadGame(window.__gameStores)
  if (savedAt) showIntro.value = false
  // For users who already bypassed intro, show Stage 1 guide if not yet seen
  if (!showIntro.value) {
    setTimeout(() => tutorialStore.tryShow('stage1', STAGE1_CARD), 400)
  }
  applyOffline(savedAt, gameTick, (elapsed) => {
    if (elapsed > 30) offlineSeconds.value = elapsed
    intervalId = setInterval(gameTick, TICK_MS)
  })
})

onBeforeUnmount(() => {
  clearInterval(intervalId)
  saveGame(window.__gameStores)
})
</script>

<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { background: #070a12; color: #d8d8f0; font-family: 'Segoe UI', system-ui, 'PingFang SC', sans-serif; min-height: 100vh; }

.app { max-width: 1100px; margin: 0 auto; padding: 12px; display: flex; flex-direction: column; gap: 10px; min-height: 100vh; }

.game-header { display: flex; align-items: center; justify-content: space-between; padding: 8px 16px; background: linear-gradient(90deg, #0d1628, #111830); border: 1px solid #1a2a50; border-radius: 8px; }
.game-brand { display: flex; align-items: center; gap: 8px; }
.brand-icon { font-size: 22px; }
.brand-title { font-size: 20px; font-weight: 800; background: linear-gradient(90deg, #7eb8f7, #f0c040); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.brand-round { font-size: 11px; color: #5580cc; background: rgba(80,120,200,0.15); border: 1px solid #2244aa; border-radius: 12px; padding: 2px 8px; }
.header-tagline { font-size: 12px; color: #445566; letter-spacing: 1px; }

.freeze-bar { display: flex; align-items: center; gap: 8px; padding: 6px 16px; background: rgba(180,120,0,0.15); border: 1px solid rgba(220,160,0,0.3); border-radius: 6px; font-size: 12px; font-weight: 600; color: #ccaa44; }
.freeze-bar-enter-active, .freeze-bar-leave-active { transition: all 0.3s; }
.freeze-bar-enter-from, .freeze-bar-leave-to { opacity: 0; transform: translateY(-6px); }

.main-grid { display: grid; grid-template-columns: 260px 1fr 220px; gap: 10px; flex: 1; }
.main-grid.frozen { opacity: 0.4; pointer-events: none; filter: blur(1px); transition: all 0.3s; }
.col-left, .col-center, .col-right { background: #0e0e1e; border: 1px solid #1e1e38; border-radius: 8px; padding: 12px; overflow-y: auto; max-height: 520px; }

.click-zone { position: relative; display: flex; justify-content: center; padding: 8px 0 4px; }
.float-container { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.float-text { position: absolute; font-size: 14px; font-weight: 700; color: #7eb8f7; text-shadow: 0 0 8px rgba(126,184,247,0.5); pointer-events: none; white-space: nowrap; }
.float-enter-active { animation: floatUp 0.8s ease forwards; }
@keyframes floatUp { 0%{opacity:1;transform:translateY(0) scale(1)} 60%{opacity:1;transform:translateY(-28px) scale(1.1)} 100%{opacity:0;transform:translateY(-50px) scale(0.9)} }

.click-btn { background: linear-gradient(180deg, #1e3a7f, #152a60); border: 1px solid #3a6abf; color: #c8deff; padding: 12px 40px; border-radius: 8px; cursor: pointer; font-size: 16px; display: flex; align-items: center; gap: 10px; transition: all 0.15s; user-select: none; box-shadow: 0 4px 16px rgba(50,100,200,0.2); }
.click-btn:hover { background: linear-gradient(180deg, #2a4a9f, #1e3a7f); border-color: #5a8adf; transform: translateY(-1px); }
.click-btn:active { transform: translateY(1px) scale(0.98); }
.click-btn.pulse { animation: clickPulse 2s ease infinite; }
@keyframes clickPulse { 0%,100%{box-shadow:0 4px 16px rgba(50,100,200,0.2);border-color:#3a6abf} 50%{box-shadow:0 4px 24px rgba(80,150,255,0.5);border-color:#7aaaf0} }
.click-icon { font-size: 20px; }
.click-label { font-weight: 600; letter-spacing: 0.5px; }
.click-badge { font-size: 12px; background: rgba(126,184,247,0.15); color: #7eb8f7; border: 1px solid rgba(126,184,247,0.3); border-radius: 12px; padding: 2px 10px; }

.offline-banner { background: rgba(30,60,30,0.9); border: 1px solid #4a7a4a; border-radius: 6px; padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; font-size: 13px; }
.offline-banner button { background: none; border: none; color: #aaa; cursor: pointer; font-size: 18px; line-height: 1; }
.banner-enter-active, .banner-leave-active { transition: all 0.4s; }
.banner-enter-from, .banner-leave-to { opacity: 0; transform: translateY(-10px); }
</style>
