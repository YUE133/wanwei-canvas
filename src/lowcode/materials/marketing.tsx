import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  CreditCard,
  LayoutTemplate,
  Navigation,
  PanelsTopLeft,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react'
import type { CSSProperties } from 'react'
import { DynamicIcon, ICON_MAP } from '../icons'
import { FONT_OPTIONS, SHADOW_OPTIONS, cContent, cStyle, cType, clamp, fontStack, hexToRgba, num, shadowCss, splitList } from '../shared'
import type { MaterialDef } from '../types'
import { FONT_WEIGHT_OPTIONS } from './base'

/* ============================== 顶部导航 ============================== */

const navbarMaterial: MaterialDef = {
  type: 'navbar',
  label: '顶部导航',
  group: '营销版式',
  icon: Navigation,
  keywords: ['导航', 'navbar', '菜单', '头部', 'header', '品牌'],
  description: '品牌标识 + 菜单链接 + 行动按钮，适配深浅两种底色',
  defaultSize: { w: 1200, h: 72 },
  createProps: () => ({
    brand: '新芽设计节',
    links: '活动介绍,日程安排,导师阵容,常见问题',
    cta: '立即报名',
    theme: 'dark',
    accent: '#F3C17C',
    ctaTextColor: '#10231F',
    fill: '',
    radius: 0,
  }),
  controls: [
    cContent('brand', '品牌名称'),
    cContent('links', '菜单（逗号分隔）'),
    cContent('cta', '右侧按钮文字'),
    cContent('theme', '配色主题', 'segmented', {
      options: [
        { label: '深色', value: 'dark' },
        { label: '浅色', value: 'light' },
      ],
    }),
    cStyle('fill', '背景填充（留空跟随主题）', 'color'),
    cStyle('accent', '按钮 / 标识强调色', 'color'),
    cStyle('ctaTextColor', '按钮文字颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 32, step: 1, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 0),
  render: (p: Record<string, any>) => {
    const dark = p.theme !== 'light'
    const bg = p.fill || (dark ? '#0E2A23' : '#FBF9F3')
    const fg = dark ? '#FBF7EE' : '#1E2B27'
    const muted = dark ? 'rgba(251,247,238,.68)' : '#66736D'
    const links = splitList(p.links)
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '0 56px',
          background: bg,
          borderBottom: `1px solid ${dark ? 'rgba(255,255,255,.07)' : 'rgba(30,43,39,.07)'}`,
          borderRadius: num(p.radius, 0),
          color: fg,
          fontFamily: fontStack('sans'),
          overflow: 'hidden',
          whiteSpace: 'nowrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <span
            style={{
              width: 31,
              height: 31,
              borderRadius: 9,
              background: p.accent,
              color: p.ctaTextColor || '#10231F',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 15,
              boxShadow: `0 5px 16px -5px ${hexToRgba(p.accent, 0.55)}`,
            }}
          >
            {String(p.brand || '万').slice(0, 1)}
          </span>
          <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: 0.5, color: fg }}>{p.brand}</span>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
          {links.map((link, i) => (
            <span key={i} style={{ fontSize: 13.5, fontWeight: i === 0 ? 600 : 500, color: i === 0 ? fg : muted }}>
              {link}
            </span>
          ))}
        </div>
        {p.cta && (
          <span
            style={{
              flexShrink: 0,
              height: 37,
              padding: '0 19px',
              borderRadius: 999,
              background: p.accent,
              color: p.ctaTextColor || '#10231F',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 12.5,
              fontWeight: 700,
              boxShadow: `0 8px 20px -8px ${hexToRgba(p.accent, 0.6)}`,
            }}
          >
            {p.cta}
            <ArrowUpRight size={14} strokeWidth={2.4} />
          </span>
        )}
      </div>
    )
  },
}

/* ============================== 营销横幅 ============================== */

