import {
  Activity,
  BookOpen,
  CalendarDays,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns2,
  Gauge,
  MapPin,
  PanelBottom,
  PanelsTopLeft,
  Signal,
  SlidersHorizontal,
  Smartphone,
  Wifi,
} from 'lucide-react'
import { DynamicIcon } from '../icons'
import {
  COURSE_COLOR_OPTIONS,
  SHADOW_OPTIONS,
  cContent,
  cStyle,
  cType,
  clamp,
  courseGradient,
  fontStack,
  hexToRgba,
  num,
  shadowCss,
  splitList,
} from '../shared'
import type { MaterialDef } from '../types'

/* ============================ 胶囊标签栏 ============================ */

const tabbarMaterial: MaterialDef = {
  type: 'tabbar',
  label: '胶囊标签栏',
  group: '万维 UI',
  icon: PanelBottom,
  keywords: ['tabbar', '底栏', '标签栏', '导航', '胶囊', 'tab'],
  description: '实心白胶囊 + 水珠形指示块，可自由增删标签',
  defaultSize: { w: 362, h: 64 },
  createProps: () => ({
    labels: '课程,值日,善举,消息,我的',
    icons: 'calendarDays,sparkles,heart,mail,user',
    activeIndex: 0,
    fill: 'rgba(255,255,255,.96)',
    activeColor: '#2F6B57',
    inactiveColor: '#8A938C',
    radius: 999,
    shadow: 'card',
    fontSize: 10.5,
    showLabels: true,
    borderColor: 'rgba(30,43,39,.06)',
  }),
  controls: [
    cContent('labels', '标签文字', 'text', { hint: '用逗号分隔，例如：课程,值日,善举,消息,我的' }),
    cContent('icons', '图标（逗号分隔）', 'text', { hint: '图标 key 用逗号分隔；填写 none 可隐藏单个图标' }),
    cContent('activeIndex', '选中第几项', 'number', { min: 0, max: 9, step: 1 }),
    cContent('showLabels', '显示文字', 'toggle'),
    cStyle('fill', '胶囊底色', 'color'),
    cStyle('activeColor', '选中文字 / 指示块', 'color'),
    cStyle('inactiveColor', '未选中颜色', 'color'),
    cStyle('radius', '胶囊圆角', 'slider', { min: 0, max: 999, step: 1, suffix: 'px' }),
    cStyle('shadow', '投影', 'select', { options: SHADOW_OPTIONS }),
    cType('fontSize', '标签字号', 'number', { min: 8, max: 18, step: 0.5, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 999),
  render: (p: Record<string, any>) => {
    const labels = splitList(p.labels)
    const icons = splitList(p.icons || '')
    const n = Math.max(labels.length, 1)
    const idx = clamp(Math.round(num(p.activeIndex, 0)), 0, n - 1)
    const fs = num(p.fontSize, 10.5)
    const iconSize = p.showLabels ? fs + 8.5 : Math.min(fs + 10, 24)
    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'stretch',
          boxSizing: 'border-box',
          padding: '0 6px',
          background: p.fill,
          border: `1px solid ${p.borderColor || 'rgba(30,43,39,.06)'}`,
          borderRadius: num(p.radius, 999),
          boxShadow: shadowCss(p.shadow),
          fontFamily: fontStack('sans'),
          overflow: 'hidden',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '50%',
            left: `calc(6px + (100% - 12px) * ${(idx + 0.5) / n})`,
            width: `calc((100% - 12px) / ${n} - 6px)`,
            height: 'calc(100% - 14px)',
            transform: 'translate(-50%,-50%)',
            borderRadius: 999,
            background: hexToRgba(p.activeColor, 0.115),
            pointerEvents: 'none',
          }}
        />
        {labels.map((label, i) => {
          const on = i === idx
          const iconName = icons[i] || 'sparkles'
          return (
            <div
              key={i}
              style={{
                position: 'relative',
                zIndex: 1,
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: p.showLabels ? 3 : 0,
                color: on ? p.activeColor : p.inactiveColor,
              }}
            >
              {iconName !== 'none' && (
                <DynamicIcon name={iconName} size={iconSize} strokeWidth={on ? 2.15 : 1.75} style={{ flexShrink: 0 }} />
              )}
              {p.showLabels && (
                <span style={{ fontSize: fs, lineHeight: 1.05, fontWeight: on ? 600 : 500, whiteSpace: 'nowrap' }}>{label}</span>
              )}
            </div>
          )
        })}
      </div>
    )
  },
}

