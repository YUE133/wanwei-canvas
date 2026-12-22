import type { EffectDef } from './effects'

/**
 * 视效扩展包（第二季）。
 * 第一季 18 种保留在 effects.ts 的 EFFECTS 中；这里把风格光谱补齐到 52 种：
 * 通透玻璃、软硬立体、珠光霓彩、复古印刷、真实肌理、动态氛围六大方向。
 * 与第一季共用同一套 .fx-* 外壳约定：不改数据、不改布局，画布 / 原型 / HTML 导出通用。
 */

export const EXTRA_EFFECTS: EffectDef[] = [
  /* ── 玻璃与通透 · 3 ─────────────────────────────────────────── */
  {
    id: 'frost',
    name: '冰霜玻璃',
    en: 'Frosted Ice',
    group: '玻璃与通透',
    description: '冷调冰蓝磨砂玻璃，表面凝结细密冰晶纹路，边缘像覆了一层薄霜。',
    tip: '清爽工具卡、夏季活动、数据面板',
  },
  {
    id: 'prism',
    name: '棱镜玻璃',
    en: 'Prism Glass',
    group: '玻璃与通透',
    description: '通透的折射玻璃上流转着光谱彩边，像阳光穿过三棱镜落在卡片上。',
    tip: 'AI 产品、音乐封面、重点入口',
  },
  {
    id: 'honey',
    name: '蜜糖凝胶',
    en: 'Honey Gel',
    group: '玻璃与通透',
    description: '琥珀色的半透明软糖质地，暖光从内部透出来，饱满又有弹性。',
    tip: '甜系按钮、会员徽章、活动卡片',
  },

  /* ── 立体与材质 · 3 ─────────────────────────────────────────── */
  {
    id: 'puffy',
    name: '充气糖团',
    en: 'Puffy 3D',
    group: '立体与材质',
    description: '像充了气的软糖抱枕，粉紫渐变加上大面积内高光，圆润蓬松。',
    tip: '年轻化按钮、头像、贴纸感卡片',
  },
  {
    id: 'papercut',
    name: '纸艺叠层',
    en: 'Paper Cut',
    group: '立体与材质',
    description: '奶油色卡纸一层层错位叠起，边缘干净，投影柔和，像手工立体书。',
    tip: '儿童教育、文创活动、内容卡片',
  },
  {
    id: 'memphis',
    name: '孟菲斯积木',
    en: 'Memphis Pop',
    group: '立体与材质',
    description: '明黄积木底、黑色描边与粉蓝错位实影，加上顽皮的波点，八十年代设计团体风格。',
    tip: '趣味活动、潮流海报、游戏入口',
  },

  /* ── 光感与色彩 · 6 ─────────────────────────────────────────── */
  {
    id: 'iridescent',
    name: '珠光贝母',
    en: 'Pearlescent',
    group: '光感与色彩',
    description: '粉、蓝、香槟金在奶白底上缓慢流动，像贝壳内壁的柔和珠光。',
    tip: '美妆个护、轻奢品牌、会员卡',
    motion: true,
  },
  {
    id: 'sunset',
    name: '熔金暮色',
    en: 'Molten Sunset',
    group: '光感与色彩',
    description: '杏橙、珊瑚粉到薰衣草紫的暮色渐变，右上角有一团融化的金色余晖。',
    tip: '节日活动、旅行产品、情感化入口',
  },
  {
    id: 'stardust',
    name: '星尘夜空',
    en: 'Stardust Night',
    group: '光感与色彩',
    description: '薰衣草紫的星云雾面上散落着白色与香槟金微光，像把一小块银河装进了卡片。',
    tip: '深色主题、音乐与 AI 产品',
    motion: true,
  },
  {
    id: 'neonedge',
    name: '双色霓虹边',
    en: 'Neon Edge',
    group: '光感与色彩',
    description: '只点亮边缘：青色内沿与洋红外晕相互咬合，不改变内部底色与可读性。',
    tip: '暗底按钮、科技卡片、夜间入口',
  },
  {
    id: 'sheen',
    name: '丝缎掠光',
    en: 'Satin Sheen',
    group: '光感与色彩',
    description: '一道柔和的高光带周期性斜掠过表面，像阳光划过丝绸。',
    tip: '按钮、卡片、浅色材质提亮',
    motion: true,
  },
  {
    id: 'ember',
    name: '熔岩余烬',
    en: 'Ember',
    group: '光感与色彩',
    description: '暖橙与琥珀色的光晕里飘着细小火星，像被壁炉烘暖的蜜色石板，温暖而有力量。',
    tip: '运动健身、游戏、深色重点卡片',
    motion: true,
  },

  /* ── 风格与复古 · 9 ─────────────────────────────────────────── */
  {
    id: 'riso',
    name: '孔版叠印',
    en: 'Risograph',
    group: '风格与复古',
    description: '荧光粉与湖蓝两版油墨轻微错位叠印，带着独立印刷工作室的手作气息。',
    tip: '独立杂志、展览海报、播客封面',
  },
  {
    id: 'film',
    name: '胶片颗粒',
    en: 'Film Grain',
    group: '风格与复古',
    description: '细密银盐颗粒、轻微暖调与暗角，像一张刚从胶片机里洗出来的照片。',
    tip: '摄影、旅行手账、怀旧内容',
  },
  {
    id: 'vhs',
    name: '录像带',
    en: 'VHS Tape',
    group: '风格与复古',
    description: '红青错位的色散、水平扫描线与缓慢上移的追踪噪带，一秒回到录像厅。',
    tip: '复古电子、派对活动、音乐封面',
    motion: true,
  },
  {
    id: 'blueprint',
    name: '蓝图晒印',
    en: 'Blueprint',
    group: '风格与复古',
    description: '浅蓝工程纸上的粗细双层坐标网格与晒印蓝边，理性又浪漫。',
    tip: '科技评测、建筑与工程、开发者活动',
  },
  {
    id: 'newsprint',
    name: '报刊半调',
    en: 'Newsprint Halftone',
    group: '风格与复古',
    description: '去色的新闻纸与规律排列的印刷网点，像老报纸上的大幅插图。',
    tip: 'Editorial 卡片、纪实内容、复古电台',
  },
  {
    id: 'deco',
    name: '装饰艺术',
    en: 'Art Deco',
    group: '风格与复古',
    description: '香槟金箔底上压着双层金线内框，克制的几何奢华，像一九二〇年代的请柬。',
    tip: '高端会员、婚礼请柬、品牌周年庆',
  },
  {
    id: 'washi',
    name: '浮世和纸',
    en: 'Washi Ukiyo-e',
    group: '风格与复古',
    description: '暖米色手漉和纸底纹，下沿荡开青海波纹，带着淡淡的旧墨色。',
    tip: '茶饮与餐饮、日系好物、文化内容',
  },
  {
    id: 'comic',
    name: '波普漫画',
    en: 'Pop Comic',
    group: '风格与复古',
    description: '粗黑墨线、硬投影和密集的印刷网点，让元素像从美式漫画分镜里跳出来。',
    tip: '潮玩、校园社团、趣味促销',
  },
  {
    id: 'polaroid',
    name: '拍立得相纸',
    en: 'Polaroid',
    group: '风格与复古',
    description: '给元素套上一圈厚实的暖白相纸边，并投下真实的一点点纸张阴影。',
    tip: '照片、头像、纪念卡片',
  },

  /* ── 肌理与工艺 · 8 ─────────────────────────────────────────── */
  {
    id: 'wood',
    name: '温润木纹',
    en: 'Natural Wood',
    group: '肌理与工艺',
    description: '胡桃木般深浅交错的山形木纹，带一圈温暖的受光边。',
    tip: '家居、咖啡、手作品牌',
  },
  {
    id: 'brushed',
    name: '拉丝金属',
    en: 'Brushed Metal',
    group: '肌理与工艺',
    description: '细密水平拉丝与冷银色斜向高光，像一块刚加工好的铝合金面板。',
    tip: '数码产品、汽车、工业风卡片',
  },
  {
    id: 'concrete',
    name: '清水微水泥',
    en: 'Micro Cement',
    group: '肌理与工艺',
    description: '冷灰水泥的细腻孔隙与不规则云纹，安静、克制、有建筑感。',
    tip: '建筑、家居、极简作品集',
  },
  {
    id: 'terrazzo',
    name: '水磨石',
    en: 'Terrazzo',
    group: '肌理与工艺',
    description: '奶油底色上镶嵌赤陶、鼠尾草绿与海军蓝的天然碎石，清新又活泼。',
    tip: '生活方式、甜品店、轻快卡片',
  },
  {
    id: 'leather',
    name: '鞍皮缝线',
    en: 'Saddle Leather',
    group: '肌理与工艺',
    description: '暖棕头层牛皮的细纹，四周压着一圈燕麦色手工明线。',
    tip: '手工皮具、威士忌、复古会员卡',
  },
  {
    id: 'linen',
    name: '亚麻织物',
    en: 'Linen Weave',
    group: '肌理与工艺',
    description: '经纬交错的天然亚麻布面，原麻色里透出细小的深浅纱线。',
    tip: '服饰家纺、有机食品、慢生活',
  },
  {
    id: 'enamel',
    name: '珐琅釉面',
    en: 'Enamel Glaze',
    group: '肌理与工艺',
    description: '高温烧制的蓝白珐琅，表面覆盖一层通透玻璃质釉光，厚实又明亮。',
    tip: '文创、徽章、精品按钮',
  },
  {
    id: 'sandstone',
    name: '砂岩暖砾',
    en: 'Warm Sandstone',
    group: '肌理与工艺',
    description: '被日光晒暖的细砂岩，颗粒均匀、颜色像沙漠里的第一缕晨光。',
    tip: '户外、香氛、度假主题',
  },

  /* ── 动态与氛围 · 5 ─────────────────────────────────────────── */
  {
    id: 'levitate',
    name: '轻浮呼吸',
    en: 'Levitate',
    group: '动态与氛围',
    description: '元素像失去重力一样缓慢上下浮动，并始终带着一团柔和的地面投影。',
    tip: '主视觉插画、头像、重点入口',
    motion: true,
  },
  {
    id: 'shimmer',
    name: '流金扫光',
    en: 'Golden Shimmer',
    group: '动态与氛围',
    description: '暖金色光带不断从左向右扫过表面，是会员与限量款的经典质感。',
    tip: '会员按钮、勋章、限量徽章',
    motion: true,
  },
  {
    id: 'pulse',
    name: '心跳脉冲',
    en: 'Heartbeat Pulse',
    group: '动态与氛围',
    description: '玫红色光圈从边缘向外有节奏地扩散，提醒「我在这里，点我」。',
    tip: '直播入口、消息提醒、行动按钮',
    motion: true,
  },
  {
    id: 'wobble',
    name: '果冻摇摆',
    en: 'Jelly Wobble',
    group: '动态与氛围',
    description: '内容轻轻左右摇摆并伴随轻微挤压回弹，像一块晃动的果冻。',
    tip: '吉祥物、活动贴纸、趣味按钮',
    motion: true,
  },
  {
    id: 'ripple',
    name: '水波纹',
    en: 'Water Ripple',
    group: '动态与氛围',
    description: '两圈天蓝色水波交替从边缘向外扩散并淡出，清透又有生命力。',
    tip: '打卡、定位、新功能提示',
    motion: true,
  },
]

