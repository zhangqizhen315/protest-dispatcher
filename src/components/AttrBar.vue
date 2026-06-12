<template>
  <div class="attr-bar">
    <div class="attr-label">{{ label }}</div>
    <div class="attr-track">
      <div class="attr-fill" :style="{ width: value+'%', background: color }" :class="{ danger: danger }" />
    </div>
    <div class="attr-val" :class="{ danger: danger }">{{ Math.round(value) }}</div>
  </div>
</template>
<script setup>
defineProps({ label: String, value: Number, color: String, danger: { type: Boolean, default: false } })
</script>
<style scoped>
.attr-bar { display: flex; align-items: center; gap: 5px; }
.attr-label { font-size: 10px; color: #556677; width: 22px; flex-shrink: 0; }
.attr-track { flex: 1; height: 6px; background: #141428; border-radius: 3px; overflow: hidden; }
.attr-fill { height: 100%; border-radius: 3px; transition: width 0.3s ease; }
.attr-fill.danger { animation: dangerPulse 1s ease infinite; }
@keyframes dangerPulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
.attr-val { font-size: 11px; font-weight: 600; color: #6688aa; min-width: 22px; text-align: right; }
.attr-val.danger { color: #ff8888; }
</style>