/* ============================= 课程卡片 ============================= */

const courseCardMaterial: MaterialDef = {
  type: 'course-card',
  label: '课程卡片',
  group: '万维 UI',
  icon: BookOpen,
  keywords: ['课程', '课表', '卡片', 'course', '列表', '学习'],
  description: '取自课程列表：渐变侧标、分类标签、时间地点与打卡状态',
  defaultSize: { w: 350, h: 78 },
  createProps: () => ({
    title: '高等数学（上）',
    category: '专业课',
    time: '08:00–09:40',
    location: '综合楼 A305',
    color: 'blue',
    done: true,
    fill: 'rgba(255,255,255,.94)',
    borderColor: 'rgba(30,43,39,.055)',
    radius: 16,
    shadow: 'soft',
    titleColor: '#1E2B27',
    metaColor: '#7C877F',
    checkBg: '#2F6B57',
    checkColor: '#FFFFFF',
    chevronColor: '#BFC5BE',
  }),
  controls: [
    cContent('title', '课程名称'),
    cContent('category', '分类标签'),
    cContent('time', '上课时间'),
    cContent('location', '上课地点'),
    cContent('color', '课程色系', 'select', { options: COURSE_COLOR_OPTIONS }),
    cContent('done', '已完成打卡', 'toggle'),
    cStyle('fill', '卡片底色', 'color'),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 32, step: 1, suffix: 'px' }),
    cStyle('shadow', '投影', 'select', { options: SHADOW_OPTIONS }),
    cStyle('titleColor', '标题颜色', 'color', { group: '文字' }),
    cStyle('metaColor', '辅助文字颜色', 'color', { group: '文字' }),
    cStyle('checkBg', '打卡圆底颜色', 'color', { group: '文字' }),
    cStyle('checkColor', '打卡勾颜色', 'color', { group: '文字' }),
    cStyle('chevronColor', '箭头颜色', 'color', { group: '文字' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 16),
  render: (p: Record<string, any>) => {
    const grad = courseGradient(p.color, 155)
    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          boxSizing: 'border-box',
          padding: '0 14px 0 17px',
          background: p.fill,
          border: `1px solid ${p.borderColor || 'transparent'}`,
          borderRadius: num(p.radius, 16),
          boxShadow: shadowCss(p.shadow),
          fontFamily: fontStack('sans'),
          overflow: 'hidden',
        }}
      >
        <span
          style={{
            position: 'absolute',
            left: 0,
            top: 12,
            bottom: 12,
            width: 3.5,
            borderRadius: '0 9px 9px 0',
            background: grad,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minHeight: 18 }}>
            {p.category && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: 18,
                  padding: '0 7px',
                  borderRadius: 6,
                  background: grad,
                  color: '#FFFFFF',
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: 0.2,
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                {p.category}
              </span>
            )}
          </div>
          <div
            style={{
              marginTop: 4,
              fontSize: 14,
              fontWeight: 600,
              color: p.titleColor || '#1E2B27',
              lineHeight: 1.35,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {p.title}
          </div>
          <div
            style={{
              marginTop: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 10.5,
              color: p.metaColor || '#7C877F',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <Clock size={12} strokeWidth={1.8} style={{ flexShrink: 0 }} />
              {p.time}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <MapPin size={12} strokeWidth={1.8} style={{ flexShrink: 0 }} />
              {p.location}
            </span>
          </div>
        </div>
        {p.done ? (
          <span
            style={{
              width: 27,
              height: 27,
              flexShrink: 0,
              borderRadius: '50%',
              background: p.checkBg || '#2F6B57',
              color: p.checkColor || '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 3px 8px rgba(47,107,87,.28)',
            }}
          >
            <Check size={15} strokeWidth={2.6} />
          </span>
        ) : (
          <ChevronRight size={17} strokeWidth={1.8} color={p.chevronColor || '#BFC5BE'} style={{ flexShrink: 0 }} />
        )}
      </div>
    )
  },
}

/* ============================= 课程色块 ============================= */

const courseBlockMaterial: MaterialDef = {
  type: 'course-block',
  label: '课程色块',
  group: '万维 UI',
  icon: Columns2,
  keywords: ['课程色块', '课表', '周视图', 'course', '色块'],
  description: '周课表里的渐变课程块：四色可选、白字高对比、可带完成勾',
  defaultSize: { w: 128, h: 52 },
  createProps: () => ({
    title: '高等数学（上）',
    room: '综合楼 A305',
    color: 'green',
    done: false,
    radius: 10,
    fontSize: 12.5,
  }),
  controls: [
    cContent('title', '课程名称'),
    cContent('room', '教室 / 地点'),
    cContent('color', '课程色系', 'select', { options: COURSE_COLOR_OPTIONS }),
    cContent('done', '显示完成勾', 'toggle'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 24, step: 1, suffix: 'px' }),
    cStyle('fontSize', '标题字号', 'number', { min: 8, max: 22, step: 0.5, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 10),
  render: (p: Record<string, any>) => (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        boxSizing: 'border-box',
        padding: '0 10px',
        background: courseGradient(p.color, 155),
        color: '#FFFFFF',
        borderRadius: num(p.radius, 10),
        fontFamily: fontStack('sans'),
        overflow: 'hidden',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: num(p.fontSize, 12.5),
            fontWeight: 700,
            lineHeight: 1.3,
            letterSpacing: 0.1,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            textShadow: '0 1px 1px rgba(0,0,0,.10)',
          }}
        >
          {p.title}
        </div>
        <div
          style={{
            marginTop: 2,
            fontSize: num(p.fontSize, 12.5) - 2,
            fontWeight: 500,
            opacity: 0.86,
            lineHeight: 1.3,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {p.room}
        </div>
      </div>
      {p.done && (
        <span
          style={{
            width: 18,
            height: 18,
            flexShrink: 0,
            marginLeft: 4,
            borderRadius: '50%',
            background: 'rgba(255,255,255,.22)',
            border: '1.2px solid rgba(255,255,255,.5)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Check size={11} strokeWidth={3} />
        </span>
      )}
    </div>
  ),
}

/* ============================= 进度环 ============================= */

const progressRingMaterial: MaterialDef = {
  type: 'progress-ring',
  label: '进度环',
  group: '万维 UI',
  icon: Gauge,
  keywords: ['进度环', '圆环', '进度', 'progress', 'ring', '打卡'],
  description: '圆头进度环，自动计算百分比与弧长',
  defaultSize: { w: 96, h: 96 },
  createProps: () => ({
    value: 60,
    label: '本周进度',
    ringColor: '#2F6B57',
    trackColor: '#EAE5D9',
    thickness: 8.5,
    fontSize: 22,
    labelSize: 10.5,
    centerColor: '#1E2B27',
    labelColor: '#7C877F',
  }),
  controls: [
    cContent('value', '进度', 'slider', { min: 0, max: 100, step: 1, suffix: '%' }),
    cContent('label', '下方说明'),
    cStyle('ringColor', '进度颜色', 'color'),
    cStyle('trackColor', '轨道颜色', 'color'),
    cStyle('thickness', '环线粗细', 'slider', { min: 3, max: 16, step: 0.5 }),
    cType('fontSize', '百分比字号', 'number', { min: 8, max: 72, step: 1, suffix: 'px' }),
    cType('labelSize', '说明字号', 'number', { min: 6, max: 24, step: 0.5, suffix: 'px' }),
    cStyle('centerColor', '百分比颜色', 'color', { group: '文字' }),
    cStyle('labelColor', '说明文字颜色', 'color', { group: '文字' }),
  ],
  radiusOf: () => '50%',
  render: (p: Record<string, any>) => {
    const v = clamp(num(p.value, 0), 0, 100)
    const sw = clamp(num(p.thickness, 8.5), 1, 30)
    const r = (100 - sw) / 2
    const c = 2 * Math.PI * r
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%', fontFamily: fontStack('sans') }}>
        <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', display: 'block', transform: 'rotate(-90deg)' }}>
          <circle cx="50" cy="50" r={r} fill="none" stroke={p.trackColor} strokeWidth={sw} />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={p.ringColor}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - v / 100)}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: num(p.fontSize, 22), fontWeight: 700, color: p.centerColor || '#1E2B27', lineHeight: 1, letterSpacing: -0.3 }}>
            {Math.round(v)}%
          </span>
          {p.label && (
            <span style={{ marginTop: 3, fontSize: num(p.labelSize, 10.5), color: p.labelColor || '#7C877F', lineHeight: 1.1, whiteSpace: 'nowrap' }}>
              {p.label}
            </span>
          )}
        </div>
      </div>
    )
  },
}