/* -------------------------------------------------------------------------- */
/*                                扩展视效样式                                 */
/* -------------------------------------------------------------------------- */

export const EXTENDED_EFFECT_CSS = `
/* ═══ 玻璃与通透 · 扩展 ═══ */
.fx-frost{isolation:isolate;background:linear-gradient(135deg,rgba(203,235,255,.82) 0%,rgba(255,255,255,.24) 46%,rgba(144,201,255,.62) 100%);-webkit-backdrop-filter:blur(22px) saturate(1.3) brightness(1.08);backdrop-filter:blur(22px) saturate(1.3) brightness(1.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.78),inset 0 1.5px 0 rgba(255,255,255,.96),inset 0 -18px 26px -22px rgba(96,155,220,.5),0 12px 30px -12px rgba(43,88,130,.34)}
.fx-frost>.lc-content{opacity:calc(.9 - .04 * var(--fx-k,1));filter:saturate(1.04)}
.fx-frost::before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:3;pointer-events:none;background-image:repeating-linear-gradient(112deg,rgba(255,255,255,.42) 0 1px,transparent 1px 15px),repeating-linear-gradient(64deg,rgba(255,255,255,.28) 0 1px,transparent 1px 19px),radial-gradient(circle at 18% 24%,rgba(255,255,255,.8) 0 1px,transparent 1.6px),radial-gradient(circle at 76% 68%,rgba(255,255,255,.68) 0 1px,transparent 1.6px);opacity:calc(.46 * var(--fx-k,1));mix-blend-mode:screen}
.fx-frost::after{content:"";position:absolute;left:8%;right:8%;top:8%;height:22%;border-radius:inherit;pointer-events:none;z-index:2;background:linear-gradient(180deg,rgba(255,255,255,.52),rgba(255,255,255,0));filter:blur(.6px);opacity:calc(.62 * var(--fx-k,1))}

.fx-prism{isolation:isolate;background:linear-gradient(135deg,rgba(255,255,255,.46),rgba(255,255,255,.08) 52%,rgba(220,228,255,.26));-webkit-backdrop-filter:blur(20px) saturate(1.85) brightness(1.05);backdrop-filter:blur(20px) saturate(1.85) brightness(1.05);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.95),inset 0 0 0 1px rgba(255,255,255,.42),0 16px 36px -14px rgba(53,62,130,.4)}
.fx-prism>.lc-content{opacity:calc(.93 - .04 * var(--fx-k,1));filter:saturate(1.06) contrast(1.02)}
.fx-prism::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:2;background:conic-gradient(from 210deg at 28% 18%,rgba(94,234,212,.6),rgba(96,165,250,.16) 22%,transparent 42%,rgba(244,114,182,.36) 70%,rgba(253,224,71,.52) 86%,rgba(94,234,212,.6));opacity:calc(.38 * var(--fx-k,1));mix-blend-mode:screen}
.fx-prism::after{content:"";position:absolute;inset:-1px;border-radius:inherit;pointer-events:none;z-index:3;padding:2px;background:conic-gradient(from 140deg,#5eead4,#60a5fa,#c084fc,#fb7185,#fde047,#5eead4);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;opacity:calc(.9 * var(--fx-k,1))}

.fx-honey{isolation:isolate;background:linear-gradient(145deg,rgba(255,214,124,.82) 0%,rgba(255,168,74,.54) 52%,rgba(255,124,64,.62) 100%);-webkit-backdrop-filter:blur(14px) saturate(1.45) brightness(1.04);backdrop-filter:blur(14px) saturate(1.45) brightness(1.04);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.82),inset 0 -10px 18px rgba(214,108,38,.24),inset 0 0 0 1px rgba(255,244,214,.5),0 14px 28px -12px rgba(178,92,22,.5)}
.fx-honey>.lc-content{opacity:calc(.9 - .04 * var(--fx-k,1));filter:saturate(1.06) contrast(1.02)}
.fx-honey::before{content:"";position:absolute;left:8%;top:7%;width:46%;height:26%;border-radius:50%;pointer-events:none;z-index:2;background:radial-gradient(ellipse at center,rgba(255,255,255,.72),rgba(255,255,255,0) 70%);filter:blur(1px);opacity:calc(.72 * var(--fx-k,1))}

/* ═══ 立体与材质 · 扩展 ═══ */
.fx-puffy{isolation:isolate;background:radial-gradient(125% 135% at 28% 10%,#fff5fb 0%,#ffd1e8 24%,#f79fc9 55%,#d76aa9 100%);box-shadow:inset calc(-10px * var(--fx-k,1)) calc(-14px * var(--fx-k,1)) calc(22px * var(--fx-k,1)) rgba(151,52,109,.36),inset calc(10px * var(--fx-k,1)) calc(12px * var(--fx-k,1)) calc(24px * var(--fx-k,1)) rgba(255,255,255,.78),0 calc(14px * var(--fx-k,1)) calc(28px * var(--fx-k,1)) calc(-8px * var(--fx-k,1)) rgba(183,84,141,.44)}
.fx-puffy>.lc-content{opacity:calc(.9 - .06 * var(--fx-k,1));filter:saturate(1.08)}
.fx-puffy::before{content:"";position:absolute;left:10%;top:7%;width:46%;height:24%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.82),rgba(255,255,255,0));z-index:2;pointer-events:none;opacity:calc(.72 * var(--fx-k,1));filter:blur(1px)}

.fx-papercut{isolation:isolate;background:#fffaf0;box-shadow:inset 0 1px 0 #fff,0 calc(4px * var(--fx-k,1)) 0 #ead9b9,0 calc(8px * var(--fx-k,1)) 0 #fffdf6,0 calc(12px * var(--fx-k,1)) 0 #dcc9a4,calc(4px * var(--fx-k,1)) calc(18px * var(--fx-k,1)) calc(24px * var(--fx-k,1)) rgba(100,75,35,.24)}
.fx-papercut>.lc-content{opacity:calc(.97 - .02 * var(--fx-k,1))}
.fx-papercut::before{content:"";position:absolute;inset:calc(5px * var(--fx-k,1));border-radius:inherit;pointer-events:none;z-index:2;border:1px dashed rgba(176,142,86,.34);opacity:calc(.8 * var(--fx-k,1))}
.fx-papercut::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(rgba(140,100,48,.2) .5px,transparent .8px),radial-gradient(rgba(255,255,255,.6) .45px,transparent .8px);background-size:6px 6px,8px 8px;background-position:0 0,2px 3px;mix-blend-mode:multiply;opacity:calc(.32 * var(--fx-k,1))}

.fx-memphis{isolation:isolate;background:#ffe35c;box-shadow:0 0 0 calc(2px * var(--fx-k,1)) #1b1b2f,calc(5px * var(--fx-k,1)) calc(5px * var(--fx-k,1)) 0 0 #ff5d8f,calc(9px * var(--fx-k,1)) calc(9px * var(--fx-k,1)) 0 0 #25c9d0,0 calc(14px * var(--fx-k,1)) calc(24px * var(--fx-k,1)) calc(-8px * var(--fx-k,1)) rgba(27,27,47,.34)}
.fx-memphis>.lc-content{opacity:calc(.92 - .04 * var(--fx-k,1));filter:saturate(1.08) contrast(1.02)}
.fx-memphis::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(circle at 6px 6px,#ff5d8f 0 2px,transparent 2.5px),radial-gradient(circle at 22px 17px,#1b1b2f 0 1.4px,transparent 1.8px),linear-gradient(45deg,transparent 46%,#25c9d0 46% 54%,transparent 54%);background-size:28px 24px,31px 29px,34px 34px;opacity:calc(.26 * var(--fx-k,1));mix-blend-mode:multiply}

/* ═══ 光感与色彩 · 扩展 ═══ */
.fx-iridescent{isolation:isolate;background:linear-gradient(125deg,#fde2f3 0%,#d6f4ff 26%,#fff5cc 48%,#e4d9ff 70%,#d5fff1 100%);background-size:220% 220%;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.96),inset 0 0 0 1px rgba(255,255,255,.58),0 14px 32px -12px rgba(129,122,190,.42);animation:fx-irid 9s ease-in-out infinite alternate}
.fx-iridescent>.lc-content{position:relative;z-index:4;opacity:calc(.92 - .04 * var(--fx-k,1));filter:contrast(1.02)}
.fx-iridescent::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:2;background:radial-gradient(ellipse at 22% 16%,rgba(255,255,255,.96),rgba(255,255,255,0) 52%),linear-gradient(118deg,rgba(255,255,255,0) 38%,rgba(255,255,255,.56) 50%,rgba(255,255,255,0) 62%);opacity:calc(.72 * var(--fx-k,1))}
.fx-iridescent::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background:conic-gradient(from 40deg at 70% 80%,rgba(125,211,252,.42),rgba(249,168,212,.36),rgba(253,230,138,.38),rgba(167,243,208,.4),rgba(125,211,252,.42));mix-blend-mode:soft-light;opacity:calc(.8 * var(--fx-k,1))}

.fx-sunset{isolation:isolate;background:linear-gradient(160deg,#ffe9a8 0%,#ffc08a 26%,#ff9ba8 52%,#f2a0df 78%,#b8a9ff 100%);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.82),inset 0 -22px 30px -24px rgba(118,58,168,.5),0 16px 34px -14px rgba(218,108,128,.48)}
.fx-sunset>.lc-content{opacity:calc(.94 - .04 * var(--fx-k,1));filter:saturate(1.06) contrast(1.03)}
.fx-sunset::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:2;background:radial-gradient(circle at 82% 16%,rgba(255,248,196,.94) 0%,rgba(255,226,150,.56) 12%,rgba(255,226,150,0) 36%),linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,0) 44%);mix-blend-mode:screen;opacity:calc(.86 * var(--fx-k,1))}

.fx-stardust{isolation:isolate;background-color:#101744;background-image:radial-gradient(circle,rgba(255,255,255,.96) 0 1px,transparent 1.7px),radial-gradient(circle,rgba(191,219,254,.9) 0 1px,transparent 1.6px),radial-gradient(circle,rgba(253,230,138,.9) 0 .8px,transparent 1.4px),linear-gradient(148deg,#0a1247 0%,#24136a 52%,#47207c 100%);background-size:53px 47px,71px 67px,37px 41px,100% 100%;background-position:6px 8px,22px 19px,13px 25px,0 0;box-shadow:inset 0 1px 0 rgba(255,255,255,.24),inset 0 0 0 1px rgba(165,180,252,.2),0 0 calc(24px * var(--fx-k,1)) rgba(99,102,241,.42),0 18px 38px -14px rgba(8,10,40,.68);animation:fx-twinkle 4.4s ease-in-out infinite alternate}
.fx-stardust>.lc-content{opacity:calc(.88 - .04 * var(--fx-k,1));filter:saturate(1.06);text-shadow:0 1px 2px rgba(5,8,30,.2)}
.fx-stardust::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(circle,rgba(255,255,255,.98) 0 .85px,transparent 1.5px),radial-gradient(circle,rgba(253,230,138,.96) 0 .75px,transparent 1.4px),radial-gradient(circle,rgba(224,231,255,.92) 0 .55px,transparent 1.1px);background-size:47px 41px,67px 59px,31px 37px;background-position:11px 9px,29px 23px,6px 17px;opacity:calc(.76 * var(--fx-k,1))}

.fx-neonedge{isolation:isolate;box-shadow:inset 0 0 0 1.5px rgba(34,211,238,.8),inset 0 0 calc(14px * var(--fx-k,1)) rgba(34,211,238,.24),0 0 calc(10px * var(--fx-k,1)) rgba(236,72,153,.5),0 0 calc(24px * var(--fx-k,1)) rgba(34,211,238,.3)}
.fx-neonedge>.lc-content{filter:saturate(1.08) drop-shadow(0 0 calc(3px * var(--fx-k,1)) rgba(34,211,238,.22))}

.fx-sheen{isolation:isolate;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 10px 26px -14px rgba(30,50,60,.36)}
.fx-sheen::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background:linear-gradient(110deg,rgba(255,255,255,0) 30%,rgba(255,252,232,.78) 47%,rgba(255,255,255,.96) 52%,rgba(255,252,232,.3) 57%,rgba(255,255,255,0) 70%);background-size:260% 100%;background-position:140% 0;mix-blend-mode:soft-light;opacity:calc(.86 * var(--fx-k,1));animation:fx-sheen-slide 4.6s ease-in-out infinite alternate}

.fx-ember{isolation:isolate;background-color:#24120f;background-image:radial-gradient(circle at 16% 84%,rgba(255,163,64,.72) 0%,rgba(255,110,40,0) 38%),radial-gradient(circle at 84% 22%,rgba(255,98,52,.62) 0%,rgba(255,90,48,0) 42%),linear-gradient(150deg,#3a170f 0%,#6a2917 54%,#28100b 100%);background-size:190% 190%;box-shadow:inset 0 1px 0 rgba(255,190,120,.26),inset 0 0 0 1px rgba(255,140,80,.16),0 0 calc(22px * var(--fx-k,1)) rgba(255,96,36,.32),0 16px 34px -14px rgba(30,8,4,.72);animation:fx-ember-breathe 6s ease-in-out infinite alternate}
.fx-ember>.lc-content{opacity:calc(.86 - .05 * var(--fx-k,1));filter:saturate(1.1) contrast(1.02);text-shadow:0 1px 2px rgba(20,6,4,.2)}
.fx-ember::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(circle,rgba(255,214,128,.95) 0 .8px,transparent 1.3px),radial-gradient(circle,rgba(255,135,72,.9) 0 .7px,transparent 1.2px);background-size:29px 23px,43px 37px;background-position:4px 6px,17px 11px;mix-blend-mode:screen;opacity:calc(.5 * var(--fx-k,1));animation:fx-ember-rise 7s linear infinite}

/* ═══ 风格与复古 · 扩展 ═══ */
.fx-riso{isolation:isolate;box-shadow:inset 0 1px 0 rgba(255,255,255,.46),0 12px 26px -14px rgba(50,50,100,.4)}
.fx-riso>.lc-content{filter:contrast(1.05) saturate(1.12)}
.fx-riso::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background:radial-gradient(circle at 22% 28%,rgba(255,72,140,.3) 0%,rgba(255,72,140,0) 52%),radial-gradient(circle at 80% 72%,rgba(0,163,218,.3) 0%,rgba(0,163,218,0) 54%),radial-gradient(circle at 65% 12%,rgba(255,214,72,.16) 0%,rgba(255,214,72,0) 44%);mix-blend-mode:multiply;opacity:calc(.82 * var(--fx-k,1))}
.fx-riso::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(rgba(56,30,70,.42) .5px,transparent .8px),radial-gradient(rgba(255,255,255,.52) .45px,transparent .8px);background-size:5px 5px,7px 6px;background-position:0 0,2px 3px;mix-blend-mode:overlay;opacity:calc(.46 * var(--fx-k,1))}

.fx-film{isolation:isolate;box-shadow:inset 0 0 0 1px rgba(245,226,184,.3),inset 0 0 calc(30px * var(--fx-k,1)) rgba(43,26,10,.24),0 14px 30px -14px rgba(30,20,10,.56)}
.fx-film>.lc-content{filter:sepia(.15) contrast(1.04) saturate(.93) brightness(.99)}
.fx-film::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(rgba(255,244,220,.48) .55px,transparent .9px),radial-gradient(rgba(40,26,12,.42) .5px,transparent .85px),repeating-linear-gradient(87deg,rgba(255,244,220,.1) 0 1px,transparent 1px 17px);background-size:4px 4px,5px 5px,100% 100%;background-position:0 0,2px 2px,0 0;mix-blend-mode:overlay;opacity:calc(.58 * var(--fx-k,1))}

.fx-vhs{isolation:isolate;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),0 0 calc(14px * var(--fx-k,1)) rgba(255,0,128,.22),0 0 calc(22px * var(--fx-k,1)) rgba(0,224,255,.18)}
.fx-vhs>.lc-content{filter:saturate(1.24) contrast(1.06) drop-shadow(calc(1.4px * var(--fx-k,1)) 0 rgba(255,0,110,.52)) drop-shadow(calc(-1.4px * var(--fx-k,1)) 0 rgba(0,230,255,.52))}
.fx-vhs::before{content:"";position:absolute;left:0;right:0;top:-24%;height:22%;pointer-events:none;z-index:2;background:linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,.36) 42%,rgba(155,246,255,.24) 55%,rgba(255,255,255,0));mix-blend-mode:screen;opacity:calc(.58 * var(--fx-k,1));animation:fx-vhs-track 4.8s linear infinite}
.fx-vhs::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background:repeating-linear-gradient(180deg,rgba(0,0,0,.18) 0 1px,rgba(0,0,0,0) 1px 3px),linear-gradient(90deg,rgba(255,0,128,.12),rgba(0,0,0,0) 18%,rgba(0,0,0,0) 82%,rgba(0,224,255,.12));opacity:calc(.62 * var(--fx-k,1))}

.fx-blueprint{isolation:isolate;background-color:#eef6ff;background-image:radial-gradient(circle at 82% 16%,rgba(147,197,253,.42),rgba(147,197,253,0) 38%),linear-gradient(rgba(30,100,200,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(30,100,200,.2) 1px,transparent 1px),linear-gradient(rgba(30,100,200,.085) 1px,transparent 1px),linear-gradient(90deg,rgba(30,100,200,.085) 1px,transparent 1px);background-size:100% 100%,24px 24px,24px 24px,6px 6px,6px 6px;box-shadow:inset 0 0 0 1px rgba(38,105,190,.5),inset 0 0 0 4px rgba(238,246,255,.9),inset 0 0 0 5px rgba(38,105,190,.34),inset 0 0 26px rgba(66,133,220,.12),0 14px 30px -14px rgba(36,88,160,.46)}
.fx-blueprint>.lc-content{opacity:calc(.94 - .03 * var(--fx-k,1));filter:contrast(1.02)}

.fx-newsprint{isolation:isolate;background:#f5ecd8;box-shadow:inset 0 0 0 1px rgba(57,45,28,.38),inset 0 0 22px rgba(98,74,38,.12),0 12px 24px -14px rgba(50,38,20,.44)}
.fx-newsprint>.lc-content{filter:grayscale(1) contrast(1.14) sepia(.09);opacity:calc(.97 - .03 * var(--fx-k,1))}
.fx-newsprint::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(rgba(22,20,16,.48) .62px,transparent .95px);background-size:4px 4px;mix-blend-mode:multiply;opacity:calc(.48 * var(--fx-k,1))}

.fx-deco{isolation:isolate;background:radial-gradient(130% 120% at 18% 4%,#fffdf4 0%,#fff4d6 34%,#f0d59a 100%);box-shadow:inset 0 0 0 2px #b8893b,inset 0 0 0 5px rgba(255,250,232,.94),inset 0 0 0 6px rgba(184,137,59,.78),inset 0 0 0 9px rgba(255,244,214,.64),inset 0 0 0 10px rgba(184,137,59,.4),0 16px 34px -14px rgba(118,82,26,.48)}
.fx-deco>.lc-content{opacity:calc(.96 - .03 * var(--fx-k,1));filter:saturate(1.04)}
.fx-deco::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:repeating-conic-gradient(from 12deg at 0% 100%,rgba(184,137,59,.3) 0 1deg,rgba(184,137,59,0) 1deg 11deg),repeating-conic-gradient(from 158deg at 100% 0%,rgba(184,137,59,.26) 0 1deg,rgba(184,137,59,0) 1deg 11deg);-webkit-mask-image:radial-gradient(circle at 0% 100%,#000 0,transparent 34%),radial-gradient(circle at 100% 0%,#000 0,transparent 34%);mask-image:radial-gradient(circle at 0% 100%,#000 0,transparent 34%),radial-gradient(circle at 100% 0%,#000 0,transparent 34%);opacity:calc(.56 * var(--fx-k,1))}
.fx-deco::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:2;background:linear-gradient(118deg,rgba(255,255,255,0) 38%,rgba(255,255,255,.42) 50%,rgba(255,255,255,0) 62%);opacity:calc(.5 * var(--fx-k,1))}

.fx-washi{isolation:isolate;background:linear-gradient(150deg,#fdf3dc 0%,#f5e3c2 55%,#ecd1a8 100%);box-shadow:inset 0 0 0 1px rgba(143,102,63,.28),inset 0 0 calc(24px * var(--fx-k,1)) rgba(170,115,60,.16),0 14px 30px -14px rgba(85,60,30,.44)}
.fx-washi>.lc-content{filter:sepia(.07) saturate(.95) contrast(1.02);opacity:calc(.96 - .03 * var(--fx-k,1))}
.fx-washi::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:2;background-image:repeating-radial-gradient(circle at 50% 100%,rgba(30,88,122,.26) 0 1px,rgba(30,88,122,0) 1px 7px);background-size:28px 14px;background-position:0 100%;-webkit-mask-image:linear-gradient(180deg,transparent 30%,rgba(0,0,0,.35) 62%,#000 100%);mask-image:linear-gradient(180deg,transparent 30%,rgba(0,0,0,.35) 62%,#000 100%);opacity:calc(.68 * var(--fx-k,1));mix-blend-mode:multiply}
.fx-washi::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(rgba(136,96,48,.32) .5px,transparent .85px),repeating-linear-gradient(8deg,rgba(255,250,232,.2) 0 1px,transparent 1px 19px);background-size:5px 6px,100% 100%;mix-blend-mode:multiply;opacity:calc(.36 * var(--fx-k,1))}

.fx-comic{isolation:isolate;box-shadow:inset 0 0 0 calc(2.5px * var(--fx-k,1)) #16131c,calc(5px * var(--fx-k,1)) calc(5px * var(--fx-k,1)) 0 0 #16131c,0 12px 20px -12px rgba(20,15,30,.5)}
.fx-comic>.lc-content{filter:saturate(1.24) contrast(1.08)}
.fx-comic::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(rgba(22,19,28,.42) .72px,transparent 1px),radial-gradient(rgba(255,64,129,.35) .62px,transparent .95px);background-size:5px 5px,11px 11px;background-position:0 0,2px 3px;mix-blend-mode:multiply;opacity:calc(.48 * var(--fx-k,1))}

.fx-polaroid{isolation:isolate;box-shadow:0 0 0 calc(7px * var(--fx-k,1)) #fffdf8,0 0 0 calc(8px * var(--fx-k,1)) rgba(96,78,52,.16),0 calc(16px * var(--fx-k,1)) calc(30px * var(--fx-k,1)) calc(-8px * var(--fx-k,1)) rgba(20,20,20,.42)}
.fx-polaroid>.lc-content{filter:saturate(.95) contrast(1.03) sepia(.035)}
.fx-polaroid::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;box-shadow:inset 0 0 calc(18px * var(--fx-k,1)) rgba(72,48,18,.12),inset 0 1px 0 rgba(255,255,255,.24)}

/* ═══ 肌理与工艺 ═══ */
.fx-wood{isolation:isolate;background:#b77e50;box-shadow:inset 0 1px 0 rgba(255,228,190,.5),inset 0 calc(-6px * var(--fx-k,1)) calc(12px * var(--fx-k,1)) rgba(78,42,18,.22),0 14px 28px -14px rgba(82,48,22,.5)}
.fx-wood>.lc-content{opacity:calc(.95 - .04 * var(--fx-k,1));filter:saturate(1.03)}
.fx-wood::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-color:rgba(202,148,98,.26);background-image:repeating-linear-gradient(91deg,rgba(92,52,24,.36) 0 1px,rgba(92,52,24,0) 1px 7px),repeating-linear-gradient(89deg,rgba(255,235,200,.34) 0 1px,rgba(255,235,200,0) 1px 11px),repeating-radial-gradient(ellipse at 30% 50%,rgba(82,44,18,.22) 0 1px,rgba(82,44,18,0) 1px 8px);mix-blend-mode:multiply;opacity:calc(.62 * var(--fx-k,1))}

.fx-brushed{isolation:isolate;background:linear-gradient(135deg,#dfe5ea 0%,#f8fafb 32%,#b8c2cc 56%,#f1f4f6 78%,#cfd8e0 100%);box-shadow:inset 0 1px 0 #fff,inset 0 -1px 0 rgba(60,75,90,.35),0 14px 28px -14px rgba(45,62,80,.5)}
.fx-brushed>.lc-content{opacity:calc(.94 - .04 * var(--fx-k,1));filter:saturate(.9) contrast(1.02)}
.fx-brushed::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:repeating-linear-gradient(92deg,rgba(255,255,255,.38) 0 1px,rgba(255,255,255,0) 1px 3px),repeating-linear-gradient(90deg,rgba(70,90,110,.16) 0 1px,rgba(70,90,110,0) 1px 5px);mix-blend-mode:overlay;opacity:calc(.62 * var(--fx-k,1))}

.fx-concrete{isolation:isolate;background:linear-gradient(145deg,#ecebe6 0%,#cfcfc8 48%,#e4e3dc 74%,#bdbdb5 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.78),inset 0 0 calc(22px * var(--fx-k,1)) rgba(70,70,65,.14),0 14px 28px -14px rgba(50,50,45,.42)}
.fx-concrete>.lc-content{opacity:calc(.96 - .04 * var(--fx-k,1));filter:saturate(.9)}
.fx-concrete::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(rgba(65,65,60,.5) .55px,transparent .9px),radial-gradient(rgba(255,255,255,.72) .6px,transparent .95px),radial-gradient(circle at 30% 40%,rgba(90,90,85,.2),rgba(90,90,85,0) 42%),radial-gradient(circle at 74% 68%,rgba(255,255,255,.26),rgba(255,255,255,0) 38%);background-size:5px 6px,7px 8px,100% 100%,100% 100%;background-position:0 0,3px 2px,0 0,0 0;mix-blend-mode:multiply;opacity:calc(.5 * var(--fx-k,1))}

.fx-terrazzo{isolation:isolate;background:#f4efe4;box-shadow:inset 0 1px 0 #fff,inset 0 0 0 1px rgba(120,105,85,.18),0 12px 26px -14px rgba(80,65,45,.34)}
.fx-terrazzo>.lc-content{opacity:calc(.985 - .015 * var(--fx-k,1))}
.fx-terrazzo::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(ellipse at 20% 34%,#e88b74 0 3.2px,transparent 3.8px),radial-gradient(ellipse at 68% 18%,#7fa99b 0 2.6px,transparent 3.2px),radial-gradient(ellipse at 84% 62%,#e6b655 0 2.8px,transparent 3.4px),radial-gradient(ellipse at 38% 76%,#5b82b5 0 2.2px,transparent 2.8px),radial-gradient(ellipse at 12% 88%,#d8b79a 0 3px,transparent 3.6px);background-size:62px 52px,58px 61px,67px 57px,73px 63px,53px 59px;mix-blend-mode:multiply;opacity:calc(.72 * var(--fx-k,1))}

.fx-leather{isolation:isolate;background:radial-gradient(120% 130% at 28% 18%,#e0b18d 0%,#ca8d66 48%,#ae6c4c 100%);box-shadow:inset 0 1px 0 rgba(255,232,210,.5),inset 0 calc(-6px * var(--fx-k,1)) calc(14px * var(--fx-k,1)) rgba(92,42,20,.26),0 14px 28px -12px rgba(70,35,20,.56)}
.fx-leather>.lc-content{opacity:calc(.95 - .04 * var(--fx-k,1));filter:saturate(1.04) contrast(1.02)}
.fx-leather::after{content:"";position:absolute;inset:calc(6px * var(--fx-k,1));border-radius:inherit;border:1.5px dashed rgba(255,238,214,.8);pointer-events:none;z-index:3;background-image:radial-gradient(rgba(88,42,20,.32) .5px,transparent .9px),radial-gradient(rgba(255,228,198,.3) .45px,transparent .8px);background-size:5px 5px,7px 6px;background-position:0 0,2px 2px;opacity:calc(.82 * var(--fx-k,1))}

.fx-linen{isolation:isolate;background:#f4ede0;box-shadow:inset 0 1px 0 #fff,0 12px 26px -14px rgba(100,80,50,.32)}
.fx-linen>.lc-content{opacity:calc(.97 - .025 * var(--fx-k,1))}
.fx-linen::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:repeating-linear-gradient(0deg,rgba(120,95,60,.24) 0 1px,rgba(120,95,60,0) 1px 4px),repeating-linear-gradient(90deg,rgba(120,95,60,.21) 0 1px,rgba(120,95,60,0) 1px 4px),repeating-linear-gradient(45deg,rgba(255,255,255,.34) 0 1px,rgba(255,255,255,0) 1px 6px);mix-blend-mode:multiply;opacity:calc(.6 * var(--fx-k,1))}

.fx-enamel{isolation:isolate;background:linear-gradient(145deg,#fdfbf2 0%,#dfe9ff 32%,#a8d5ff 62%,#6b9eff 100%);box-shadow:inset 0 calc(2px * var(--fx-k,1)) 0 rgba(255,255,255,.94),inset 0 calc(-8px * var(--fx-k,1)) calc(14px * var(--fx-k,1)) rgba(24,58,140,.36),inset 0 0 0 1px rgba(255,255,255,.5),0 14px 30px -12px rgba(48,83,166,.55)}
.fx-enamel>.lc-content{opacity:calc(.91 - .05 * var(--fx-k,1));filter:saturate(1.08) contrast(1.03)}
.fx-enamel::before{content:"";position:absolute;left:8%;top:6%;width:52%;height:30%;border-radius:50%;pointer-events:none;z-index:2;background:radial-gradient(ellipse at center,rgba(255,255,255,.9),rgba(255,255,255,0) 70%);filter:blur(1px);opacity:calc(.78 * var(--fx-k,1))}

.fx-sandstone{isolation:isolate;background:linear-gradient(145deg,#f2dfc3 0%,#dcb98e 52%,#c79a6d 100%);box-shadow:inset 0 1px 0 rgba(255,246,230,.8),inset 0 calc(-6px * var(--fx-k,1)) calc(12px * var(--fx-k,1)) rgba(120,76,40,.22),0 14px 28px -14px rgba(110,75,40,.5)}
.fx-sandstone>.lc-content{opacity:calc(.95 - .04 * var(--fx-k,1))}
.fx-sandstone::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background-image:radial-gradient(rgba(112,72,38,.46) .55px,transparent .9px),radial-gradient(rgba(255,246,226,.72) .6px,transparent .95px),radial-gradient(circle at 24% 32%,rgba(255,245,220,.3),rgba(255,245,220,0) 36%);background-size:4px 5px,6px 5px,100% 100%;background-position:0 0,2px 1px,0 0;mix-blend-mode:overlay;opacity:calc(.72 * var(--fx-k,1))}

/* ═══ 动态与氛围 ═══ */
.fx-levitate{isolation:isolate;box-shadow:0 calc(14px * var(--fx-k,1)) calc(24px * var(--fx-k,1)) calc(-12px * var(--fx-k,1)) rgba(24,52,80,.4)}
.fx-levitate>.lc-content{animation:fx-levitate 3.6s ease-in-out infinite}

.fx-shimmer{isolation:isolate;box-shadow:0 0 0 1px rgba(255,236,180,.48),0 10px 26px -12px rgba(180,130,40,.38)}
.fx-shimmer::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;background:linear-gradient(108deg,rgba(255,255,255,0) 32%,rgba(255,228,150,.66) 46%,rgba(255,255,255,.96) 51%,rgba(255,236,170,.56) 56%,rgba(255,255,255,0) 70%);background-size:230% 100%;background-position:140% 0;mix-blend-mode:soft-light;opacity:calc(.92 * var(--fx-k,1));animation:fx-shimmer 3.8s linear infinite}

.fx-pulse{isolation:isolate;box-shadow:0 0 0 calc(1px * var(--fx-k,1)) rgba(251,113,133,.56),0 0 calc(18px * var(--fx-k,1)) rgba(244,63,94,.3);animation:fx-pulse 1.8s cubic-bezier(.2,.7,.3,1) infinite}
.fx-pulse>.lc-content{filter:saturate(1.04)}

.fx-wobble{isolation:isolate;box-shadow:0 calc(8px * var(--fx-k,1)) calc(18px * var(--fx-k,1)) calc(-8px * var(--fx-k,1)) rgba(80,50,110,.36)}
.fx-wobble>.lc-content{transform-origin:50% 80%;animation:fx-wobble 2.8s ease-in-out infinite}

.fx-ripple{isolation:isolate;box-shadow:inset 0 0 0 1px rgba(56,189,248,.46),0 0 calc(20px * var(--fx-k,1)) rgba(56,189,248,.26)}
.fx-ripple::before,.fx-ripple::after{content:"";position:absolute;inset:0;border-radius:inherit;border:1.5px solid rgba(56,189,248,.62);pointer-events:none;z-index:3;opacity:0;animation:fx-ripple 3.2s ease-out infinite}
.fx-ripple::after{animation-delay:1.6s}

/* ═══ 扩展包关键帧 ═══ */
@keyframes fx-irid{0%{background-position:0% 30%}100%{background-position:100% 70%}}
@keyframes fx-twinkle{0%{background-position:6px 8px,22px 19px,13px 25px,0 0;filter:brightness(.96)}100%{background-position:10px 5px,18px 15px,16px 20px,0 0;filter:brightness(1.08)}}
@keyframes fx-ember-breathe{0%{background-position:0% 0%;filter:brightness(.97)}100%{background-position:100% 100%;filter:brightness(1.07)}}
@keyframes fx-ember-rise{0%{background-position:4px 6px,17px 11px}100%{background-position:4px -40px,17px -63px}}
@keyframes fx-sheen-slide{0%{background-position:145% 0}100%{background-position:-45% 0}}
@keyframes fx-vhs-track{0%{transform:translateY(0)}100%{transform:translateY(560%)}}
@keyframes fx-levitate{0%,100%{transform:translateY(0)}50%{transform:translateY(calc(-5px * var(--fx-k,1)))}}
@keyframes fx-shimmer{0%{background-position:150% 0}55%,100%{background-position:-55% 0}}
@keyframes fx-pulse{0%{box-shadow:0 0 0 calc(1px * var(--fx-k,1)) rgba(251,113,133,.62),0 0 calc(14px * var(--fx-k,1)) rgba(244,63,94,.34)}55%{box-shadow:0 0 0 calc(8px * var(--fx-k,1)) rgba(251,113,133,.16),0 0 calc(26px * var(--fx-k,1)) rgba(244,63,94,.2)}100%{box-shadow:0 0 0 calc(13px * var(--fx-k,1)) rgba(251,113,133,0),0 0 calc(30px * var(--fx-k,1)) rgba(244,63,94,.08)}}
@keyframes fx-wobble{0%,100%{transform:rotate(0deg) scale(1,1)}22%{transform:rotate(-2.2deg) scale(1.018,.984)}44%{transform:rotate(1.9deg) scale(.988,1.014)}66%{transform:rotate(-1.1deg) scale(1.006,.994)}84%{transform:rotate(.6deg) scale(.998,1.002)}}
@keyframes fx-ripple{0%{transform:scale(1);opacity:calc(.72 * var(--fx-k,1))}70%{transform:scale(1.055);opacity:0}100%{transform:scale(1.055);opacity:0}}
`
