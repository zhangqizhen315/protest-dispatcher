<template>
  <div class="upgrade-panel">

    <!-- 危机横幅 -->
    <div v-if="crisisUrgent" class="crisis-banner">
      <div class="crisis-title">🚨 催泪弹激活！</div>
      <div class="crisis-body">
        每秒 <strong>{{ lossRateFmt }}</strong> 人流失。购买雨伞可减少伤亡。
        <template v-if="oShortage > 0">还差 <strong>{{ oShortage }} 舆论</strong>。</template>
      </div>
    </div>

    <!-- 未解锁时 -->
    <div v-if="!log.producersUnlocked" class="locked-hint">
      <div class="lock-icon">🔒</div>
      <div class="lock-text">积累 <strong>100 舆论</strong> 解锁指挥系统</div>
      <div class="o-progress">
        <div class="o-fill" :style="{ width: Math.min(100, mov.O.toNumber())+'%' }" />
        <span>{{ Math.floor(mov.O.toNumber()) }} / 100</span>
      </div>
      <div class="lock-tip">👇 先点击下方「社群发文」</div>
    </div>

    <!-- 解锁后 -->
    <template v-if="log.producersUnlocked">

      <!-- 核心小组分配 -->
      <div class="section-label">核心小组分配</div>
      <div class="allocation-block">
        <div class="alloc-total">总人力：{{ log.coreGroupTotal }} 人</div>
        <div class="alloc-row">
          <div class="alloc-role">
            <div class="role-name">🛡️ 维护秩序</div>
            <div class="role-effect">+{{ orderEffect.toFixed(1) }} 秩序/s</div>
          </div>
          <div class="alloc-controls">
            <button class="alloc-btn" @click="log.decreaseOrder()" :disabled="log.coreToOrder <= 0">−</button>
            <span class="alloc-num">{{ log.coreToOrder }}</span>
            <button class="alloc-btn" @click="log.increaseOrder()" :disabled="log.coreToOrder >= log.coreGroupTotal">+</button>
          </div>
        </div>
        <div class="alloc-row">
          <div class="alloc-role">
            <div class="role-name">📣 舆论运营</div>
            <div class="role-effect">+{{ opinionEffect.toFixed(1) }} 人/s</div>
          </div>
          <div class="alloc-controls">
            <button class="alloc-btn" @click="log.increaseOrder()" :disabled="log.coreToOpinion <= 0">−</button>
            <span class="alloc-num">{{ log.coreToOpinion }}</span>
            <button class="alloc-btn" @click="log.decreaseOrder()" :disabled="log.coreToOrder >= log.coreGroupTotal">+</button>
          </div>
        </div>
      </div>

      <!-- 招募成员 -->
      <div class="section-label">人力扩充</div>
      <UpgradeCard
        title="招募核心成员"
        desc="增加可分配人力"
        :count="log.coreGroupTotal"
        :cost="log.coreCost"
        cost-unit="舆论"
        :current-o="mov.O"
        :effect="`下一人：第 ${log.coreGroupTotal+1} 位成员`"
        :can-buy="mov.O.gte(log.coreCost)"
        @buy="log.buyCore(mov)"
      />

      <!-- 宣传设备 -->
      <div class="section-label">宣传设备</div>
      <UpgradeCard
        title="大喇叭广播"
        desc="+10 舆论/s · +5 曝光度"
        :count="log.owned.broadcast"
        :cost="log.broadcastCost"
        cost-unit="舆论"
        :current-o="mov.O"
        :effect="`已有 ${log.owned.broadcast} 台`"
        :can-buy="mov.O.gte(log.broadcastCost)"
        @buy="log.buyBroadcast(mov)"
      />
    </template>

    <!-- 防御装备 -->
    <template v-if="log.umbrellaUnlocked">
      <div class="section-label" :class="{ urgent: crisisUrgent }">
        防御装备{{ crisisUrgent ? ' — ⚠ 优先' : '' }}
      </div>
      <UpgradeCard
        title="黄色雨伞"
        desc="减少催泪弹直接伤亡"
        :count="log.umbrellaCount"
        :max-count="5"
        :cost="log.umbrellaFlatCost"
        cost-unit="舆论"
        :current-o="mov.O"
        :effect="`装备 ${log.umbrellaCount}/5`"
        :can-buy="mov.O.gte(log.umbrellaFlatCost) && log.umbrellaCount < 5"
        :urgent="crisisUrgent && log.umbrellaCount < 3"
        @buy="log.buyUmbrella(mov, opp)"
      />
    </template>

    <!-- 物资保障 -->
    <template v-if="log.foodUnlocked">
      <div class="section-label">物资保障</div>
      <UpgradeCard
        title="食物与水"
        desc="每单位 -0.30 疲劳/s"
        :count="log.foodSupply"
        :max-count="5"
        :cost="log.foodFlatCost"
        cost-unit="¥"
        :current-o="glo.dollar"
        :effect="`已有 ${log.foodSupply}/5 单位`"
        :can-buy="glo.dollar.gte(log.foodFlatCost) && log.foodSupply < 5"
        @buy="log.buyFood(glo)"
      />
    </template>

    <!-- O 资源摘要 -->
    <div v-if="log.producersUnlocked" class="o-summary">
      <div class="o-row"><span>当前舆论</span><span class="o-val">{{ Math.floor(mov.O.toNumber()) }}</span></div>
      <div class="o-row muted"><span>广播产出</span><span>+{{ broadcastRate }}/s</span></div>
    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useMovementStore }   from '../stores/movement.js'
