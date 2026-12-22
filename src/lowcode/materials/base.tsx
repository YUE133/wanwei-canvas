import {
  Circle,
  CircleUserRound,
  Image as ImageIcon,
  Layers,
  Minus,
  MousePointerClick,
  Shapes,
  Square,
  Tag,
  Type,
} from 'lucide-react'
import type { CSSProperties } from 'react'
import { DynamicIcon } from '../icons'
import { FONT_OPTIONS, cContent, cStyle, cType, fontStack, num, shadowCss } from '../shared'
import type { ControlDef, MaterialDef } from '../types'

export const FONT_WEIGHT_OPTIONS = [
  { label: '常规 400', value: 400 },
  { label: '中等 500', value: 500 },
  { label: '半粗 600', value: 600 },
  { label: '粗体 700', value: 700 },
  { label: '特粗 800', value: 800 },
]

export const SHADOW_OPTIONS_FOR_SHAPE = [
  { label: '无阴影', value: 'none' },
  { label: '轻柔', value: 'soft' },
  { label: '卡片', value: 'card' },
  { label: '悬浮', value: 'lift' },
]

const FONT_WEIGHT_SHORT = FONT_WEIGHT_OPTIONS

/* ------------------------------- 文本 ------------------------------- */

const textControls: ControlDef[] = [
  cContent('text', '文字内容', 'textarea', { placeholder: '输入要展示的文字…' }),
  cType('fontFamily', '字体', 'select', { options: FONT_OPTIONS }),
  cType('fontSize', '字号', 'number', { min: 6, max: 200, step: 1, suffix: 'px' }),
  cType('fontWeight', '字重', 'select', { options: FONT_WEIGHT_SHORT }),
  cType('lineHeight', '行高', 'number', { min: 0.8, max: 3, step: 0.05 }),
  cType('letterSpacing', '字间距', 'number', { min: -5, max: 20, step: 0.1, suffix: 'px' }),
  cType('color', '文字颜色', 'color'),
  cType('align', '水平对齐', 'segmented', {
    options: [
      { label: '左', value: 'left' },
      { label: '中', value: 'center' },
      { label: '右', value: 'right' },
    ],
  }),
  cType('vAlign', '垂直对齐', 'segmented', {
    options: [
      { label: '顶', value: 'top' },
      { label: '中', value: 'middle' },
      { label: '底', value: 'bottom' },
    ],
  }),
  cType('italic', '斜体', 'toggle'),
  cType('underline', '下划线', 'toggle'),
  cStyle('fill', '背景填充', 'color', { hint: '支持 transparent 或任意 CSS 渐变' }),
  cStyle('radius', '圆角', 'slider', { min: 0, max: 80, step: 1, suffix: 'px' }),
  cStyle('padding', '内边距', 'number', { min: 0, max: 80, step: 1, suffix: 'px' }),
]

const textMaterial: MaterialDef = {
  type: 'text',
  label: '文本',
  group: '基础元素',
  icon: Type,
  keywords: ['文字', '标题', '段落', 'text', 'label'],
  description: '任意文字、标题或带底色的标识',
  defaultSize: { w: 200, h: 28 },
  createProps: () => ({
    text: '输入一段文字',
    fontFamily: 'sans',
    fontSize: 16,
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: 0,
    color: '#1E2B27',
    align: 'left',
    vAlign: 'top',
    italic: false,
    underline: false,
    fill: 'transparent',
    radius: 0,
    padding: 0,
  }),
  controls: textControls,
  radiusOf: (p: Record<string, any>) => num(p.radius, 0),
  render: (p: Record<string, any>) => {
    const justify = p.align === 'center' ? 'center' : p.align === 'right' ? 'flex-end' : 'flex-start'
    const align = p.vAlign === 'middle' ? 'center' : p.vAlign === 'bottom' ? 'flex-end' : 'flex-start'
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: align,
          justifyContent: justify,
          boxSizing: 'border-box',
          background: p.fill || 'transparent',
          borderRadius: num(p.radius),
          padding: num(p.padding),
          color: p.color,
          fontFamily: fontStack(p.fontFamily),
          fontSize: num(p.fontSize, 16),
          fontWeight: num(p.fontWeight, 400),
          lineHeight: num(p.lineHeight, 1.5),
          letterSpacing: num(p.letterSpacing) + 'px',
          fontStyle: p.italic ? 'italic' : 'normal',
          textDecoration: p.underline ? 'underline' : 'none',
          textAlign: p.align as CSSProperties['textAlign'],
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          overflow: 'hidden',
        }}
      >
        <span style={{ maxWidth: '100%' }}>{p.text}</span>
      </div>
    )
  },
}