const heroMaterial: MaterialDef = {
  type: 'hero',
  label: '营销横幅',
  group: '营销版式',
  icon: LayoutTemplate,
  keywords: ['hero', '横幅', 'banner', '首屏', '主视觉', '落地页', '营销'],
  description: '带氛围光斑的主视觉横幅：眉题、大标题、副文案与双按钮',
  defaultSize: { w: 780, h: 440 },
  createProps: () => ({
    eyebrow: '2026 · CAMPUS DESIGN WEEK',
    title: '让好点子\n在画布上长出来',
    subtitle: '零代码，也能把脑海里的页面一寸一寸搭出来。',
    primaryLabel: '立即体验',
    secondaryLabel: '了解更多',
    showSecondary: true,
    align: 'left',
    fontWeight: 700,
    titleSize: 54,
    fill: 'linear-gradient(135deg,#0C241F 0%,#103C31 52%,#175445 100%)',
    accent: '#F3C17C',
    textColor: '#FDF8EE',
    mutedColor: 'rgba(253,248,238,.74)',
    ctaTextColor: '#10231F',
    fontFamily: 'sans',
    radius: 0,
  }),
  controls: [
    cContent('eyebrow', '眉题'),
    cContent('title', '主标题（回车换行）', 'textarea'),
    cContent('subtitle', '副标题', 'textarea'),
    cContent('primaryLabel', '主按钮文字'),
    cContent('ctaTextColor', '主按钮文字颜色', 'color', { group: '样式' }),
    cContent('secondaryLabel', '次按钮文字', 'text', { when: (p: Record<string, any>) => !!p.showSecondary }),
    cContent('showSecondary', '显示次按钮', 'toggle'),
    cContent('align', '对齐方式', 'segmented', {
      options: [
        { label: '左对齐', value: 'left' },
        { label: '居中', value: 'center' },
      ],
    }),
    cType('fontFamily', '标题字体', 'select', { options: FONT_OPTIONS }),
    cType('titleSize', '标题字号', 'number', { min: 24, max: 96, step: 1, suffix: 'px' }),
    cType('fontWeight', '标题字重', 'select', { options: FONT_WEIGHT_OPTIONS }),
    cStyle('fill', '背景渐变', 'color'),
    cStyle('accent', '强调色', 'color'),
    cStyle('textColor', '标题颜色', 'color'),
    cStyle('mutedColor', '副标题颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 48, step: 1, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 0),
  render: (p: Record<string, any>) => {
    const center = p.align === 'center'
    const accent = p.accent || '#F3C17C'
    const muted = p.mutedColor || 'rgba(253,248,238,.74)'
    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: center ? 'center' : 'flex-start',
          justifyContent: 'center',
          padding: center ? '0 64px' : '0 76px',
          background: p.fill,
          color: p.textColor,
          borderRadius: num(p.radius, 0),
          fontFamily: fontStack('sans'),
          overflow: 'hidden',
        }}
      >
        {/* 氛围装饰：同心光环、柔光色团、点阵 */}
        <div style={{ position: 'absolute', width: 420, height: 420, borderRadius: '50%', border: `1px solid ${hexToRgba(accent, 0.22)}`, right: -64, top: -128, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: 620, height: 620, borderRadius: '50%', border: `1px solid ${hexToRgba(accent, 0.10)}`, right: -166, top: -228, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: 320, height: 320, borderRadius: '50%', background: `radial-gradient(circle at 34% 34%, ${hexToRgba(accent, 0.42)}, ${hexToRgba(accent, 0.06)} 52%, ${hexToRgba(accent, 0)} 70%)`, right: 92, top: 92, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: 360, height: 360, borderRadius: '50%', background: `radial-gradient(circle at 50% 50%, ${hexToRgba('#34d399', 0.20)}, ${hexToRgba('#34d399', 0)} 68%)`, left: -150, bottom: -190, pointerEvents: 'none' }} />
        <div
          style={{
            position: 'absolute',
            width: 260,
            height: 190,
            right: 58,
            top: 112,
            backgroundImage: `radial-gradient(${hexToRgba('#FFFFFF', 0.20)} 1.2px, transparent 1.4px)`,
            backgroundSize: '16px 16px',
            pointerEvents: 'none',
          }}
        />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: center ? 840 : 680, display: 'flex', flexDirection: 'column', alignItems: center ? 'center' : 'flex-start', textAlign: center ? 'center' : 'left' }}>
          {p.eyebrow && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: accent, fontSize: 12, fontWeight: 700, letterSpacing: 2.2, lineHeight: 1.3 }}>
              <span style={{ width: 24, height: 1.5, borderRadius: 2, background: accent, opacity: 0.85 }} />
              {p.eyebrow}
            </div>
          )}
          <div
            style={{
              marginTop: 20,
              fontFamily: fontStack(p.fontFamily || 'sans'),
              fontSize: num(p.titleSize, 54),
              fontWeight: num(p.fontWeight, 700),
              lineHeight: 1.2,
              letterSpacing: center ? 0.5 : -0.6,
              color: p.textColor,
              whiteSpace: 'pre-wrap',
              textShadow: '0 2px 24px rgba(0,0,0,.12)',
            }}
          >
            {p.title}
          </div>
          {p.subtitle && (
            <div style={{ marginTop: 20, maxWidth: center ? 600 : 540, fontSize: 15.5, lineHeight: 1.8, color: muted, whiteSpace: 'pre-wrap' }}>
              {p.subtitle}
            </div>
          )}
          <div style={{ marginTop: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            {p.primaryLabel && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  height: 47,
                  padding: '0 24px',
                  borderRadius: 14,
                  background: accent,
                  color: p.ctaTextColor || '#10231F',
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: 0.2,
                  boxShadow: `0 12px 28px -10px ${hexToRgba(accent, 0.65)}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.primaryLabel}
                <ArrowUpRight size={16} strokeWidth={2.2} />
              </span>
            )}
            {p.showSecondary && p.secondaryLabel && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  height: 47,
                  padding: '0 22px',
                  borderRadius: 14,
                  border: `1px solid ${hexToRgba('#FFFFFF', 0.24)}`,
                  background: hexToRgba('#FFFFFF', 0.045),
                  color: p.textColor,
                  fontSize: 14,
                  fontWeight: 600,
                  letterSpacing: 0.2,
                  whiteSpace: 'nowrap',
                }}
              >
                <Sparkles size={15} strokeWidth={1.9} />
                {p.secondaryLabel}
              </span>
            )}
          </div>
        </div>
      </div>
    )
  },
}

/* ============================== 特性卡片 ============================== */

const featureCardMaterial: MaterialDef = {
  type: 'feature-card',
  label: '特性卡片',
  group: '营销版式',
  icon: PanelsTopLeft,
  keywords: ['特性', '卖点', '卡片', 'feature', '介绍', '优势'],
  description: '图标 + 标题 + 说明的卖点卡片，适合三栏并排',
  defaultSize: { w: 300, h: 180 },
  createProps: () => ({
    icon: 'sparkles',
    title: '自由拖拽，所想即所得',
    description: '把左侧组件拖进画布，像搭积木一样组合页面，全程不需要写一行代码。',
    iconColor: '#2F6B57',
    iconBg: '#E7F1EC',
    fill: '#FFFFFF',
    titleColor: '#1E2B27',
    textColor: '#6F7C75',
    borderColor: '#ECE7DC',
    radius: 22,
    shadow: 'soft',
  }),
  controls: [
    cContent('icon', '图标', 'icon'),
    cContent('title', '标题'),
    cContent('description', '说明文字', 'textarea'),
    cStyle('fill', '卡片底色', 'color'),
    cStyle('iconColor', '图标颜色', 'color'),
    cStyle('iconBg', '图标底色', 'color'),
    cStyle('titleColor', '标题颜色', 'color'),
    cStyle('textColor', '说明颜色', 'color'),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 40, step: 1, suffix: 'px' }),
    cStyle('shadow', '投影', 'select', { options: SHADOW_OPTIONS }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 22),
  render: (p: Record<string, any>) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        padding: '22px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        background: p.fill,
        border: `1px solid ${p.borderColor}`,
        borderRadius: num(p.radius, 22),
        boxShadow: shadowCss(p.shadow),
        fontFamily: fontStack('sans'),
        overflow: 'hidden',
      }}
    >
      <span
        style={{
          width: 44,
          height: 44,
          flexShrink: 0,
          borderRadius: 13,
          background: p.iconBg || hexToRgba(p.iconColor, 0.1),
          color: p.iconColor,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <DynamicIcon name={p.icon} size={22} strokeWidth={1.8} />
      </span>
      <div style={{ marginTop: 16, fontSize: 17, fontWeight: 700, color: p.titleColor, lineHeight: 1.35, letterSpacing: 0.2, whiteSpace: 'nowrap' }}>
        {p.title}
      </div>
      <div style={{ marginTop: 8, fontSize: 13.5, lineHeight: 1.7, color: p.textColor, overflow: 'hidden' }}>{p.description}</div>
    </div>
  ),
}

/* ============================== 定价卡片 ============================== */

const pricingCardMaterial: MaterialDef = {
  type: 'pricing-card',
  label: '定价卡片',
  group: '营销版式',
  icon: CreditCard,
  keywords: ['定价', '价格', '套餐', 'pricing', 'plan', '会员', '价格表'],
  description: '套餐名、价格、权益清单与行动按钮，可高亮为推荐方案',
  defaultSize: { w: 300, h: 420 },
  createProps: () => ({
    plan: '个人版',
    price: '¥0',
    period: '/ 永久免费',
    description: '适合初次尝试页面设计的你',
    features: '3 个设计项目\n基础组件库\n本地导出 HTML',
    buttonLabel: '免费开始',
    highlighted: false,
    accent: '#2F6B57',
    fill: '#FFFFFF',
    textColor: '#1E2B27',
    mutedColor: '#6F7C75',
    borderColor: '#ECE7DC',
    buttonTextColor: '#FFFFFF',
    radius: 24,
  }),
  controls: [
    cContent('plan', '套餐名称'),
    cContent('price', '价格'),
    cContent('period', '计费周期'),
    cContent('description', '一句说明'),
    cContent('features', '权益清单（每行一条）', 'textarea'),
    cContent('buttonLabel', '按钮文字'),
    cContent('highlighted', '推荐方案高亮', 'toggle'),
    cStyle('fill', '卡片底色', 'color'),
    cStyle('accent', '强调色', 'color'),
    cStyle('textColor', '主文字颜色', 'color'),
    cStyle('mutedColor', '次要文字颜色', 'color'),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('buttonTextColor', '按钮文字颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 40, step: 1, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 24),
  render: (p: Record<string, any>) => {
    const lines = String(p.features || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          padding: '26px 24px 24px',
          display: 'flex',
          flexDirection: 'column',
          background: p.fill,
          border: `1px solid ${p.borderColor}`,
          borderRadius: num(p.radius, 24),
          boxShadow: shadowCss(p.highlighted ? 'lift' : 'soft'),
          color: p.textColor,
          fontFamily: fontStack('sans'),
          overflow: 'hidden',
        }}
      >
        {p.highlighted && (
          <span
            style={{
              position: 'absolute',
              top: 22,
              right: 22,
              height: 23,
              padding: '0 9px',
              borderRadius: 999,
              background: p.accent,
              color: p.buttonTextColor || '#10231F',
              display: 'inline-flex',
              alignItems: 'center',
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: 0.3,
              whiteSpace: 'nowrap',
            }}
          >
            最受欢迎
          </span>
        )}
        <div style={{ fontSize: 13.5, fontWeight: 700, color: p.accent, letterSpacing: 0.6, lineHeight: 1.3 }}>{p.plan}</div>
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: 40, fontWeight: 800, lineHeight: 1, letterSpacing: -1.2, color: p.textColor, fontVariantNumeric: 'tabular-nums' }}>{p.price}</span>
          <span style={{ fontSize: 12.5, fontWeight: 500, color: p.mutedColor }}>{p.period}</span>
        </div>
        <div style={{ marginTop: 9, fontSize: 12.5, lineHeight: 1.65, color: p.mutedColor }}>{p.description}</div>
        <div style={{ margin: '19px 0 16px', height: 1, background: hexToRgba(p.textColor, 0.11) }} />
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden' }}>
          {lines.map((line, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <span
                style={{
                  width: 18,
                  height: 18,
                  flexShrink: 0,
                  marginTop: 1,
                  borderRadius: '50%',
                  background: hexToRgba(p.accent, 0.18),
                  color: p.accent,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Check size={12} strokeWidth={2.9} />
              </span>
              <span style={{ fontSize: 13, lineHeight: 1.45, color: p.textColor }}>{line}</span>
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: 16,
            height: 46,
            flexShrink: 0,
            borderRadius: 14,
            background: p.accent,
            color: p.buttonTextColor || '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: 0.2,
            boxShadow: `0 10px 22px -10px ${hexToRgba(p.accent, 0.7)}`,
          }}
        >
          {p.buttonLabel}
          <ArrowUpRight size={16} strokeWidth={2.3} />
        </div>
      </div>
    )
  },
}

/* ============================== 数据指标卡 ============================== */

const statCardMaterial: MaterialDef = {
  type: 'stat-card',
  label: '数据指标卡',
  group: '营销版式',
  icon: TrendingUp,
  keywords: ['数据', '指标', '统计', 'stat', 'kpi', '趋势', '数字'],
  description: '展示单个关键指标：标签、数值、单位与趋势徽标',
  defaultSize: { w: 210, h: 118 },
  createProps: () => ({
    label: '累计创建页面',
    value: '12,860',
    suffix: '页',
    trend: '+18.2%',
    trendUp: true,
    showTrend: true,
    accent: '#2F6B57',
    fill: '#FFFFFF',
    textColor: '#1E2B27',
    mutedColor: '#7C877F',
    positiveColor: '#2F7A62',
    negativeColor: '#B5432F',
    borderColor: '#ECE7DC',
    radius: 20,
    shadow: 'soft',
  }),
  controls: [
    cContent('label', '指标名称'),
    cContent('value', '指标数值'),
    cContent('suffix', '单位'),
    cContent('showTrend', '显示趋势徽标', 'toggle'),
    cContent('trend', '趋势文字', 'text', { when: (p: Record<string, any>) => !!p.showTrend }),
    cContent('trendUp', '趋势向上', 'toggle', { when: (p: Record<string, any>) => !!p.showTrend }),
    cStyle('fill', '卡片底色', 'color'),
    cStyle('accent', '强调色', 'color'),
    cStyle('textColor', '数值颜色', 'color'),
    cStyle('mutedColor', '标签与单位颜色', 'color', { group: '文字' }),
    cStyle('positiveColor', '上升趋势颜色', 'color', { group: '文字' }),
    cStyle('negativeColor', '下降趋势颜色', 'color', { group: '文字' }),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 36, step: 1, suffix: 'px' }),
    cStyle('shadow', '投影', 'select', { options: SHADOW_OPTIONS }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 20),
  render: (p: Record<string, any>) => {
    const up = !!p.trendUp
    const tone = up ? p.positiveColor || '#2F7A62' : p.negativeColor || '#B5432F'
    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          padding: '18px 19px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          background: p.fill,
          border: `1px solid ${p.borderColor}`,
          borderRadius: num(p.radius, 20),
          boxShadow: shadowCss(p.shadow),
          fontFamily: fontStack('sans'),
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -30,
            bottom: -38,
            width: 112,
            height: 112,
            borderRadius: '50%',
            background: `radial-gradient(circle at 40% 40%, ${hexToRgba(p.accent, 0.16)}, ${hexToRgba(p.accent, 0)} 70%)`,
            pointerEvents: 'none',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, position: 'relative' }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: p.accent, flexShrink: 0 }} />
          <span style={{ fontSize: 12, fontWeight: 500, color: p.mutedColor || '#7C877F', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.label}</span>
        </div>
        {p.showTrend && p.trend && (
          <span
            style={{
              position: 'absolute',
              top: 15,
              right: 15,
              height: 23,
              padding: '0 7px',
              borderRadius: 999,
              background: hexToRgba(tone, 0.1),
              color: tone,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 2,
              fontSize: 10.5,
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            {up ? <ArrowUpRight size={12} strokeWidth={2.4} /> : <ArrowDownRight size={12} strokeWidth={2.4} />}
            {p.trend}
          </span>
        )}
        <div style={{ position: 'relative', marginTop: 12, display: 'flex', alignItems: 'baseline', gap: 5 }}>
          <span style={{ fontSize: 30, fontWeight: 800, color: p.textColor, lineHeight: 1, letterSpacing: -0.7, fontVariantNumeric: 'tabular-nums' }}>{p.value}</span>
          <span style={{ fontSize: 12.5, fontWeight: 500, color: p.mutedColor || '#7C877F' }}>{p.suffix}</span>
        </div>
      </div>
    )
  },
}

/* ================================ 评分 ================================ */

const ratingMaterial: MaterialDef = {
  type: 'rating',
  label: '评分',
  group: '营销版式',
  icon: Star,
  keywords: ['评分', '星级', 'rating', 'star', '好评', '评价'],
  description: '星级评分与数字展示，适合课程评价、口碑卡片',
  defaultSize: { w: 148, h: 24 },
  createProps: () => ({
    value: 4.9,
    max: 5,
    starColor: '#E8A94F',
    emptyColor: '#E3DDD0',
    showValue: true,
    textColor: '#5F6B66',
    fontSize: 13,
  }),
  controls: [
    cContent('value', '当前评分', 'number', { min: 0, max: 10, step: 0.1 }),
    cContent('max', '最高星数', 'number', { min: 1, max: 10, step: 1 }),
    cContent('showValue', '显示数字', 'toggle'),
    cStyle('starColor', '点亮星星颜色', 'color'),
    cStyle('emptyColor', '未点亮星星颜色', 'color'),
    cType('textColor', '数字颜色', 'color'),
    cType('fontSize', '数字字号', 'number', { min: 9, max: 32, step: 0.5, suffix: 'px' }),
  ],
  radiusOf: () => 0,
  render: (p: Record<string, any>) => {
    const max = clamp(Math.round(num(p.max, 5)), 1, 10)
    const val = clamp(num(p.value, 0), 0, max)
    const fs = num(p.fontSize, 13)
    const starSize = Math.max(12, Math.round(fs + 6))
    const filled = Math.round(val)
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', gap: 4, fontFamily: fontStack('sans'), whiteSpace: 'nowrap', overflow: 'hidden' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 1.5 }}>
          {Array.from({ length: max }).map((_, i) => (
            <Star
              key={i}
              size={starSize}
              strokeWidth={1.4}
              color={i < filled ? p.starColor : p.emptyColor}
              fill={i < filled ? p.starColor : 'none'}
            />
          ))}
        </span>
        {p.showValue && (
          <span style={{ marginLeft: 4, fontSize: fs, fontWeight: 700, color: p.textColor, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
            {val.toFixed(1)}
          </span>
        )}
      </div>
    )
  },
}

export const marketingMaterials: MaterialDef[] = [navbarMaterial, heroMaterial, featureCardMaterial, pricingCardMaterial, statCardMaterial, ratingMaterial]

/* 供其它模块复用：某些图标必须可见地引用，避免打包器摇树后 DynamicIcon 映射缺项 */
void ICON_MAP
void Star
void Check