/* ============================= 进度条 ============================= */

const progressBarMaterial: MaterialDef = {
  type: 'progress-bar',
  label: '进度条',
  group: '万维 UI',
  icon: Activity,
  keywords: ['进度条', 'progress', 'bar', '进度', '滑条'],
  description: '线性进度条，可调轨道与填充色',
  defaultSize: { w: 210, h: 6 },
  createProps: () => ({
    value: 60,
    fill: '#2F6B57',
    track: '#E9E4D8',
    radius: 10,
  }),
  controls: [
    cContent('value', '进度', 'slider', { min: 0, max: 100, step: 1, suffix: '%' }),
    cStyle('fill', '填充颜色', 'color'),
    cStyle('track', '轨道颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 20, step: 1, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 10),
  render: (p: Record<string, any>) => {
    const v = clamp(num(p.value, 0), 0, 100)
    return (
      <div style={{ width: '100%', height: '100%', background: p.track, borderRadius: num(p.radius, 10), overflow: 'hidden' }}>
        <div
          style={{
            width: `${v}%`,
            height: '100%',
            background: p.fill,
            borderRadius: num(p.radius, 10),
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,.2)',
          }}
        />
      </div>
    )
  },
}

/* =========================== 周进度卡片 =========================== */

const progressCardMaterial: MaterialDef = {
  type: 'progress-card',
  label: '周进度卡片',
  group: '万维 UI',
  icon: Gauge,
  keywords: ['进度卡片', '周进度', '仪表盘', '学习报告', 'progress'],
  description: '课程首页的周进度卡：圆环 + 说明 + 进度条 + 页脚寄语',
  defaultSize: { w: 350, h: 148 },
  createProps: () => ({
    title: '本周 10 门课 · 已完成 6 门',
    note: '距「清风青苗」还差 68 分',
    footer: '今天还有 2 节课，继续加油',
    progress: 60,
    ringLabel: '本周进度',
    fill: 'rgba(255,255,255,.96)',
    accent: '#2F6B57',
    radius: 20,
    showShadow: true,
    showFooter: true,
    textColor: '#1E2B27',
    mutedColor: '#7C877F',
    ringTrackColor: '#EAE5D9',
    trackColor: '#ECE7DB',
    borderColor: 'rgba(30,43,39,.055)',
  }),
  controls: [
    cContent('title', '主说明'),
    cContent('note', '次级说明'),
    cContent('footer', '页脚寄语', 'text', { when: (p: Record<string, any>) => !!p.showFooter }),
    cContent('showFooter', '显示页脚', 'toggle'),
    cContent('progress', '完成进度', 'slider', { min: 0, max: 100, step: 1, suffix: '%' }),
    cContent('ringLabel', '圆环说明'),
    cStyle('fill', '卡片底色', 'color'),
    cStyle('accent', '强调色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 40, step: 1, suffix: 'px' }),
    cStyle('showShadow', '柔和投影', 'toggle'),
    cStyle('textColor', '主文字颜色', 'color', { group: '文字' }),
    cStyle('mutedColor', '辅助文字颜色', 'color', { group: '文字' }),
    cStyle('ringTrackColor', '圆环轨道颜色', 'color', { group: '文字' }),
    cStyle('trackColor', '进度条轨道颜色', 'color', { group: '文字' }),
    cStyle('borderColor', '描边 / 分隔线颜色', 'color', { group: '文字' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 20),
  render: (p: Record<string, any>) => {
    const v = clamp(num(p.progress, 0), 0, 100)
    const sw = 8.5
    const r = (100 - sw) / 2
    const c = 2 * Math.PI * r
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          background: p.fill,
          borderRadius: num(p.radius, 20),
          border: `1px solid ${p.borderColor || 'rgba(30,43,39,.055)'}`,
          boxShadow: p.showShadow ? shadowCss('card') : undefined,
          fontFamily: fontStack('sans'),
          overflow: 'hidden',
        }}
      >
        <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', gap: 16, padding: '15px 18px 11px' }}>
          <div style={{ position: 'relative', width: 84, height: 84, flexShrink: 0 }}>
            <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', display: 'block', transform: 'rotate(-90deg)' }}>
              <circle cx="50" cy="50" r={r} fill="none" stroke={p.ringTrackColor || '#EAE5D9'} strokeWidth={sw} />
              <circle
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={p.accent}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeDasharray={c}
                strokeDashoffset={c * (1 - v / 100)}
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 21, fontWeight: 700, color: p.textColor || '#1E2B27', lineHeight: 1, letterSpacing: -0.3 }}>{Math.round(v)}%</span>
              <span style={{ marginTop: 3, fontSize: 9.5, color: p.mutedColor || '#7C877F', lineHeight: 1.1, whiteSpace: 'nowrap' }}>{p.ringLabel}</span>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: p.textColor || '#1E2B27', lineHeight: 1.45 }}>{p.title}</div>
            <div style={{ marginTop: 5, fontSize: 11.2, color: p.mutedColor || '#7C877F', lineHeight: 1.4 }}>{p.note}</div>
            <div style={{ marginTop: 11, width: '100%', height: 6, borderRadius: 999, background: p.trackColor || '#ECE7DB', overflow: 'hidden' }}>
              <div style={{ width: `${v}%`, height: '100%', borderRadius: 999, background: p.accent }} />
            </div>
          </div>
        </div>
        {p.showFooter && (
          <div
            style={{
              height: 35,
              flexShrink: 0,
              borderTop: `1px solid ${p.borderColor || 'rgba(30,43,39,.055)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 12px',
              fontSize: 11,
              color: p.mutedColor || '#7C877F',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {p.footer}
          </div>
        )}
      </div>
    )
  },
}

/* =========================== 星期选择条 =========================== */

const WEEK_DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

const weekdayStripMaterial: MaterialDef = {
  type: 'weekday-strip',
  label: '星期选择条',
  group: '万维 UI',
  icon: CalendarDays,
  keywords: ['星期', '周一', '日期', '日历', 'weekday', '一周'],
  description: '周一至周日的七格日期条，选中项带主色淡染',
  defaultSize: { w: 350, h: 56 },
  createProps: () => ({
    dates: '21,22,23,24,25,26,27',
    activeIndex: 3,
    fill: '#FFFFFF',
    activeFill: '#DCEBE3',
    activeColor: '#245C4B',
    textColor: '#4F5F59',
    borderColor: '#ECE7DC',
    radius: 14,
    mutedColor: '#7C877F',
    shadowColor: 'rgba(16,42,36,.025)',
  }),
  controls: [
    cContent('dates', '日期（周一至周日）', 'text', { hint: '用逗号分隔 7 个日期，例如 21,22,23,24,25,26,27' }),
    cContent('activeIndex', '选中星期（0=周一）', 'number', { min: 0, max: 6, step: 1 }),
    cStyle('fill', '未选中底色', 'color'),
    cStyle('activeFill', '选中底色', 'color'),
    cStyle('activeColor', '选中文字 / 描边', 'color'),
    cStyle('textColor', '未选中文字', 'color'),
    cStyle('borderColor', '未选中描边', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 28, step: 1, suffix: 'px' }),
    cStyle('mutedColor', '星期文字颜色', 'color', { group: '文字' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 14),
  render: (p: Record<string, any>) => {
    const dates = splitList(p.dates)
    const idx = clamp(Math.round(num(p.activeIndex, 0)), 0, 6)
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', gap: 5, boxSizing: 'border-box', fontFamily: fontStack('sans') }}>
        {WEEK_DAYS.map((day, i) => {
          const on = i === idx
          const date = dates[i] ?? ''
          return (
            <div
              key={day}
              style={{
                flex: 1,
                minWidth: 0,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                boxSizing: 'border-box',
                borderRadius: num(p.radius, 14),
                background: on ? p.activeFill : p.fill,
                border: `1px solid ${on ? p.activeColor : p.borderColor}`,
                boxShadow: on ? 'inset 0 1px 0 rgba(255,255,255,.18)' : `0 1px 2px ${p.shadowColor || 'rgba(16,42,36,.025)'}`,
              }}
            >
              <span style={{ fontSize: 10, lineHeight: 1.1, color: on ? p.activeColor : p.mutedColor || '#7C877F', opacity: on ? 0.9 : 1 }}>{day}</span>
              <span
                style={{
                  fontSize: date.length > 2 ? 10.5 : 13,
                  lineHeight: 1.2,
                  fontWeight: on ? 700 : 600,
                  color: on ? p.activeColor : p.textColor,
                  fontVariantNumeric: 'tabular-nums',
                  whiteSpace: 'nowrap',
                }}
              >
                {date}
              </span>
            </div>
          )
        })}
      </div>
    )
  },
}

/* ============================ 周次切换器 ============================ */

const weekSwitcherMaterial: MaterialDef = {
  type: 'week-switcher',
  label: '周次切换器',
  group: '万维 UI',
  icon: CalendarRange,
  keywords: ['周次', '切换', '本周', 'week', '学期'],
  description: '左右切换周次的小胶囊，可带「本周」标记',
  defaultSize: { w: 148, h: 36 },
  createProps: () => ({
    label: '第 3 周',
    badge: '本周',
    showBadge: true,
    fill: '#FFFFFF',
    borderColor: '#E7E1D5',
    textColor: '#1E2B27',
    badgeColor: '#2F6B57',
    radius: 12,
    iconColor: '#7C877F',
    shadowColor: 'rgba(16,42,36,.03)',
  }),
  controls: [
    cContent('label', '周次文字'),
    cContent('badge', '角标', 'text', { when: (p: Record<string, any>) => !!p.showBadge }),
    cContent('showBadge', '显示角标', 'toggle'),
    cStyle('fill', '底色', 'color'),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('textColor', '周次文字颜色', 'color'),
    cStyle('badgeColor', '角标颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 24, step: 1, suffix: 'px' }),
    cStyle('iconColor', '箭头颜色', 'color', { group: '文字' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 12),
  render: (p: Record<string, any>) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 8px',
        background: p.fill,
        border: `1px solid ${p.borderColor}`,
        borderRadius: num(p.radius, 12),
        boxShadow: `0 1px 2px ${p.shadowColor || 'rgba(16,42,36,.03)'}`,
        fontFamily: fontStack('sans'),
        overflow: 'hidden',
      }}
    >
      <ChevronLeft size={17} strokeWidth={2} color={p.iconColor || '#7C877F'} />
      <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 5, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: p.textColor }}>{p.label}</span>
        {p.showBadge && <span style={{ fontSize: 9.5, fontWeight: 600, color: p.badgeColor }}>{p.badge}</span>}
      </span>
      <ChevronRight size={17} strokeWidth={2} color={p.iconColor || '#7C877F'} />
    </div>
  ),
}

/* ============================= 分段控件 ============================= */

const segmentedMaterial: MaterialDef = {
  type: 'segmented',
  label: '分段控件',
  group: '万维 UI',
  icon: Columns2,
  keywords: ['分段', '切换', 'tabs', 'segmented', '视图', '选项卡'],
  description: '胶囊分段切换器：课表 / 列表、登录 / 注册等',
  defaultSize: { w: 132, h: 36 },
  createProps: () => ({
    options: '课表,列表',
    activeIndex: 0,
    fill: '#EFEBE1',
    activeFill: '#FFFFFF',
    activeColor: '#2F6B57',
    textColor: '#7C877F',
    radius: 12,
    fontSize: 12.5,
  }),
  controls: [
    cContent('options', '选项（逗号分隔）'),
    cContent('activeIndex', '选中第几项', 'number', { min: 0, max: 8, step: 1 }),
    cStyle('fill', '轨道底色', 'color'),
    cStyle('activeFill', '选中块底色', 'color'),
    cStyle('activeColor', '选中文字颜色', 'color'),
    cStyle('textColor', '未选中文字颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 24, step: 1, suffix: 'px' }),
    cType('fontSize', '字号', 'number', { min: 8, max: 24, step: 0.5, suffix: 'px' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 12),
  render: (p: Record<string, any>) => {
    const opts = splitList(p.options)
    const idx = clamp(Math.round(num(p.activeIndex, 0)), 0, Math.max(opts.length - 1, 0))
    const rad = num(p.radius, 12)
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'stretch',
          gap: 2,
          padding: 3,
          background: p.fill,
          borderRadius: rad,
          fontFamily: fontStack('sans'),
        }}
      >
        {opts.map((opt, i) => {
          const on = i === idx
          return (
            <div
              key={i}
              style={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: Math.max(rad - 3, 4),
                background: on ? p.activeFill : 'transparent',
                color: on ? p.activeColor : p.textColor,
                fontSize: num(p.fontSize, 12.5),
                fontWeight: on ? 600 : 500,
                lineHeight: 1,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                boxShadow: on ? '0 1px 2px rgba(16,42,36,.08),0 2px 6px rgba(16,42,36,.05)' : undefined,
              }}
            >
              {opt}
            </div>
          )
        })}
      </div>
    )
  },
}

/* ============================= 入口卡片 ============================= */

const entryRowMaterial: MaterialDef = {
  type: 'entry-row',
  label: '入口卡片',
  group: '万维 UI',
  icon: PanelsTopLeft,
  keywords: ['入口', '列表', '菜单', 'entry', '卡片', '设置入口'],
  description: '带柔色图标底、标题、说明与箭头的入口行',
  defaultSize: { w: 350, h: 62 },
  createProps: () => ({
    icon: 'notebookPen',
    title: '课堂笔记',
    subtitle: '3 条随堂笔记 · 2 项课后任务',
    iconColor: '#2F6B57',
    iconBg: '#E7F1EC',
    fill: '#FFFFFF',
    textColor: '#1E2B27',
    borderColor: '#ECE7DC',
    radius: 16,
    showArrow: true,
    shadow: 'soft',
    mutedColor: '#7C877F',
    arrowColor: '#BFC5BE',
  }),
  controls: [
    cContent('icon', '图标', 'icon'),
    cContent('title', '标题'),
    cContent('subtitle', '说明文字'),
    cContent('showArrow', '显示右箭头', 'toggle'),
    cStyle('fill', '卡片底色', 'color'),
    cStyle('iconColor', '图标颜色', 'color'),
    cStyle('iconBg', '图标底色', 'color'),
    cStyle('textColor', '标题颜色', 'color'),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 32, step: 1, suffix: 'px' }),
    cStyle('shadow', '投影', 'select', { options: SHADOW_OPTIONS }),
    cStyle('mutedColor', '说明文字颜色', 'color', { group: '文字' }),
    cStyle('arrowColor', '箭头颜色', 'color', { group: '文字' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 16),
  render: (p: Record<string, any>) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '0 14px',
        background: p.fill,
        border: `1px solid ${p.borderColor}`,
        borderRadius: num(p.radius, 16),
        boxShadow: shadowCss(p.shadow),
        fontFamily: fontStack('sans'),
        overflow: 'hidden',
      }}
    >
      <span
        style={{
          width: 34,
          height: 34,
          flexShrink: 0,
          borderRadius: 10,
          background: p.iconBg || hexToRgba(p.iconColor, 0.1),
          color: p.iconColor,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <DynamicIcon name={p.icon} size={18} strokeWidth={1.8} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: p.textColor, lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {p.title}
        </div>
        <div style={{ marginTop: 3, fontSize: 11.2, color: p.mutedColor || '#7C877F', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {p.subtitle}
        </div>
      </div>
      {p.showArrow && <ChevronRight size={16} strokeWidth={1.8} color={p.arrowColor || '#BFC5BE'} style={{ flexShrink: 0 }} />}
    </div>
  ),
}

/* ============================= 设置行 ============================= */

const settingRowMaterial: MaterialDef = {
  type: 'setting-row',
  label: '设置行',
  group: '万维 UI',
  icon: SlidersHorizontal,
  keywords: ['设置', '开关', '列表项', 'setting', 'toggle', '选项'],
  description: '设置页的高频行：图标 + 标题 + 开关 / 箭头 / 徽标',
  defaultSize: { w: 350, h: 60 },
  createProps: () => ({
    icon: 'bell',
    title: '课程提醒',
    subtitle: '每节课开始前 20 分钟提醒我',
    iconColor: '#2F6B57',
    iconBg: '#E7F1EC',
    trailing: 'switch',
    checked: true,
    badge: '2',
    activeColor: '#2F6B57',
    fill: '#FFFFFF',
    textColor: '#1E2B27',
    borderColor: '#ECE7DC',
    radius: 16,
    mutedColor: '#7C877F',
    offTrackColor: '#D8D2C4',
    arrowColor: '#BFC5BE',
    badgeColor: '#B5432F',
    badgeBg: 'rgba(181,67,47,.10)',
    knobColor: '#FFFFFF',
  }),
  controls: [
    cContent('icon', '图标', 'icon'),
    cContent('title', '标题'),
    cContent('subtitle', '说明文字'),
    cContent('trailing', '右侧控件', 'select', {
      options: [
        { label: '开关', value: 'switch' },
        { label: '箭头', value: 'chevron' },
        { label: '数字徽标', value: 'badge' },
        { label: '无', value: 'none' },
      ],
    }),
    cContent('checked', '开关为开启状态', 'toggle', { when: (p: Record<string, any>) => p.trailing === 'switch' }),
    cContent('badge', '徽标文字', 'text', { when: (p: Record<string, any>) => p.trailing === 'badge' }),
    cStyle('fill', '行底色', 'color'),
    cStyle('iconColor', '图标颜色', 'color'),
    cStyle('iconBg', '图标底色', 'color'),
    cStyle('activeColor', '开关轨道颜色', 'color'),
    cStyle('textColor', '标题颜色', 'color'),
    cStyle('borderColor', '描边颜色', 'color'),
    cStyle('radius', '圆角', 'slider', { min: 0, max: 32, step: 1, suffix: 'px' }),
    cStyle('mutedColor', '说明文字颜色', 'color', { group: '文字' }),
    cStyle('offTrackColor', '开关关闭轨道色', 'color', { group: '文字' }),
    cStyle('arrowColor', '箭头颜色', 'color', { group: '文字' }),
    cStyle('badgeColor', '徽标文字颜色', 'color', { group: '文字' }),
    cStyle('badgeBg', '徽标底色', 'color', { group: '文字' }),
  ],
  radiusOf: (p: Record<string, any>) => num(p.radius, 16),
  render: (p: Record<string, any>) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '0 14px',
        background: p.fill,
        border: `1px solid ${p.borderColor}`,
        borderRadius: num(p.radius, 16),
        fontFamily: fontStack('sans'),
        overflow: 'hidden',
      }}
    >
      <span
        style={{
          width: 32,
          height: 32,
          flexShrink: 0,
          borderRadius: 9,
          background: p.iconBg || hexToRgba(p.iconColor, 0.1),
          color: p.iconColor,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <DynamicIcon name={p.icon} size={17} strokeWidth={1.8} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: p.textColor, lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {p.title}
        </div>
        <div style={{ marginTop: 3, fontSize: 11.2, color: p.mutedColor || '#7C877F', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {p.subtitle}
        </div>
      </div>
      {p.trailing === 'switch' && (
        <span
          style={{
            position: 'relative',
            width: 40,
            height: 23,
            flexShrink: 0,
            borderRadius: 999,
            background: p.checked ? p.activeColor : p.offTrackColor || '#D8D2C4',
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: 2,
              left: p.checked ? 19 : 2,
              width: 19,
              height: 19,
              borderRadius: '50%',
              background: p.knobColor || '#FFFFFF',
              boxShadow: '0 1px 3px rgba(16,42,36,.25)',
            }}
          />
        </span>
      )}
      {p.trailing === 'chevron' && <ChevronRight size={16} strokeWidth={1.8} color={p.arrowColor || '#BFC5BE'} style={{ flexShrink: 0 }} />}
      {p.trailing === 'badge' && (
        <span
          style={{
            minWidth: 22,
            height: 20,
            padding: '0 6px',
            boxSizing: 'border-box',
            flexShrink: 0,
            borderRadius: 999,
            background: p.badgeBg || 'rgba(181,67,47,.10)',
            color: p.badgeColor || '#B5432F',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 10.5,
            fontWeight: 700,
          }}
        >
          {p.badge}
        </span>
      )}
    </div>
  ),
}

/* ============================ 手机状态栏 ============================ */

const statusBarMaterial: MaterialDef = {
  type: 'status-bar',
  label: '手机状态栏',
  group: '万维 UI',
  icon: Smartphone,
  keywords: ['状态栏', 'status', '时间', '信号', '电量', '手机'],
  description: '移动端画板顶部的时间、信号、无线与电池',
  defaultSize: { w: 390, h: 44 },
  createProps: () => ({
    time: '08:30',
    theme: 'dark',
  }),
  controls: [
    cContent('time', '时间'),
    cContent('theme', '文字颜色', 'segmented', {
      options: [
        { label: '深色字', value: 'dark' },
        { label: '浅色字', value: 'light' },
      ],
    }),
  ],
  radiusOf: () => 0,
  render: (p: Record<string, any>) => {
    const color = p.theme === 'light' ? '#FFFFFF' : '#162923'
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 26px',
          color,
          fontFamily: fontStack('sans'),
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.3, fontVariantNumeric: 'tabular-nums' }}>{p.time}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Signal size={15} strokeWidth={2.2} />
          <Wifi size={15} strokeWidth={2.2} />
          <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <span
              style={{
                width: 22,
                height: 11,
                borderRadius: 3.2,
                border: `1.3px solid ${color}`,
                boxSizing: 'border-box',
                padding: 1.2,
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <span style={{ width: '76%', height: '100%', borderRadius: 1.4, background: color }} />
            </span>
            <span
              style={{
                position: 'absolute',
                right: -3,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 2,
                height: 4.5,
                borderRadius: '0 1.5px 1.5px 0',
                background: color,
              }}
            />
          </span>
        </span>
      </div>
    )
  },
}

export const wanweiMaterials: MaterialDef[] = [
  tabbarMaterial,
  courseCardMaterial,
  courseBlockMaterial,
  progressRingMaterial,
  progressBarMaterial,
  progressCardMaterial,
  weekdayStripMaterial,
  weekSwitcherMaterial,
  segmentedMaterial,
  entryRowMaterial,
  settingRowMaterial,
  statusBarMaterial,
]