/* ------------------------------- 按钮 ------------------------------- */

const buttonMaterial: MaterialDef = {
  type: 'button',
  label: '按钮',
  group: '基础元素',
  icon: MousePointerClick,
  keywords: ['按钮', 'button', '操作', '提交', '行动'],
  description: '可设置图标、渐变、虚线与阴影的主操作按钮',
  defaultSize: { w: 128, h: 44 },
  createProps: () => ({
    label: '开始使用',
    icon: 'arrowRight',
    iconPosition: 'right',
    fill: '#2F6B57',
    color: '#FFFFFF',
    radius: 14,
    borderColor: '#00000000',
    borderWidth: 0,
    dashed: false,
    shadow: 'soft',
    fontSize: 14,
    fontWeight: 600,
    letterSpacing: 0.2,
  }),
  controls: [
    cContent('label', '按钮文字'),
    cContent('icon', '图标', 'icon', { allowNone: true }),
    cContent('iconPosition', '图标位置', 'segmented', {
      options: [
        { label: '左侧', value: 'left' },
        { label: '右侧', value: 'right' },
      ],
      when: (p: Record<string, any>) => p.icon && p.icon !== 'none',
    }),
    cStyle('fill', '背景填充', 'color', { hint: '支持渐变，例如 linear-gradient(135deg,#3E8A73,#245746)' }),
    cStyle('color', '文字与图标', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 40, step: 1, suffix: 'px' }),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('borderWidth', '描边宽度', 'number', { min: 0, max: 8, step: 0.5, suffix: 'px' }),
    cStyle('dashed', '虚线描边', 'toggle'),
    cStyle('shadow', '投影', 'select', { options: SHADOW_OPTIONS_FOR_SHAPE.filter((o) => o.value !== 'card') }),
    cType('fontSize', '字号', 'number', { min: 10, max: 48, step: 1, suffix: 'px' }),
    cType('fontWeight', '字重', 'select', { options: FONT_WEIGHT_SHORT }),
    cType('letterSpacing', '字间距', 'number', { min: -2, max: 12, step: 0.1, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 14),
  render: (p: Record<string, any>) => {
    const hasIcon = p.icon && p.icon !== 'none'
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          boxSizing: 'border-box',
          padding: '0 14px',
          background: p.fill,
          color: p.color,
          borderRadius: num(p.radius, 14),
          border: `${num(p.borderWidth)}px ${p.dashed ? 'dashed' : 'solid'} ${p.borderColor || 'transparent'}`,
          boxShadow: shadowCss(p.shadow),
          fontFamily: fontStack('sans'),
          fontSize: num(p.fontSize, 14),
          fontWeight: num(p.fontWeight, 600),
          letterSpacing: num(p.letterSpacing) + 'px',
          lineHeight: 1,
          overflow: 'hidden',
          whiteSpace: 'nowrap',
        }}
      >
        {hasIcon && p.iconPosition !== 'right' && <DynamicIcon name={p.icon} size={num(p.fontSize, 14) + 3} strokeWidth={2} />}
        <span style={{ whiteSpace: 'nowrap' }}>{p.label}</span>
        {hasIcon && p.iconPosition === 'right' && <DynamicIcon name={p.icon} size={num(p.fontSize, 14) + 3} strokeWidth={2} />}
      </div>
    )
  },
}

