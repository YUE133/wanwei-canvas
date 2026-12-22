/* -------------------------------------------------------------------------- */
/*                            单个 UI 视效 · 选择库                             */
/* -------------------------------------------------------------------------- */
/*
 * 所有视效只作用于「被选中的单个元素」的 .lc-el 外壳，不改元素数据、不改布局。
 * 每个效果是一段声明式 CSS + 元数据：选择库、属性面板、画布、原型、HTML 导出
 * 共用同一份定义，所以新增一种视效只需要往 EFFECTS 里加一条。
 */

import { EXTRA_EFFECTS, EXTENDED_EFFECT_CSS } from './effectPacks'

export type EffectGroup = '玻璃与通透' | '立体与材质' | '光感与色彩' | '风格与复古' | '肌理与工艺' | '动态与氛围'

export interface EffectDef {
  id: string
  name: string
  en: string
  group: EffectGroup | '基础'
  description: string
  /** 适用场景的一句话提示 */
  tip: string
  /** 该效果是否带持续动效（会在视效卡片右上角显示一个小动点） */
  motion?: boolean
}

export const EFFECTS: EffectDef[] = [
  {
    id: 'none',
    name: '原始质感',
    en: 'Original',
    group: '基础',
    description: '不叠加额外视效，保留物料自身的材质与阴影。',
    tip: '适合所有元素',
  },
  {
    id: 'liquid',
    name: '液态玻璃',
    en: 'Liquid Glass',
    group: '玻璃与通透',
    description: '透明凝胶质地，边缘有高光折射与流动的镜面光带。',
    tip: '胶囊底栏、按钮、悬浮卡片',
  },
  {
    id: 'glass',
    name: '毛玻璃',
    en: 'Glassmorphism',
    group: '玻璃与通透',
    description: '半透明磨砂表面，背景色彩被柔化后透出，带一圈细亮边。',
    tip: '信息卡、导航、标签',
  },
  {
    id: 'acrylic',
    name: '亚克力',
    en: 'Acrylic',
    group: '玻璃与通透',
    description: 'Fluent 风格的乳白通透材质，更强的模糊与细腻的颗粒。',
    tip: '侧栏、工具栏、浮层',
  },
  {
    id: 'darkglass',
    name: '暮色玻璃',
    en: 'Dark Glass',
    group: '玻璃与通透',
    description: '深墨绿染色的烟熏玻璃，让亮色内容像在夜色里发光。',
    tip: '深色导航、暗色主题卡片',
  },
  {
    id: 'clay',
    name: '黏土拟态',
    en: 'Claymorphism',
    group: '立体与材质',
    description: '圆润蓬松的 3D 黏土质感，杏桃色渐变与柔和内阴影。',
    tip: '按钮、标签、圆角卡片',
  },
  {
    id: 'neu',
    name: '新拟态',
    en: 'Neumorphism',
    group: '立体与材质',
    description: '与底色融为一体的软浮雕，左上受光、右下投影。',
    tip: '开关、搜索框、浅色控件',
  },
  {
    id: 'emboss',
    name: '浮雕拟物',
    en: 'Skeuomorphism',
    group: '立体与材质',
    description: '拟物按键的立体棱边与底部厚度，像一枚可以按下的键帽。',
    tip: '按钮、徽章、图标底座',
  },
  {
    id: 'sticker',
    name: '贴纸描边',
    en: 'Sticker',
    group: '立体与材质',
    description: '厚实的奶油白模切边与轻投影，让元素像从画布上贴上去。',
    tip: '头像、图标、标签、小卡片',
  },
  {
    id: 'brutal',
    name: '新粗野主义',
    en: 'Neo-brutalism',
    group: '立体与材质',
    description: '粗描边、高饱和与硬朗的偏移实色阴影，态度鲜明。',
    tip: '按钮、标签、活动卡片',
  },
  {
    id: 'pixel',
    name: '像素复古',
    en: 'Pixel Retro',
    group: '立体与材质',
    description: '直角像素外框、扫描线与阶梯投影，一秒回到 8-bit。',
    tip: '游戏化按钮、徽章、图标',
  },
  {
    id: 'aurora',
    name: '极光流光',
    en: 'Aurora',
    group: '光感与色彩',
    description: '薄荷、靛蓝与杏橙的流光描边，带一圈柔和的彩色外晕。',
    tip: '重点按钮、卡片、行动入口',
    motion: true,
  },
  {
    id: 'neon',
    name: '霓虹发光',
    en: 'Neon Glow',
    group: '光感与色彩',
    description: '青与紫的双色霓虹管光晕，让元素在暗底上像被点亮。',
    tip: '深色背景按钮、图标、标题',
  },
  {
    id: 'glow',
    name: '弥散光晕',
    en: 'Aura Glow',
    group: '光感与色彩',
    description: '元素背后溢出一团会呼吸的彩色柔光，营造梦幻氛围。',
    tip: '卡片、头像、重点标签',
    motion: true,
  },
  {
    id: 'holo',
    name: '全息镭射',
    en: 'Holographic',
    group: '光感与色彩',
    description: '流动的彩虹镭射膜，保留原有明暗，只让色相轻轻流转。',
    tip: '卡片、按钮、徽章、大标题',
    motion: true,
  },
  {
    id: 'chrome',
    name: '液态金属',
    en: 'Y2K Chrome',
    group: '光感与色彩',
    description: '银色反光带来回扫过，千禧年 Y2K 的冷冽金属光泽。',
    tip: '按钮、图标、数字卡片',
    motion: true,
  },
  {
    id: 'mesh',
    name: '弥散渐变',
    en: 'Mesh Gradient',
    group: '光感与色彩',
    description: '多层柔焦色团缓慢漂移，像一块会流动的糖果色玻璃。',
    tip: '卡片、色块、装饰性按钮',
    motion: true,
  },
  {
    id: 'float',
    name: '悬浮柔影',
    en: 'Elevation',
    group: '光感与色彩',
    description: '三重纵深投影，近处清晰、远处柔软，让卡片轻轻浮起来。',
    tip: '卡片、弹层、图片',
  },
  {
    id: 'retro',
    name: '复古纸感',
    en: 'Vintage Paper',
    group: '风格与复古',
    description: '暖棕色的旧印刷颗粒与微微褪色的色彩，带一点胶片气息。',
    tip: '卡片、图片、票券',
  },
  ...EXTRA_EFFECTS,
]

