import { Check, ListChecks, Search, TextCursorInput, ToggleRight } from 'lucide-react'
import { cContent, cStyle, cType, clamp, fontStack, num } from '../shared'
import type { MaterialDef } from '../types'

/* ------------------------------ 输入框 ------------------------------ */

const inputMaterial: MaterialDef = {
  type: 'input',
  label: '输入框',
  group: '表单控件',
  icon: TextCursorInput,
  keywords: ['输入框', '表单', 'input', '登录', '密码', '字段'],
  description: '带标签的输入字段，支持普通文本与密码掩码',
  defaultSize: { w: 286, h: 68 },
  createProps: () => ({
    label: '登录名',
    value: 'demo',
    placeholder: '请输入内容',
    type: 'text',
    fill: '#FFFFFF',
    borderColor: '#E3DED2',
    radius: 12,
    fontSize: 15,
    textColor: '#1E2B27',
    labelColor: '#6F7C75',
  }),
  controls: [
    cContent('label', '字段标签'),
    cContent('value', '当前内容'),
    cContent('placeholder', '占位提示'),
    cContent('type', '内容类型', 'segmented', {
      options: [
        { label: '文本', value: 'text' },
        { label: '密码', value: 'password' },
      ],
    }),
    cStyle('fill', '输入框底色', 'color'),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 999, step: 1, suffix: 'px' }),
    cStyle('labelColor', '标签颜色', 'color'),
    cStyle('textColor', '输入文字颜色', 'color'),
    cType('fontSize', '字号', 'number', { min: 10, max: 32, step: 0.5, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 12),
  render: (p: Record<string, any>) => {
    const val = String(p.value ?? '')
    const display = p.type === 'password' ? '●'.repeat(Math.min(16, val.length)) : val
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: 6, fontFamily: fontStack('sans') }}>
        {p.label && (
          <span style={{ fontSize: 12.5, fontWeight: 500, color: p.labelColor, lineHeight: 1.3, whiteSpace: 'nowrap' }}>{p.label}</span>
        )}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            boxSizing: 'border-box',
            padding: '0 14px',
            background: p.fill,
            border: `1px solid ${p.borderColor}`,
            borderRadius: num(p.radius, 12),
            boxShadow: 'inset 0 1px 2px rgba(16,42,36,.03)',
            fontSize: num(p.fontSize, 15),
            color: val ? p.textColor : '#A0ABA4',
            fontWeight: p.type === 'password' ? 500 : 400,
            letterSpacing: p.type === 'password' ? '0.5px' : undefined,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            lineHeight: 1,
          }}
        >
          {display || p.placeholder}
        </div>
      </div>
    )
  },
}

/* ------------------------------ 搜索框 ------------------------------ */

const searchBoxMaterial: MaterialDef = {
  type: 'search-box',
  label: '搜索框',
  group: '表单控件',
  icon: Search,
  keywords: ['搜索', 'search', '查找', '筛选', '输入框'],
  description: '带放大镜的胶囊搜索框',
  defaultSize: { w: 232, h: 38 },
  createProps: () => ({
    placeholder: '搜索组件或模板…',
    value: '',
    fill: '#FFFFFF',
    borderColor: '#E7E1D5',
    iconColor: '#8A938C',
    textColor: '#1E2B27',
    radius: 999,
    fontSize: 12.5,
  }),
  controls: [
    cContent('placeholder', '占位提示'),
    cContent('value', '已输入内容'),
    cStyle('fill', '底色', 'color'),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('iconColor', '图标颜色', 'color'),
    cStyle('textColor', '文字颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 40, step: 1, suffix: 'px' }),
    cType('fontSize', '字号', 'number', { min: 9, max: 24, step: 0.5, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 999),
  render: (p: Record<string, any>) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        boxSizing: 'border-box',
        padding: '0 13px',
        background: p.fill,
        border: `1px solid ${p.borderColor}`,
        borderRadius: num(p.radius, 999),
        fontFamily: fontStack('sans'),
        overflow: 'hidden',
      }}
    >
      <Search size={15} strokeWidth={2} color={p.iconColor} style={{ flexShrink: 0 }} />
      <span
        style={{
          flex: 1,
          minWidth: 0,
          fontSize: num(p.fontSize, 12.5),
          color: p.value ? p.textColor : '#98A29C',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          lineHeight: 1,
        }}
      >
        {p.value || p.placeholder}
      </span>
    </div>
  ),
}

