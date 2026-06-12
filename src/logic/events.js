/**
 * Event configuration.
 * Fields:
 *   id       : unique string
 *   trigger  : (state) => boolean
 *   once     : true by default
 *   modal    : true → shows blocking modal; effect runs on dismiss/choose
 *   type     : 'info' | 'crisis' | 'victory'
 *   title    : modal headline
 *   body     : modal description
 *   log      : short string for news feed
 *   choices  : [ { label, desc, consequence, effect(stores) } ]
 *   effect   : (stores) => void — for modal-true events without choices
 */

export const EVENTS = [

  // ── 1. Core network formed (O ≥ 100) — Stage 2 tutorial ────────────────────
  {
    id: 'core_network',
    trigger: (state) => state.O.gte(100),
    once: true,
    modal: true,
    type: 'info',
    title: '🔗 第二阶段：核心网络建成！',
    body: '法学院与新闻系的学生代表已建立联络网络。左侧操控面板现已解锁。\n\n【抗议者的四项属性】（中央面板实时显示）\n• 激情：驱动人数流入 + 曝光度↑，但会削弱秩序\n• 秩序：让公众视你为负责任的声音，支持度↑更快\n• 疲劳：积累过高时人数流入减少（买食物可抵抗）\n• 恐惧：升高时人群加速散逸，高秩序/激情可对抗\n\n【核心分配——唯一的策略决策】\n• 「维护秩序」→ Order↑ → 公众支持上升更稳定\n• 「舆论运营」→ 曝光度↑ → 支持度变化更快\n\n两个方向相互竞争，无法同时兼顾，请合理分配！',
    log: '📣 第二阶段解锁！核心小组网络建成，自动动员开始——请分配成员职责。',
    effect: (stores) => {
      stores.logistics.unlockProducers()
    },
  },

  // ── 1b. Support awakening (Support ≥ 25) — Stage 3 tutorial ─────────────
  {
    id: 'support_awakening',
    trigger: (state) => state.Support >= 25,
    once: true,
    modal: true,
    type: 'info',
    title: '👁️ 第三阶段：公众目光转移！',
    body: '公众开始关注你们的运动！这是推动妥协的关键链条：\n\n【三方关系核心公式】\n  曝光度 × 秩序偏移 → 公众支持变化速度\n  公众支持 > 50% → 政府妥协度开始推进\n\n【曝光度】来源：人数 + 核心成员（舆论岗）+ 广播设备 + 激情加成\n【秩序偏移】秩序高于50 → 支持度↑；低于50 → 支持度↓\n\n激情↑ = 曝光度↑，但会降低秩序 → 支持度可能反而下滑！\n保持「高激情 + 高秩序」需要精心的人员分配。\n\n目标：将支持度推超 **50%**，妥协度开始推进，胜利在望！',
    log: '👁️ 第三阶段：公众支持度破 25%！维持秩序+曝光，继续推高支持！',
    effect: () => {},
  },

  // ── 2. Teargas warning (P ≥ 600) ───────────────────────────────────────────
  {
    id: 'teargas_warning',
    trigger: (state) => state.P.gte(600) && !state.isTeargas,
    once: true,
    modal: false,
    log: '⚠️ 警方防暴队正在东大街集结，请做好防护准备…',
    effect: () => {},
  },

  // ── 3. Teargas (P ≥ 1000) ──────────────────────────────────────────────────
  {
    id: 'teargas',
    trigger: (state) => state.P.gte(1000),
    once: true,
    modal: true,
    type: 'crisis',
    title: '💨 催泪弹爆发！镇压开始！',
    body: '警方出动防暴部队，现场催泪弹弥漫。\n\n• 每秒约 200 人离场（催泪弹直接伤亡）\n• 恐惧值快速上升，疲劳积累加速\n• 注意：恐惧升高会进一步侵蚀激情和秩序\n\n你需要立即决策：',
    log: '🚨 催泪弹爆发！人员大量流失，恐惧值飙升！',
    choices: [
      {
        label: '🌂 购买防具，稳固阵地（推荐）',
        desc: '解锁「黄色雨伞」装备和「食物与水」补给。雨伞减少催泪弹直接伤亡；物资对抗疲劳积累。需要舆论和经费。',
        consequence: '伤亡率↓ · 解锁物资购买',
        effect: (stores) => {
          stores.opposition.activateTeargas()
          stores.logistics.unlockUmbrella()
          stores.logistics.unlockFood()
        },
      },
      {
        label: '🔥 激化对抗，燃起激情',
        desc: '不撤退，以激情对抗恐惧。激情短暂大幅提升，曝光度飙升，但人员流失无法阻止。高曝光+低秩序会影响公众形象。',
        consequence: '激情 +25 · 高曝光风险',
        effect: (stores) => {
          stores.opposition.activateTeargas()
          stores.logistics.unlockUmbrella()
          stores.logistics.unlockFood()
          stores.crowd.boostPassion(25)
          stores.global.addLog('🔥 现场激情沸腾！曝光度暴增，但秩序岌岌可危！')
        },
      },
    ],
  },

  // ── 4. Fatigue crisis (Fatigue ≥ 60, first time) ────────────────────────────
  {
    id: 'fatigue_crisis',
    trigger: (state) => state.Fatigue >= 60,
    once: true,
    modal: false,
    log: '⚠️ 抗议者已持续多小时，体力严重透支。购买食物与水可缓解疲劳！',
    effect: (stores) => {
      stores.logistics.unlockFood()
    },
  },

  // ── 5. Order crisis (Order < 20 while P > 500) ──────────────────────────────
  {
    id: 'order_crisis',
    trigger: (state) => state.Order < 20 && state.P.gt(500),
    once: true,
    modal: true,
    type: 'crisis',
    title: '⚡ 现场秩序崩溃！',
    body: '媒体镜头捕捉到现场冲突画面。公众支持度正在快速下滑——高曝光度 × 低秩序 = 负面形象。\n\n你必须立即处理：',
    log: '⚡ 现场秩序崩溃！公众支持度开始下滑！',
    choices: [
      {
        label: '🛡️ 全员转入维护秩序',
        desc: '将所有核心成员调至维序岗位，快速恢复秩序。短期内舆论运营暂停，人数增长放缓，但公众形象得以挽救。',
        consequence: '秩序快速恢复 · 人数增长暂停',
        effect: (stores) => {
          stores.logistics.setAllocation(stores.logistics.coreGroupTotal)
          stores.global.addLog('🛡️ 全员维序模式启动，秩序正在恢复...')
        },
      },
      {
        label: '📡 接受混乱，用曝光压制',
        desc: '不调整分配，继续保持高曝光。混乱画面会伤害公众支持，但如果激情足够高，曝光度可能带来更多关注者。高风险策略。',
        consequence: '公众支持继续下滑 · 激情 +10',
        effect: (stores) => {
          stores.crowd.boostPassion(10)
          stores.global.addLog('📡 选择维持高曝光路线，公众支持面临压力...')
        },
      },
    ],
  },

  // ── 6. Public momentum (Support ≥ 60, first time) ───────────────────────────
  {
    id: 'public_momentum',
    trigger: (state) => state.Support >= 60,
    once: true,
    modal: false,
    log: '📺 主流媒体开始跟进报道！政府顾问私下表示「局面正在失控」。公众支持突破60%！',
    effect: () => {},
  },

  // ── 7. Victory (C ≥ 1) ─────────────────────────────────────────────────────
  {
    id: 'victory',
    trigger: (state) => state.C.gte(1),
    once: true,
    modal: false,
    log: '🎉 画面引爆全网公愤，十万市民涌入声援！委员会宣布无限期延期审查收购案！',
    effect: (stores) => {
      stores.movement.triggerWin()
    },
  },
]
