<template>
  <div class="three-panel">
    <div class="panel-title">⚖️ 三方态势</div>

    <!-- ── 抗议者 ── -->
    <div class="entity-block protesters">
      <div class="entity-label">✊ 抗议者</div>
      <div class="attr-grid">
        <AttrBar label="激情" :value="crowd.Passion" color="#f0c040" />
        <AttrBar label="秩序" :value="crowd.Order"   color="#7eb8f7" />
        <AttrBar label="疲劳" :value="crowd.Fatigue" color="#cc8844" :danger="crowd.Fatigue > 60" />
        <AttrBar label="恐惧" :value="crowd.Fear"    color="#cc4444" :danger="crowd.Fear > 50" />
      </div>
      <div class="entity-sub">
        人数 {{ fmtP }} ·
        流入 +{{ inflowFmt }}/s ·
        散逸 {{ scatterFmt > 0 ? '-'+scatterFmt+'/s' : '无' }}
      </div>
    </div>

    <!-- ── 曝光度桥接 ── -->
    <div class="bridge">
      <div class="bridge-arrow">↓</div>
      <div class="bridge-info">
        曝光度 <strong>{{ exposureFmt }}</strong>
        × 秩序偏移 <strong :class="orderOffsetClass">{{ orderOffsetDisplay }}</strong>
      </div>
      <div class="bridge-arrow">↓</div>
    </div>

    <!-- ── 公众 ── -->
    <div class="entity-block public" :class="{ rising: supportDelta > 0.005, falling: supportDelta < -0.005 }">
      <div class="entity-label">🌍 公众</div>
      <div class="support-row">
        <div class="support-bar-wrap">
          <div class="support-bar">
            <div class="support-fill" :style="{ width: mov.Support.toFixed(1)+'%' }" :class="supportFillClass" />
            <div class="support-threshold" />
          </div>
          <div class="support-pct">{{ mov.Support.toFixed(0) }}%</div>
        </div>
      </div>
      <div class="entity-sub" :class="supportDelta > 0.005 ? 'positive' : supportDelta < -0.005 ? 'negative' : 'muted'">
        {{ supportDelta > 0.005 ? '▲ 上升中' : supportDelta < -0.005 ? '▼ 下降中' : '持平' }}
        · {{ mov.Support >= 50 ? '政府承压' : '需超过 50% 才能推动妥协' }}
      </div>
    </div>

    <!-- ── 妥协进度桥接 ── -->
    <div class="bridge" v-if="mov.Support >= 50">
      <div class="bridge-arrow green">↓</div>
      <div class="bridge-info green">
        妥协推进 <strong>+{{ cRateDisplay }}%/s</strong>
        · 还需约 {{ etaDisplay }}
      </div>
      <div class="bridge-arrow green">↓</div>
    </div>
    <div class="bridge stalled" v-else>
      <div class="bridge-info muted">支持度 < 50%，政府无压力</div>
    </div>

    <!-- ── 政府 ── -->
    <div class="entity-block government">
      <div class="entity-label">🏛️ 政府</div>
      <div class="c-bar-wrap">
        <div class="c-bar"><div class="c-fill" :style="{ width: cPct+'%' }" /></div>
        <div class="c-pct">{{ cPct }}%</div>
      </div>
      <div class="entity-sub" :class="opp.isTeargas ? 'negative' : 'muted'">
        {{ opp.isTeargas
          ? (opp.teargasSuppressed ? '🌂 催泪弹 (已压制)' : `🚨 催泪弹激活 -${lossRateFmt}/s`)
          : '局势尚稳'
        }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useMovementStore }   from '../stores/movement.js'
import { useLogisticsStore }  from '../stores/logistics.js'
import { useOppositionStore } from '../stores/opposition.js'
import { useCrowdStore }      from '../stores/crowd.js'
import { calcInflowNew, calcScatterLoss, calcExposure, calcLossRate } from '../logic/formulas.js'
import { COMPROMISE_RATE, COMPROMISE_THRESHOLD } from '../logic/constants.js'
import AttrBar from './AttrBar.vue'

const mov    = useMovementStore()
const log    = useLogisticsStore()
const opp    = useOppositionStore()
const crowd  = useCrowdStore()

// Derived
const inflow   = computed(() => calcInflowNew(log, crowd).toNumber())
const scatter  = computed(() => calcScatterLoss(mov.P, crowd).toNumber())
const lossRate = computed(() => calcLossRate(opp).toNumber())
const exposure = computed(() => calcExposure(mov.P, crowd, log))