export const EFFECT_GROUPS: EffectGroup[] = ['玻璃与通透', '立体与材质', '光感与色彩', '风格与复古', '肌理与工艺', '动态与氛围']

export const EFFECT_MAP: Record<string, EffectDef> = Object.fromEntries(EFFECTS.map((e) => [e.id, e]))

export function effectDef(id?: string): EffectDef {
  return (id && EFFECT_MAP[id]) || EFFECT_MAP.none
}

/** 全局只注入一次的视效样式表；HTML 导出时原样内联进产物 */
const BASE_EFFECT_CSS = `
.lc-el{position:absolute;box-sizing:border-box}
.lc-el>.lc-content{position:relative;z-index:1;width:100%;height:100%}

/* ── 玻璃与通透 ───────────────────────────────────────────── */
.fx-liquid{isolation:isolate;background:linear-gradient(135deg,rgba(255,255,255,.46),rgba(255,255,255,.10));-webkit-backdrop-filter:blur(18px) saturate(1.9) brightness(1.06);backdrop-filter:blur(18px) saturate(1.9) brightness(1.06);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.92),inset 0 -1px 0 rgba(255,255,255,.30),inset 1px 0 0 rgba(255,255,255,.38),0 10px 28px -8px rgba(20,58,48,.28),0 2px 6px rgba(20,58,48,.10)}
.fx-liquid>.lc-content{opacity:calc(.93 - .05 * var(--fx-k,1));filter:saturate(1.08) contrast(1.02)}
.fx-liquid::before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:2;pointer-events:none;background:linear-gradient(118deg,rgba(255,255,255,.52) 0%,rgba(255,255,255,.18) 14%,rgba(255,255,255,0) 32%,rgba(255,255,255,0) 60%,rgba(255,255,255,.26) 82%,rgba(255,255,255,.08) 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.44),inset 0 0 18px rgba(255,255,255,.12);opacity:calc(.72 * var(--fx-k,1));mix-blend-mode:soft-light}
.fx-glass{isolation:isolate;background:rgba(255,255,255,.18);-webkit-backdrop-filter:blur(16px) saturate(1.55);backdrop-filter:blur(16px) saturate(1.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.5),inset 0 1px 0 rgba(255,255,255,.65),0 12px 32px -10px rgba(30,58,50,.26)}
.fx-glass>.lc-content{opacity:calc(.92 - .07 * var(--fx-k,1));filter:saturate(1.06)}
.fx-glass::before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:2;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,.02) 46%,rgba(255,255,255,.06));opacity:calc(.55 * var(--fx-k,1))}
.fx-acrylic{isolation:isolate;background:rgba(248,250,249,.26);-webkit-backdrop-filter:blur(26px) saturate(1.65) brightness(1.08);backdrop-filter:blur(26px) saturate(1.65) brightness(1.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.55),inset 0 1px 0 rgba(255,255,255,.78),inset 0 -1px 0 rgba(255,255,255,.22),0 14px 34px -12px rgba(25,45,42,.30)}
.fx-acrylic>.lc-content{opacity:calc(.89 - .07 * var(--fx-k,1))}
.fx-acrylic::before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:2;pointer-events:none;background-image:radial-gradient(rgba(255,255,255,.5) .55px,transparent .8px),radial-gradient(rgba(30,50,45,.16) .45px,transparent .7px);background-size:4px 4px,5px 5px;background-position:0 0,2px 2px;opacity:calc(.6 * var(--fx-k,1));mix-blend-mode:overlay}
.fx-darkglass{isolation:isolate;background:linear-gradient(145deg,rgba(15,38,33,.62),rgba(8,22,19,.46));-webkit-backdrop-filter:blur(20px) saturate(1.7);backdrop-filter:blur(20px) saturate(1.7);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),inset 0 1px 0 rgba(255,255,255,.28),0 16px 36px -12px rgba(5,18,15,.55)}
.fx-darkglass>.lc-content{opacity:calc(.92 - .05 * var(--fx-k,1));filter:saturate(1.1)}
.fx-darkglass::before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:2;pointer-events:none;background:linear-gradient(125deg,rgba(255,255,255,.22),rgba(255,255,255,.02) 38%,rgba(255,255,255,0) 66%,rgba(158,255,220,.08));opacity:calc(.8 * var(--fx-k,1))}

/* ── 立体与材质 ───────────────────────────────────────────── */
.fx-clay{isolation:isolate;background:linear-gradient(145deg,#ffe3d1 0%,#f9b594 52%,#ef9a79 100%);box-shadow:inset calc(-7px * var(--fx-k,1)) calc(-8px * var(--fx-k,1)) calc(14px * var(--fx-k,1)) rgba(180,84,52,.32),inset calc(6px * var(--fx-k,1)) calc(7px * var(--fx-k,1)) calc(14px * var(--fx-k,1)) rgba(255,255,255,.72),calc(12px * var(--fx-k,1)) calc(16px * var(--fx-k,1)) calc(28px * var(--fx-k,1)) rgba(170,96,66,.34),calc(4px * var(--fx-k,1)) calc(6px * var(--fx-k,1)) calc(10px * var(--fx-k,1)) rgba(120,65,45,.14)}
.fx-clay>.lc-content{opacity:calc(.82 - .1 * var(--fx-k,1));filter:saturate(1.12)}
.fx-clay::before{content:"";position:absolute;left:9%;top:7%;width:42%;height:24%;border-radius:inherit;background:linear-gradient(180deg,rgba(255,255,255,.62),rgba(255,255,255,0));z-index:2;pointer-events:none;opacity:calc(.65 * var(--fx-k,1));filter:blur(1px)}
.fx-neu{isolation:isolate;background:linear-gradient(145deg,#f8f5ec,#e1dacb);box-shadow:calc(9px * var(--fx-k,1)) calc(9px * var(--fx-k,1)) calc(20px * var(--fx-k,1)) rgba(146,135,112,.38),calc(-9px * var(--fx-k,1)) calc(-9px * var(--fx-k,1)) calc(20px * var(--fx-k,1)) rgba(255,255,255,.95),inset 1px 1px 0 rgba(255,255,255,.55)}
.fx-neu>.lc-content{opacity:calc(.84 - .09 * var(--fx-k,1));filter:saturate(.82) contrast(.98)}
.fx-neu::after{content:"";position:absolute;inset:0;border-radius:inherit;z-index:2;pointer-events:none;box-shadow:inset calc(4px * var(--fx-k,1)) calc(4px * var(--fx-k,1)) calc(9px * var(--fx-k,1)) rgba(140,128,104,.24),inset calc(-4px * var(--fx-k,1)) calc(-4px * var(--fx-k,1)) calc(9px * var(--fx-k,1)) rgba(255,255,255,.92)}
.fx-emboss{isolation:isolate;background:linear-gradient(180deg,#fbf8ef 0%,#eae3d3 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.98),inset 0 -2px 3px rgba(91,78,54,.22),inset 2px 0 2px rgba(255,255,255,.55),inset -2px 0 2px rgba(91,78,54,.08),0 calc(3px * var(--fx-k,1)) 0 #c8bda4,0 calc(4px * var(--fx-k,1)) 0 rgba(255,255,255,.7),0 calc(8px * var(--fx-k,1)) calc(14px * var(--fx-k,1)) rgba(70,55,35,.26)}
.fx-emboss>.lc-content{opacity:calc(.88 - .06 * var(--fx-k,1));filter:saturate(.95)}
.fx-emboss::before{content:"";position:absolute;left:0;right:0;top:0;height:44%;border-radius:inherit;z-index:2;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,0));opacity:calc(.7 * var(--fx-k,1))}
.fx-sticker{box-shadow:0 0 0 calc(4px * var(--fx-k,1)) #FFFDF7,0 0 0 calc(5.5px * var(--fx-k,1)) rgba(30,43,39,.12),0 calc(10px * var(--fx-k,1)) calc(22px * var(--fx-k,1)) rgba(30,43,39,.20)}
.fx-brutal{box-shadow:0 0 0 calc(2.5px * var(--fx-k,1)) #1B2420,calc(6px * var(--fx-k,1)) calc(6px * var(--fx-k,1)) 0 0 #1B2420,calc(6px * var(--fx-k,1)) calc(6px * var(--fx-k,1)) 0 calc(2.5px * var(--fx-k,1)) rgba(240,163,94,0)}
.fx-brutal>.lc-content{filter:saturate(1.38) contrast(1.05)}
.fx-pixel{border-radius:0 !important;box-shadow:-3px 0 0 0 #1F2D28,3px 0 0 0 #1F2D28,0 -3px 0 0 #1F2D28,0 3px 0 0 #1F2D28,calc(6px * var(--fx-k,1)) calc(6px * var(--fx-k,1)) 0 0 #E9A155;image-rendering:pixelated}
.fx-pixel>.lc-content,.fx-pixel>.lc-content *{border-radius:0 !important}
.fx-pixel>.lc-content{filter:saturate(1.22) contrast(1.06)}
.fx-pixel::after{content:"";position:absolute;inset:0;border-radius:0 !important;z-index:3;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(12,22,18,.14) 0 1px,rgba(0,0,0,0) 1px 3px);opacity:calc(.55 * var(--fx-k,1))}

/* ── 光感与色彩 ───────────────────────────────────────────── */
.fx-aurora{isolation:isolate}
.fx-aurora::before{content:"";position:absolute;inset:-2px;border-radius:inherit;z-index:-1;background:linear-gradient(120deg,#34d399,#38bdf8,#818cf8,#e879f9,#fbbf24,#34d399);background-size:320% 320%;filter:blur(calc(8px * var(--fx-k,1)));opacity:calc(.72 * var(--fx-k,1));animation:fx-gradient-flow 7s ease infinite}
.fx-aurora::after{content:"";position:absolute;inset:-1.5px;border-radius:inherit;z-index:3;pointer-events:none;padding:1.8px;background:linear-gradient(120deg,#34d399,#38bdf8,#818cf8,#e879f9,#fbbf24,#34d399);background-size:320% 320%;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;animation:fx-gradient-flow 7s ease infinite}
.fx-neon{isolation:isolate;box-shadow:0 0 calc(10px * var(--fx-k,1)) rgba(34,211,238,.55),0 0 calc(26px * var(--fx-k,1)) rgba(34,211,238,.42),0 0 calc(52px * var(--fx-k,1)) rgba(168,85,247,.34),inset 0 0 calc(16px * var(--fx-k,1)) rgba(255,255,255,.14)}
.fx-neon>.lc-content{filter:saturate(1.3) brightness(1.04) drop-shadow(0 0 calc(5px * var(--fx-k,1)) rgba(34,211,238,.75)) drop-shadow(0 0 calc(14px * var(--fx-k,1)) rgba(168,85,247,.5))}
.fx-glow{isolation:isolate;box-shadow:0 calc(16px * var(--fx-k,1)) calc(42px * var(--fx-k,1)) calc(-14px * var(--fx-k,1)) rgba(47,107,87,.58),0 calc(10px * var(--fx-k,1)) calc(30px * var(--fx-k,1)) calc(-12px * var(--fx-k,1)) rgba(240,163,94,.4)}
.fx-glow::before{content:"";position:absolute;inset:6%;border-radius:inherit;z-index:-1;background:linear-gradient(135deg,#5eead4,#38bdf8,#f9a8d4,#fcd34d);filter:blur(calc(20px * var(--fx-k,1)));opacity:calc(.55 * var(--fx-k,1));animation:fx-aura-drift 6s ease-in-out infinite alternate}
.fx-holo{isolation:isolate;box-shadow:0 calc(12px * var(--fx-k,1)) calc(30px * var(--fx-k,1)) calc(-10px * var(--fx-k,1)) rgba(116,110,220,.42),inset 0 0 0 1px rgba(255,255,255,.32)}
.fx-holo::after{content:"";position:absolute;inset:0;border-radius:inherit;z-index:3;pointer-events:none;background:linear-gradient(115deg,#ff7eb3 0%,#ffd86b 18%,#5eead4 36%,#60a5fa 54%,#c084fc 72%,#ff8fd8 88%,#ff7eb3 100%);background-size:300% 100%;mix-blend-mode:color;opacity:calc(.78 * var(--fx-k,1));animation:fx-holo-shift 8s linear infinite}
.fx-chrome{isolation:isolate;box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(51,65,85,.35),0 calc(10px * var(--fx-k,1)) calc(26px * var(--fx-k,1)) calc(-8px * var(--fx-k,1)) rgba(51,65,85,.5)}
.fx-chrome::after{content:"";position:absolute;inset:0;border-radius:inherit;z-index:3;pointer-events:none;background:linear-gradient(112deg,#0f172a 0%,#f8fafc 14%,#64748b 28%,#ffffff 43%,#334155 56%,#e2e8f0 70%,#475569 84%,#0f172a 100%);background-size:260% 100%;mix-blend-mode:overlay;opacity:calc(.9 * var(--fx-k,1));animation:fx-chrome-sweep 6.5s ease-in-out infinite alternate}
.fx-mesh{isolation:isolate;background:radial-gradient(at 14% 18%,#ffe0b2 0px,rgba(255,224,178,0) 48%),radial-gradient(at 86% 12%,#b8f5dc 0px,rgba(184,245,220,0) 50%),radial-gradient(at 82% 88%,#b2dcff 0px,rgba(178,220,255,0) 52%),radial-gradient(at 18% 86%,#ffd0e4 0px,rgba(255,208,228,0) 50%),#fff4d6;background-size:190% 190%;box-shadow:inset 0 1px 0 rgba(255,255,255,.72),inset 0 -1px 0 rgba(255,255,255,.35),0 calc(14px * var(--fx-k,1)) calc(34px * var(--fx-k,1)) calc(-12px * var(--fx-k,1)) rgba(108,124,180,.4);animation:fx-mesh-move 9s ease-in-out infinite alternate}
.fx-mesh>.lc-content{opacity:calc(.74 - .1 * var(--fx-k,1))}
.fx-float{box-shadow:0 calc(2px * var(--fx-k,1)) calc(4px * var(--fx-k,1)) rgba(16,42,36,.06),0 calc(14px * var(--fx-k,1)) calc(26px * var(--fx-k,1)) calc(-8px * var(--fx-k,1)) rgba(16,42,36,.18),0 calc(36px * var(--fx-k,1)) calc(64px * var(--fx-k,1)) calc(-24px * var(--fx-k,1)) rgba(16,42,36,.28)}
.fx-float>.lc-content{filter:brightness(1.015)}

/* ── 风格与复古 ───────────────────────────────────────────── */
.fx-retro{isolation:isolate;box-shadow:inset 0 0 0 1px rgba(120,84,45,.18),inset 0 0 24px rgba(150,104,52,.12),0 calc(10px * var(--fx-k,1)) calc(26px * var(--fx-k,1)) calc(-12px * var(--fx-k,1)) rgba(88,58,28,.42)}
.fx-retro>.lc-content{filter:sepia(.2) saturate(.88) contrast(.98) brightness(1.02)}
.fx-retro::after{content:"";position:absolute;inset:0;border-radius:inherit;z-index:3;pointer-events:none;background-image:radial-gradient(rgba(94,62,26,.55) .55px,transparent .8px),radial-gradient(rgba(255,255,255,.65) .45px,transparent .7px);background-size:5px 5px,7px 7px;background-position:0 0,2px 3px;mix-blend-mode:multiply;opacity:calc(.55 * var(--fx-k,1))}

@keyframes fx-gradient-flow{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes fx-aura-drift{0%{transform:translate(-4%,-2%) scale(.96) rotate(0deg)}100%{transform:translate(5%,4%) scale(1.08) rotate(12deg)}}
@keyframes fx-holo-shift{0%{background-position:0% 50%}100%{background-position:300% 50%}}
@keyframes fx-chrome-sweep{0%{background-position:0% 50%}100%{background-position:100% 50%}}
@keyframes fx-mesh-move{0%{background-position:0% 0%}100%{background-position:100% 100%}}

@media (prefers-reduced-motion:reduce){.lc-el[class*="fx-"]::before,.lc-el[class*="fx-"]::after{animation:none !important}}
`

export const EFFECT_CSS = `${BASE_EFFECT_CSS}\n${EXTENDED_EFFECT_CSS}`
