<template>
  <div class="intro-overlay">
    <div class="intro-card">
      <div class="intro-badge">增量游戏 · 三方博弈</div>
      <h1 class="intro-title">抗议调度</h1>
      <p class="intro-tagline">一场社会运动，三方力量的角力</p>
      <div class="intro-story">
        <p>2014 年，一家财团试图兼并台湾多家主流媒体。你是一个普通学生，和两位同学站在校园广场上。</p>
        <p>你的目标：<strong>赢得公众支持，迫使政府妥协。</strong></p>
      </div>
      <div class="intro-controls">
        <div class="ctrl">🔥 <span><strong>激情</strong>驱动人数增长与曝光度，但会削弱秩序</span></div>
        <div class="ctrl">🛡️ <span><strong>秩序</strong>决定公众对你的观感——高秩序赢得支持</span></div>
        <div class="ctrl">📊 <span>核心小组有限，<strong>分配</strong>给秩序还是舆论是关键抉择</span></div>
        <div class="ctrl">🏛️ <span>政府妥协的唯一动力：<strong>公众支持度</strong>超过 50%</span></div>
      </div>
      <button class="start-btn" @click="$emit('start')">开始行动 →</button>
      <p class="intro-footnote">基于 2014 年台湾反媒体垄断运动原型，高度抽象化</p>
    </div>
  </div>
</template>
<script setup>
defineEmits(['start'])
</script>
<style scoped>
.intro-overlay { position: fixed; inset: 0; background: radial-gradient(ellipse at 50% 40%, #0d1a30 0%, #050810 100%); display: flex; align-items: center; justify-content: center; z-index: 500; animation: fadeIn 0.6s ease; }
@keyframes fadeIn { from{opacity:0} to{opacity:1} }
.intro-card { max-width: 480px; width: 90%; text-align: center; padding: 40px 32px; animation: slideUp 0.5s ease; }
@keyframes slideUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:none} }
.intro-badge { display: inline-block; font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #5588cc; border: 1px solid #2244aa; border-radius: 20px; padding: 3px 12px; margin-bottom: 20px; }
.intro-title { font-size: 52px; font-weight: 800; letter-spacing: -1px; background: linear-gradient(135deg, #7eb8f7, #f0c040, #f07880); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; margin-bottom: 8px; line-height: 1.1; }
.intro-tagline { font-size: 16px; color: #7788aa; margin-bottom: 28px; letter-spacing: 1px; }
.intro-story { text-align: left; background: rgba(255,255,255,0.03); border-left: 3px solid #3355aa; border-radius: 0 8px 8px 0; padding: 16px 20px; margin-bottom: 24px; }
.intro-story p { font-size: 14px; color: #aabbdd; line-height: 1.8; margin-bottom: 10px; }
.intro-story p:last-child { margin-bottom: 0 }
.intro-story strong { color: #f0d070; }
.intro-controls { display: flex; flex-direction: column; gap: 10px; margin-bottom: 28px; text-align: left; }
.ctrl { display: flex; align-items: flex-start; gap: 10px; font-size: 13px; color: #8899bb; padding: 8px 12px; background: rgba(255,255,255,0.03); border-radius: 6px; }
.ctrl span strong { color: #aaccff; }
.start-btn { background: linear-gradient(135deg, #1a3a7f, #2a5abf); border: 1px solid #4a8aef; color: #d0e8ff; font-size: 18px; font-weight: 600; padding: 14px 48px; border-radius: 8px; cursor: pointer; width: 100%; letter-spacing: 1px; transition: all 0.2s; }
.start-btn:hover { background: linear-gradient(135deg, #2a4a9f, #3a6acf); transform: translateY(-2px); box-shadow: 0 8px 24px rgba(70,140,255,0.3); }
.intro-footnote { margin-top: 16px; font-size: 11px; color: #445566; }
</style>
