<template>
  <div class="news-feed">
    <div class="feed-header">
      <span class="feed-title">📡 动态墙</span>
      <span v-if="glo.feedLogs.length" class="feed-count">{{ glo.feedLogs.length }}</span>
    </div>
    <div class="feed-list" ref="listRef">
      <TransitionGroup name="feed-item">
        <div v-for="item in glo.feedLogs" :key="item.id" class="log-item" :class="classify(item.text)">
          <span class="log-dot" />
          <span class="log-text">{{ item.text }}</span>
        </div>
      </TransitionGroup>
      <div v-if="!glo.feedLogs.length" class="feed-empty">
        <div class="empty-dot" /> 等待消息…
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, watch, nextTick } from 'vue'
import { useGlobalStore } from '../stores/global.js'
const glo = useGlobalStore()
const listRef = ref(null)
watch(() => glo.feedLogs.length, async () => { await nextTick(); if (listRef.value) listRef.value.scrollTop = 0 })
function classify(t) {
  if (t.includes('⚠️') || t.includes('警') || t.includes('催泪') || t.includes('集结')) return 'log-warning'
  if (t.includes('💔') || t.includes('受挫') || t.includes('崩溃') || t.includes('下滑')) return 'log-danger'
  if (t.includes('🎉') || t.includes('胜利') || t.includes('妥协') || t.includes('支持突破')) return 'log-success'
  if (t.includes('解锁') || t.includes('建成') || t.includes('开始') || t.includes('可以')) return 'log-info'
  return ''
}
</script>
<style scoped>
.news-feed { display: flex; flex-direction: column; height: 100%; }
.feed-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.feed-title { font-size: 12px; font-weight: 600; color: #667799; text-transform: uppercase; letter-spacing: 1px; }
.feed-count { font-size: 11px; background: rgba(100,140,200,0.2); color: #5588bb; border-radius: 10px; padding: 1px 7px; border: 1px solid rgba(100,140,200,0.3); }
.feed-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; }
.feed-list::-webkit-scrollbar { width: 3px; }
.feed-list::-webkit-scrollbar-thumb { background: #2a2a44; border-radius: 2px; }
.log-item { display: flex; align-items: flex-start; gap: 8px; padding: 7px 9px; background: rgba(255,255,255,0.02); border-radius: 5px; border-left: 2px solid #222244; }
.log-item.log-warning { border-left-color: #cc8800; background: rgba(180,100,0,0.08); }
.log-item.log-danger  { border-left-color: #cc3333; background: rgba(160,30,30,0.10); }
.log-item.log-success { border-left-color: #40aa60; background: rgba(40,120,60,0.10); }
.log-item.log-info    { border-left-color: #3355aa; background: rgba(40,70,140,0.10); }
.log-dot { width: 5px; height: 5px; border-radius: 50%; background: #334466; flex-shrink: 0; margin-top: 5px; }
.log-item.log-warning .log-dot { background: #cc8800; }
.log-item.log-danger  .log-dot { background: #cc4444; }
.log-item.log-success .log-dot { background: #40aa60; }
.log-item.log-info    .log-dot { background: #5577cc; }
.log-text { font-size: 12px; color: #8899bb; line-height: 1.55; }
.log-item.log-warning .log-text { color: #ddaa55; }
.log-item.log-danger  .log-text { color: #ee8888; }
.log-item.log-success .log-text { color: #88ccaa; }
.log-item.log-info    .log-text { color: #7799cc; }
.feed-empty { color: #334455; font-size: 12px; font-style: italic; padding: 12px 4px; display: flex; align-items: center; gap: 8px; }
.empty-dot { width: 6px; height: 6px; border-radius: 50%; background: #223344; animation: blink 2s ease infinite; }
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.2} }
.feed-item-enter-active { animation: slideIn 0.35s ease; }
@keyframes slideIn { from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:none} }
.feed-item-leave-active { transition: opacity 0.2s; }
.feed-item-leave-to { opacity: 0; }
</style>