/* ------------------------------- 矩形 ------------------------------- */

const rectangleMaterial: MaterialDef = {
  type: 'rectangle',
  label: '矩形',
  group: '基础元素',
  icon: Square,
  keywords: ['矩形', '卡片', '背景', '容器', '方块', 'shape', 'rect'],
  description: '任意尺寸的色块、圆角卡片或渐变容器',
  defaultSize: { w: 180, h: 110 },
  createProps: () => ({
    fill: 'linear-gradient(145deg,#E6F0EA,#D7E6DF)',
    radius: 18,
    borderColor: '#00000000',
    borderWidth: 0,
    dashed: false,
    shadow: 'none',
  }),
  controls: [
    cStyle('fill', '背景填充', 'color', { hint: '支持渐变，例如 linear-gradient(145deg,#E6F0EA,#D7E6DF)' }),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 120, step: 1, suffix: 'px' }),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('borderWidth', '描边宽度', 'number', { min: 0, max: 12, step: 0.5, suffix: 'px' }),
    cStyle('dashed', '虚线描边', 'toggle'),
    cStyle('shadow', '投影', 'select', { options: SHADOW_OPTIONS_FOR_SHAPE }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 0),
  render: (p: Record<string, any>) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        background: p.fill,
        borderRadius: num(p.radius),
        border: `${num(p.borderWidth)}px ${p.dashed ? 'dashed' : 'solid'} ${p.borderColor || 'transparent'}`,
        boxShadow: shadowCss(p.shadow),
      }}
    />
  ),
}

/* ------------------------------- 圆形 ------------------------------- */

const ellipseMaterial: MaterialDef = {
  type: 'ellipse',
  label: '圆形',
  group: '基础元素',
  icon: Circle,
  keywords: ['圆', '圆形', '椭圆', 'circle', 'ellipse', '光斑'],
  description: '圆形、椭圆或柔光光斑',
  defaultSize: { w: 96, h: 96 },
  createProps: () => ({
    fill: 'linear-gradient(145deg,#F6D9B8,#F0A35E)',
    borderColor: '#00000000',
    borderWidth: 0,
    shadow: 'none',
  }),
  controls: [
    cStyle('fill', '背景填充', 'color'),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('borderWidth', '描边宽度', 'number', { min: 0, max: 12, step: 0.5, suffix: 'px' }),
    cStyle('shadow', '投影', 'select', { options: SHADOW_OPTIONS_FOR_SHAPE }),
  ],
  radiusOf: () => '50%',
  render: (p: Record<string, any>) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        background: p.fill,
        borderRadius: '50%',
        border: `${num(p.borderWidth)}px solid ${p.borderColor || 'transparent'}`,
        boxShadow: shadowCss(p.shadow),
      }}
    />
  ),
}

/* ------------------------------- 分割线 ------------------------------- */

const dividerMaterial: MaterialDef = {
  type: 'divider',
  label: '分割线',
  group: '基础元素',
  icon: Minus,
  keywords: ['分割线', '线条', 'divider', 'line'],
  description: '水平分隔线，可调整颜色、粗细与线型',
  defaultSize: { w: 260, h: 2 },
  createProps: () => ({
    color: '#E3DED2',
    thickness: 1,
    lineStyle: 'solid',
  }),
  controls: [
    cStyle('color', '线条颜色', 'color'),
    cStyle('thickness', '粗细', 'slider', { min: 1, max: 8, step: 0.5, suffix: 'px' }),
    cStyle('lineStyle', '线型', 'segmented', {
      options: [
        { label: '实线', value: 'solid' },
        { label: '虚线', value: 'dashed' },
        { label: '点线', value: 'dotted' },
      ],
    }),
  ],
  radiusOf: () => 0,
  render: (p: Record<string, any>) => (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center' }}>
      <div
        style={{
          width: '100%',
          height: 0,
          borderTop: `${num(p.thickness, 1)}px ${p.lineStyle || 'solid'} ${p.color}`,
        }}
      />
    </div>
  ),
}