import { useLogisticsStore }  from '../stores/logistics.js'
import { useOppositionStore } from '../stores/opposition.js'
import { useGlobalStore }     from '../stores/global.js'
import { useCrowdStore }      from '../stores/crowd.js'
import { calcLossRate }       from '../logic/formulas.js'
import { ORDER_CORE_MAINT, ORDER_ENTROPY, ORDER_PASSION_CHAOS, PASSION_INFLOW_COEFF } from '../logic/constants.js'
import UpgradeCard from './UpgradeCard.vue'

const mov = useMovementStore()
const log = useLogisticsStore()
const opp = useOppositionStore()
const glo = useGlobalStore()
const crd = useCrowdStore()

const lossRate    = computed(() => calcLossRate(opp).toNumber())
const lossRateFmt = computed(() => lossRate.value.toFixed(0))

const crisisUrgent = computed(() => opp.isTeargas && !opp.teargasSuppressed && log.umbrellaCount < 3)
const oShortage    = computed(() => {
  const need = log.umbrellaFlatCost.toNumber() - mov.O.toNumber()
  return need > 0 ? Math.ceil(need) : 0
})

// Show live effects of allocation
const orderEffect  = computed(() =>
  Math.max(0, log.coreToOrder * ORDER_CORE_MAINT - ORDER_ENTROPY - ORDER_PASSION_CHAOS * crd.Passion)
)
const opinionEffect = computed(() =>
  log.coreToOpinion * (crd.Passion / 50) * PASSION_INFLOW_COEFF
)
const broadcastRate = computed(() => log.owned.broadcast * 10)
</script>

<style scoped>
.upgrade-panel { display: flex; flex-direction: column; gap: 6px; }

.crisis-banner { background: rgba(160,30,30,0.18); border: 1px solid #883333; border-radius: 7px; padding: 10px 12px; animation: crisisPulse 1.5s ease infinite; }
@keyframes crisisPulse { 0%,100%{border-color:#883333} 50%{border-color:#cc5555} }
.crisis-title { font-size: 13px; font-weight: 700; color: #ff8888; margin-bottom: 4px; }
.crisis-body { font-size: 12px; color: #cc8888; line-height: 1.6; }
.crisis-body strong { color: #ffbbbb; }

.section-label { font-size: 10px; color: #445566; text-transform: uppercase; letter-spacing: 1.5px; padding-top: 6px; border-top: 1px solid #181828; }
.section-label.urgent { color: #cc6666; }

.locked-hint { color: #8899bb; font-size: 13px; padding: 14px 12px; border: 1px dashed #1e2844; border-radius: 8px; text-align: center; background: rgba(15,25,50,0.3); }
.lock-icon { font-size: 22px; margin-bottom: 8px; }
.lock-text { font-size: 13px; color: #6677aa; line-height: 1.5; margin-bottom: 10px; }
.lock-text strong { color: #7eb8f7; }
.lock-tip { font-size: 12px; color: #3a5070; margin-top: 8px; animation: breathe 2s ease infinite; }
@keyframes breathe { 0%,100%{opacity:1} 50%{opacity:0.4} }
.o-progress { position: relative; background: #0e1220; border-radius: 4px; height: 18px; overflow: hidden; border: 1px solid #1a2440; }
.o-fill { height: 100%; background: linear-gradient(90deg, #2a4a9f, #5a8adf); transition: width 0.3s; }
.o-progress span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; color: #c0d0ee; }

/* Allocation */
.allocation-block { background: rgba(255,255,255,0.02); border: 1px solid #1e2840; border-radius: 7px; padding: 10px 12px; }
.alloc-total { font-size: 11px; color: #556677; margin-bottom: 8px; }
.alloc-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.alloc-row:last-child { margin-bottom: 0; }
.alloc-role { flex: 1; }
.role-name { font-size: 12px; font-weight: 600; color: #aabbdd; }
.role-effect { font-size: 10px; color: #50aa70; margin-top: 1px; }
.alloc-controls { display: flex; align-items: center; gap: 6px; }
.alloc-btn { width: 24px; height: 24px; background: #1e2a4a; border: 1px solid #3a5a8a; color: #99bbee; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: background 0.1s; }
.alloc-btn:hover:not(:disabled) { background: #2a3a6a; }
.alloc-btn:disabled { opacity: 0.3; cursor: default; }
.alloc-num { font-size: 16px; font-weight: 800; color: #7eb8f7; min-width: 20px; text-align: center; font-variant-numeric: tabular-nums; }

.o-summary { margin-top: 4px; padding: 7px 10px; background: rgba(255,255,255,0.02); border: 1px solid #1a1a30; border-radius: 6px; }
.o-row { display: flex; justify-content: space-between; font-size: 11px; color: #6677aa; padding: 2px 0; }
.o-row.muted { color: #445566; }
.o-val { color: #7eb8f7; font-weight: 600; }
</style>