const orderOffset     = computed(() => (crowd.Order - 50) / 50)
const orderOffsetDisplay = computed(() => {
  const pct = (orderOffset.value * 100).toFixed(0)
  return (orderOffset.value >= 0 ? '+' : '') + pct + '%'
})
const orderOffsetClass = computed(() => orderOffset.value >= 0 ? 'positive' : 'negative')

const cPct = computed(() => (mov.C.toNumber() * 100).toFixed(1))
const cRate = computed(() => {
  if (mov.Support <= COMPROMISE_THRESHOLD) return 0
  return (mov.Support - COMPROMISE_THRESHOLD) / (100 - COMPROMISE_THRESHOLD) * COMPROMISE_RATE
})
const cRateDisplay = computed(() => (cRate.value * 100).toFixed(3))

const etaSeconds = computed(() => {
  if (cRate.value <= 0 || mov.C.gte(1)) return 0
  return (1 - mov.C.toNumber()) / cRate.value
})
const etaDisplay = computed(() => {
  const s = etaSeconds.value
  if (s <= 0) return '—'
  if (s < 60) return `${Math.ceil(s)}秒`
  return `${Math.floor(s/60)}分${Math.ceil(s%60)}秒`
})

const fmtP        = computed(() => mov.P.toString())
const inflowFmt   = computed(() => inflow.value.toFixed(1))
const scatterFmt  = computed(() => scatter.value.toFixed(2))
const lossRateFmt = computed(() => lossRate.value.toFixed(0))
const exposureFmt = computed(() => exposure.value.toFixed(1))

const supportFillClass = computed(() => mov.Support >= 70 ? 'high' : mov.Support >= 50 ? 'mid' : 'low')

const supportDelta = ref(0)
watch(() => mov.Support, (n, o) => { supportDelta.value = n - o })
</script>

<style scoped>
.three-panel { display: flex; flex-direction: column; gap: 8px; }
.panel-title { font-size: 11px; font-weight: 600; color: #445566; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 4px; }

/* ── Entity blocks ── */
.entity-block { background: rgba(255,255,255,0.02); border: 1px solid #1e1e38; border-radius: 8px; padding: 10px 12px; }
.protesters { border-left: 2px solid #4488cc; }
.public     { border-left: 2px solid #ccaa44; transition: border-color 0.4s; }
.public.rising  { border-left-color: #44cc88; }
.public.falling { border-left-color: #cc4444; }
.government { border-left: 2px solid #6644aa; }

.entity-label { font-size: 12px; font-weight: 700; color: #8899bb; margin-bottom: 8px; }

.attr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 10px; margin-bottom: 6px; }
.entity-sub { font-size: 11px; color: #556677; margin-top: 4px; }
.positive { color: #50cc80; } .negative { color: #ff6060; } .muted { color: #556677; }

/* ── Support bar ── */
.support-row { margin-bottom: 5px; }
.support-bar-wrap { display: flex; align-items: center; gap: 6px; }
.support-bar { flex: 1; height: 10px; background: #141428; border-radius: 5px; overflow: visible; position: relative; }
.support-fill { height: 100%; border-radius: 5px; transition: width 0.4s ease; }
.support-fill.low  { background: #663322; }
.support-fill.mid  { background: #cc9922; }
.support-fill.high { background: #33aa66; }
.support-threshold {
  position: absolute;
  left: 50%; top: -3px;
  width: 2px; height: calc(100% + 6px);
  background: rgba(255,255,255,0.25);
  border-radius: 1px;
}
.support-pct { font-size: 13px; font-weight: 700; color: #ccaa44; min-width: 32px; text-align: right; }

/* ── Bridge ── */
.bridge { text-align: center; padding: 3px 0; }
.bridge-arrow { font-size: 14px; color: #334455; line-height: 1; }
.bridge-arrow.green { color: #44cc88; }
.bridge-info { font-size: 11px; color: #556677; }
.bridge-info.green { color: #80ddaa; }
.bridge-info strong { font-weight: 700; }
.bridge.stalled .bridge-info { color: #445566; font-style: italic; }

/* ── Compromise bar ── */
.c-bar-wrap { display: flex; align-items: center; gap: 6px; margin-bottom: 5px; }
.c-bar { flex: 1; height: 10px; background: #141428; border-radius: 5px; overflow: hidden; border: 1px solid #1e1e3a; }
.c-fill { height: 100%; background: linear-gradient(90deg, #1a4a9f, #4a9aef, #7eb8f7); background-size: 200% 100%; animation: shimmer 3s linear infinite; transition: width 0.5s ease; }
@keyframes shimmer { 0%{background-position:100% 0} 100%{background-position:-100% 0} }
.c-pct { font-size: 13px; font-weight: 700; color: #7eb8f7; min-width: 38px; text-align: right; }
</style>
