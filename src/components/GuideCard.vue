<template>
  <Teleport to="body">
    <Transition name="guide-slide">
      <div v-if="tut.pendingCard" class="guide-wrap">
        <div class="guide-card">
          <div class="guide-hd">
            <div class="guide-badge-area">
              <span class="guide-dot" />
              <span class="guide-stage">{{ tut.pendingCard.stage }}</span>
            </div>
            <button class="guide-x" @click="tut.dismiss()">×</button>
          </div>
          <div class="guide-title">{{ tut.pendingCard.title }}</div>
          <div class="guide-body">
            <template v-for="(line, i) in lines" :key="i">
              <div v-if="line" class="guide-line" :class="{ tip: line.startsWith('•'), heading: line.startsWith('【') || line.startsWith('①') || line.startsWith('②') || line.startsWith('③') }">
                <span v-html="fmt(line)" />
              </div>
              <div v-else class="guide-spacer" />
            </template>
          </div>
          <button class="guide-btn" @click="tut.dismiss()">{{ tut.pendingCard.action || '我明白了 →' }}</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'
import { useTutorialStore } from '../stores/tutorial.js'

const tut = useTutorialStore()
const lines = computed(() => (tut.pendingCard?.body ?? '').split('\n'))

function fmt(text) {
  return text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
}
</script>

<style scoped>
.guide-wrap {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 150;
  width: 460px;
  max-width: calc(100vw - 32px);
}

.guide-card {
  background: #0d111e;
  border: 1px solid #2a4080;
  border-radius: 10px;
  padding: 16px 18px 14px;
  box-shadow: 0 8px 32px rgba(0, 20, 80, 0.7), 0 0 0 1px rgba(60, 100, 200, 0.15);
}

.guide-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.guide-badge-area {
  display: flex;
  align-items: center;
  gap: 7px;
}
.guide-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #5588ee;
  animation: pulseDot 1.8s ease infinite;
}
@keyframes pulseDot {
  0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(80, 130, 240, 0.5); }
  50% { opacity: 0.7; box-shadow: 0 0 0 4px rgba(80, 130, 240, 0); }
}
.guide-stage {
  font-size: 10px;
  font-weight: 700;
  color: #5588ee;
  text-transform: uppercase;
  letter-spacing: 1.5px;
}
.guide-x {
  background: transparent;
  border: none;
  color: #445577;
  font-size: 18px;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
  transition: color 0.15s;
}
.guide-x:hover { color: #8899cc; }

.guide-title {
  font-size: 16px;
  font-weight: 800;
  color: #c8d8f8;
  margin-bottom: 10px;
  line-height: 1.3;
}

.guide-body {
  margin-bottom: 14px;
}
.guide-line {
  font-size: 12px;
  color: #7788aa;
  line-height: 1.7;
}
.guide-line.tip {
  padding-left: 6px;
  border-left: 2px solid #2244aa;
  color: #8899cc;
}
.guide-line.heading {
  color: #9aaccc;
  font-weight: 600;
}
.guide-line strong { color: #c8d8f8; }
.guide-spacer { height: 5px; }

.guide-btn {
  width: 100%;
  padding: 9px;
  background: rgba(50, 90, 180, 0.25);
  border: 1px solid #3355aa;
  border-radius: 6px;
  color: #99bbee;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  letter-spacing: 0.3px;
}
.guide-btn:hover {
  background: rgba(60, 100, 200, 0.4);
  border-color: #5577cc;
  color: #bbddff;
}

/* Slide up transition */
.guide-slide-enter-active { animation: guideIn 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
.guide-slide-leave-active  { animation: guideOut 0.22s ease forwards; }
@keyframes guideIn  { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
@keyframes guideOut { from { opacity: 1; transform: none; }             to { opacity: 0; transform: translateY(10px); } }
</style>