/* ------------------------------- 图标 ------------------------------- */

const iconMaterial: MaterialDef = {
  type: 'icon',
  label: '图标',
  group: '基础元素',
  icon: Shapes,
  keywords: ['图标', 'icon', '符号', '线性'],
  description: '线性矢量图标，支持调整颜色与线宽',
  defaultSize: { w: 32, h: 32 },
  createProps: () => ({
    name: 'sparkles',
    color: '#2F6B57',
    strokeWidth: 1.75,
  }),
  controls: [
    cContent('name', '选择图标', 'icon'),
    cStyle('color', '颜色', 'color'),
    cStyle('strokeWidth', '线条粗细', 'slider', { min: 1, max: 3, step: 0.05 }),
  ],
  radiusOf: () => 0,
  render: (p: Record<string, any>) => (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.color }}>
      <DynamicIcon name={p.name} strokeWidth={num(p.strokeWidth, 1.75)} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  ),
}

/* ------------------------------- 图片 ------------------------------- */

const imageMaterial: MaterialDef = {
  type: 'image',
  label: '图片',
  group: '基础元素',
  icon: ImageIcon,
  keywords: ['图片', 'image', '照片', '封面', '上传'],
  description: '支持本地上传或网络地址，自动裁切填充',
  defaultSize: { w: 240, h: 150 },
  createProps: () => ({
    src: '',
    fit: 'cover',
    radius: 16,
    shadow: 'none',
  }),
  controls: [
    cContent('src', '图片', 'image'),
    cContent('fit', '填充方式', 'select', {
      options: [
        { label: '裁切填满 cover', value: 'cover' },
        { label: '完整显示 contain', value: 'contain' },
        { label: '拉伸填满 fill', value: 'fill' },
      ],
    }),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 120, step: 1, suffix: 'px' }),
    cStyle('shadow', '投影', 'select', { options: SHADOW_OPTIONS_FOR_SHAPE }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 0),
  render: (p: Record<string, any>) => {
    if (p.src) {
      return (
        <img
          src={p.src}
          alt=""
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            objectFit: (p.fit || 'cover') as CSSProperties['objectFit'],
            borderRadius: num(p.radius),
            boxShadow: shadowCss(p.shadow),
            background: '#F1EEE4',
          }}
        />
      )
    }
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          borderRadius: num(p.radius),
          boxShadow: shadowCss(p.shadow),
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          color: '#5C7A70',
          background: 'linear-gradient(135deg,#DDEFE7 0%,#EEF3E4 46%,#F7E5CE 100%)',
          fontFamily: fontStack('sans'),
          fontSize: 12,
        }}
      >
        <div style={{ position: 'absolute', width: '58%', height: '58%', borderRadius: '50%', right: '-14%', top: '-20%', background: 'rgba(255,255,255,.38)' }} />
        <div style={{ position: 'absolute', width: '42%', height: '42%', borderRadius: '50%', left: '-10%', bottom: '-18%', background: 'rgba(47,107,87,.10)' }} />
        <ImageIcon size={26} strokeWidth={1.5} style={{ position: 'relative' }} />
        <span style={{ position: 'relative' }}>图片占位 · 在右侧上传</span>
      </div>
    )
  },
}

/* ------------------------------- 标签 ------------------------------- */

