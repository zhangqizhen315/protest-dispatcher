<template>
  <div class="stat-bar">
    <!-- 游行人数 -->
    <div class="stat-item" :class="{ alert: teargasDanger, grow: pGrowing }">
      <div class="stat-label">游行人数</div>
      <div class="stat-value">{{ fmtP }}</div>
      <div class="stat-sub" :class="netFlowClass">{{ netFlowDisplay }}</div>
    </div>

    <!-- 公众支持度 -->
    <div class="stat-item" :class="{ grow: sGrowing }">
      <div class="stat-label">公众支持</div>
      <div class="stat-value support-val">{{ supportPct }}%</div>
      <div class="stat-sub" :class="supportTrendClass">{{ supportTrend }}</div>
    </div>

    <!-- 妥协度（大居中）-->
    <div class="stat-item stat-center">
      <div class="stat-label">政府妥协度</div>
      <div class="stat-value big">{{ cPct }}%</div>
      <div class="mini-progress"><div class="mini-fill" :style="{ width: cPct+'%' }" /></div>
    </div>

    <!-- 经费 -->
    <div class="stat-item">
      <div class="stat-label">运动经费</div>
      <div class="stat-value">¥{{ fmtDollar }}</div>
      <div class="stat-sub muted">+{{ dollarRate }}/s</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useMovementStore }   from '../stores/movement.js'
import { useLogisticsStore }  from '../stores/logistics.js'
import { useOppositionStore } from '../stores/opposition.js'
import { useGlobalStore }     from '../stores/global.js'
import { useCrowdStore }      from '../stores/crowd.js'
import { calcInflowNew, calcLossRate, calcScatterLoss } from '../logic/formulas.js'
import { INCOME_RATE } from '../logic/constants.js'

const mov = useMovementStore()
const log = useLogisticsStore()
const opp = useOppositionStore()
const glo = useGlobalStore()
const crd = useCrowdStore()

const cPct       = computed(() => (mov.C.toNumber() * 100).toFixed(1))
const supportPct = computed(() => mov.Support.toFixed(0))
const fmtP       = computed(() => fmt(mov.P.toNumber()))
const fmtDollar  = computed(() => fmt(glo.dollar.toNumber()))
const dollarRate = computed(() => (mov.P.toNumber() * INCOME_RATE).toFixed(2))

const inflow    = computed(() => calcInflowNew(log, crd).toNumber())
const scatter   = computed(() => calcScatterLoss(mov.P, crd).toNumber())
const lossRate  = computed(() => calcLossRate(opp).toNumber())
const netFlow   = computed(() => inflow.value - scatter.value - lossRate.value)

const netFlowDisplay = computed(() => {
  const n = netFlow.value
  if (Math.abs(n) < 0.05) return '持平'
  return (n > 0 ? '+' : '') + n.toFixed(1) + '/s'
})
const netFlowClass = computed(() => netFlow.value > 0 ? 'positive' : netFlow.value < -0.05 ? 'negative' : 'muted')

const teargasDanger = computed(() => opp.isTeargas && !opp.teargasSuppressed)

// Support trend
const prevSupport = ref(mov.Support)
const supportDelta = ref(0)
watch(() => mov.Support, (n, o) => { supportDelta.value = n - o })
const supportTrend = computed(() => {
  const d = supportDelta.value
  if (Math.abs(d) < 0.005) return '持平'
  return d > 0 ? `▲ 上升中` : `▼ 下降中`
})
const supportTrendClass = computed(() => supportDelta.value > 0.005 ? 'positive' : supportDelta.value < -0.005 ? 'negative' : 'muted')

// Flash animations
const pGrowing = ref(false), sGrowing = ref(false)
let pT = null, sT = null
watch(() => mov.P.toNumber(), (n, o) => {
  if (n > o) { pGrowing.value = true; clearTimeout(pT); pT = setTimeout(() => pGrowing.value = false, 200) }
})
watch(() => mov.Support, (n, o) => {
  if (n > o + 0.1) { sGrowing.value = true; clearTimeout(sT); sT = setTimeout(() => sGrowing.value = false, 250) }
})

function fmt(n) {
  if (!isFinite(n)) return '∞'
  if (n >= 1e6) return (n/1e6).toFixed(2)+'M'
  if (n >= 1e3) return (n/1e3).toFixed(1)+'K'
  return Math.floor(n).toString()
}
</script>

<style scoped>
.stat-bar { display: flex; gap: 2px; background: #0c0c1e; border: 1px solid #1a1a38; border-radius: 10px; padding: 4px; }
.stat-item { flex: 1; text-align: center; padding: 10px 12px; border-radius: 7px; transition: background 0.2s; }
.stat-item.alert { background: rgba(180,30,30,0.18); animation: alertFlash 1.2s ease infinite; }
@keyframes alertFlash { 0%,100%{background:rgba(180,30,30,0.12)} 50%{background:rgba(180,30,30,0.28)} }
.stat-item.grow .stat-value { animation: popGrow 0.2s ease; }
@keyframes popGrow { 0%{transform:scale(1)} 50%{transform:scale(1.08);color:#7eb8f7} 100%{transform:scale(1)} }
.stat-center { background: rgba(20,40,80,0.4); border: 1px solid rgba(60,100,180,0.3); }
.stat-label { font-size: 10px; color: #556688; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 4px; }
.stat-value { font-size: 24px; font-weight: 800; color: #e8e8ff; font-variant-numeric: tabular-nums; }
.stat-value.big { font-size: 28px; color: #7eb8f7; }
.support-val { color: #f0c080; }
.stat-sub { font-size: 12px; margin-top: 3px; font-weight: 500; }
.positive { color: #50cc70; } .negative { color: #ff6060; } .muted { color: #445566; }
.mini-progress { height: 3px; background: #1a2a50; border-radius: 2px; margin-top: 6px; overflow: hidden; }
.mini-fill { height: 100%; background: linear-gradient(90deg, #2a5aaf, #7eb8f7); transition: width 0.5s ease; }
</style>