/* ------------------------------- 开关 ------------------------------- */

const switchMaterial: MaterialDef = {
  type: 'switch',
  label: '开关',
  group: '表单控件',
  icon: ToggleRight,
  keywords: ['开关', 'switch', 'toggle', '设置', '启用'],
  description: '独立开关控件，可设开启状态与轨道颜色',
  defaultSize: { w: 46, h: 27 },
  createProps: () => ({
    checked: true,
    activeColor: '#2F6B57',
    trackColor: '#D8D2C4',
  }),
  controls: [
    cContent('checked', '开启状态', 'toggle'),
    cStyle('activeColor', '开启轨道颜色', 'color'),
    cStyle('trackColor', '关闭轨道颜色', 'color'),
  ],
  radiusOf: () => '999px',
  render: (p: Record<string, any>) => {
    const h = 23
    const w = 41
    const knob = 19
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span
          style={{
            position: 'relative',
            display: 'block',
            width: w,
            height: h,
            borderRadius: 999,
            background: p.checked ? p.activeColor : p.trackColor,
            boxShadow: 'inset 0 1px 2px rgba(16,42,36,.10)',
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: (h - knob) / 2,
              left: p.checked ? w - knob - 2 : 2,
              width: knob,
              height: knob,
              borderRadius: '50%',
              background: '#FFFFFF',
              boxShadow: '0 1px 3px rgba(16,42,36,.25)',
            }}
          />
        </span>
      </div>
    )
  },
}

/* ------------------------------ 复选框 ------------------------------ */

const checkboxMaterial: MaterialDef = {
  type: 'checkbox',
  label: '复选框',
  group: '表单控件',
  icon: ListChecks,
  keywords: ['复选', 'checkbox', '勾选', '同意', '选项'],
  description: '可勾选的复选控件，带说明文字',
  defaultSize: { w: 146, h: 24 },
  createProps: () => ({
    label: '记住我',
    checked: true,
    activeColor: '#2F6B57',
    textColor: '#1E2B27',
    fontSize: 13,
    radius: 6,
    boxSize: 18,
  }),
  controls: [
    cContent('label', '说明文字'),
    cContent('checked', '已勾选', 'toggle'),
    cStyle('activeColor', '选中颜色', 'color'),
    cStyle('radius', '勾选框圆角', 'slider', { min: 0, max: 10, step: 1, suffix: 'px' }),
    cStyle('boxSize', '勾选框边长', 'slider', { min: 12, max: 28, step: 1, suffix: 'px' }),
    cType('textColor', '文字颜色', 'color'),
    cType('fontSize', '字号', 'number', { min: 9, max: 24, step: 0.5, suffix: 'px' }),
  ],
  radiusOf: () => 0,
  render: (p: Record<string, any>) => {
    const size = clamp(num(p.boxSize, 18), 10, 40)
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', gap: 8, fontFamily: fontStack('sans') }}>
        <span
          style={{
            width: size,
            height: size,
            flexShrink: 0,
            boxSizing: 'border-box',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: num(p.radius, 6),
            background: p.checked ? p.activeColor : 'transparent',
            border: `1.5px solid ${p.checked ? p.activeColor : '#C9C2B2'}`,
            color: '#FFFFFF',
          }}
        >
          {p.checked && <Check size={size - 4} strokeWidth={3} />}
        </span>
        <span
          style={{
            fontSize: num(p.fontSize, 13),
            color: p.textColor,
            lineHeight: 1.3,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {p.label}
        </span>
      </div>
    )
  },
}

export const formMaterials: MaterialDef[] = [inputMaterial, searchBoxMaterial, switchMaterial, checkboxMaterial]