const tagMaterial: MaterialDef = {
  type: 'tag',
  label: '标签',
  group: '基础元素',
  icon: Tag,
  keywords: ['标签', 'tag', '徽章', 'chip', '状态'],
  description: '小号信息标签、分类徽章或状态提示',
  defaultSize: { w: 66, h: 24 },
  createProps: () => ({
    text: '标签',
    fill: '#E7F1EC',
    color: '#2F6B57',
    radius: 7,
    fontSize: 11,
    fontWeight: 600,
    paddingX: 8,
    borderColor: '#00000000',
    borderWidth: 0,
  }),
  controls: [
    cContent('text', '标签文字'),
    cStyle('fill', '背景填充', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 30, step: 1, suffix: 'px' }),
    cStyle('paddingX', '左右留白', 'number', { min: 0, max: 30, step: 1, suffix: 'px' }),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('borderWidth', '描边宽度', 'number', { min: 0, max: 4, step: 0.5, suffix: 'px' }),
    cType('color', '文字颜色', 'color'),
    cType('fontSize', '字号', 'number', { min: 8, max: 36, step: 1, suffix: 'px' }),
    cType('fontWeight', '字重', 'select', { options: FONT_WEIGHT_SHORT }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 0),
  render: (p: Record<string, any>) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        padding: `0 ${num(p.paddingX, 8)}px`,
        background: p.fill,
        color: p.color,
        borderRadius: num(p.radius, 7),
        border: `${num(p.borderWidth)}px solid ${p.borderColor || 'transparent'}`,
        fontSize: num(p.fontSize, 11),
        fontWeight: num(p.fontWeight, 600),
        fontFamily: fontStack('sans'),
        lineHeight: 1,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
      }}
    >
      {p.text}
    </div>
  ),
}

/* ------------------------------- 头像 ------------------------------- */

const avatarMaterial: MaterialDef = {
  type: 'avatar',
  label: '头像',
  group: '基础元素',
  icon: CircleUserRound,
  keywords: ['头像', 'avatar', '用户', '个人', '姓名'],
  description: '文字头像、圆形或圆角方形，也可上传图片',
  defaultSize: { w: 44, h: 44 },
  createProps: () => ({
    initials: '岳',
    image: '',
    fill: '#2F6B57',
    color: '#FFFFFF',
    fontSize: 16,
    radius: 999,
    borderColor: '#00000000',
    borderWidth: 0,
  }),
  controls: [
    cContent('initials', '文字 / 一个字'),
    cContent('image', '头像图片', 'image'),
    cStyle('fill', '头像底色', 'color'),
    cStyle('radius', '圆角（999 为正圆）', 'number', { min: 0, max: 999, step: 1, suffix: 'px' }),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('borderWidth', '描边宽度', 'number', { min: 0, max: 10, step: 0.5, suffix: 'px' }),
    cType('color', '文字颜色', 'color'),
    cType('fontSize', '字号', 'number', { min: 8, max: 96, step: 1, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => (num(p.radius, 999) >= 500 ? '50%' : num(p.radius, 0)),
  render: (p: Record<string, any>) => {
    const border = `${num(p.borderWidth)}px solid ${p.borderColor || 'transparent'}`
    if (p.image) {
      return (
        <img
          src={p.image}
          alt=""
          draggable={false}
          style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover', borderRadius: num(p.radius, 999), border, boxSizing: 'border-box' }}
        />
      )
    }
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
          background: p.fill,
          color: p.color,
          borderRadius: num(p.radius, 999),
          border,
          fontFamily: fontStack('sans'),
          fontSize: num(p.fontSize, 16),
          fontWeight: 700,
          lineHeight: 1,
          overflow: 'hidden',
          userSelect: 'none',
        }}
      >
        {p.initials}
      </div>
    )
  },
}

const groupMaterial: MaterialDef = {
  type: 'group',
  label: '编组容器',
  group: '基础元素',
  icon: Layers,
  keywords: ['group', '编组', '容器', '自动布局', 'auto layout'],
  description: '透明的逻辑容器：承载编组、自动布局与约束子项',
  defaultSize: { w: 240, h: 120 },
  createProps: () => ({}),
  controls: [],
  radiusOf: () => 0,
  render: () => <div style={{ width: '100%', height: '100%' }} />,
}

export const baseMaterials: MaterialDef[] = [
  groupMaterial,
  textMaterial,
  buttonMaterial,
  rectangleMaterial,
  ellipseMaterial,
  dividerMaterial,
  iconMaterial,
  imageMaterial,
  tagMaterial,
  avatarMaterial,
]
