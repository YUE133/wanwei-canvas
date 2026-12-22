import { cloneData, defaultPropsFor } from './materials'
import type { DesignElement, DesignPage, DesignProject, ProjectTemplate } from './types'

/* ------------------------------ 构建工具 ------------------------------ */

let idCounter = 0
export function newId(prefix = 'el'): string {
  idCounter += 1
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}

type Extra = Partial<Pick<DesignElement, 'rotation' | 'opacity' | 'fx' | 'fxStrength' | 'interaction' | 'locked' | 'hidden'>>

function E(id: string, type: string, name: string, x: number, y: number, w: number, h: number, props: Record<string, any> = {}, extra: Extra = {}): DesignElement {
  return {
    id,
    type,
    name,
    x,
    y,
    w,
    h,
    rotation: 0,
    opacity: 1,
    props: { ...defaultPropsFor(type), ...props },
    ...extra,
  }
}

/* ======================================================================== */
/*                      一、万维课程表 · 移动端体验                           */
/* ======================================================================== */

const HOME_BG =
  'radial-gradient(120% 66% at 88% -8%, #FFFFFF 0%, rgba(255,255,255,0) 60%), radial-gradient(90% 50% at 0% 38%, rgba(47,107,87,.07) 0%, rgba(47,107,87,0) 62%), radial-gradient(80% 40% at 100% 82%, rgba(240,163,94,.12) 0%, rgba(240,163,94,0) 65%), linear-gradient(180deg,#FBF8F0 0%,#F5F1E6 100%)'

function homePage(): DesignPage {
  const elements: DesignElement[] = [
    E('home-glow-warm', 'ellipse', '暖色氛围光', 242, 168, 188, 188, {
      fill: 'radial-gradient(circle,rgba(243,193,124,.30) 0%,rgba(243,193,124,0) 68%)',
    }),
    E('home-glow-mint', 'ellipse', '薄荷氛围光', -86, 468, 250, 250, {
      fill: 'radial-gradient(circle,rgba(79,181,138,.17) 0%,rgba(79,181,138,0) 68%)',
    }),
    E('home-status', 'status-bar', '手机状态栏', 0, 0, 390, 44, { time: '08:30', theme: 'dark' }),
    E('home-brand-mark', 'text', '品牌标识', 20, 54, 34, 34, {
      text: '万',
      fontFamily: 'sans',
      fontSize: 17,
      fontWeight: 700,
      lineHeight: 1,
      letterSpacing: 0,
      color: '#FFFFFF',
      align: 'center',
      vAlign: 'middle',
      fill: 'linear-gradient(145deg,#3E8A73 0%,#245746 100%)',
      radius: 10,
      padding: 0,
    }),
    E('home-brand-name', 'text', '品牌名称', 63, 54, 170, 19, {
      text: '万维学生课程表',
      fontSize: 13.5,
      fontWeight: 700,
      lineHeight: 1.3,
      letterSpacing: 0.2,
      color: '#1A2C26',
    }),
    E('home-brand-tagline', 'text', '品牌标语', 63, 74, 150, 13, {
      text: '学 · 行 · 记 · 悟',
      fontSize: 9.5,
      fontWeight: 500,
      lineHeight: 1.2,
      letterSpacing: 0.9,
      color: '#87938C',
    }),
    E('home-avatar', 'avatar', '个人头像', 334, 53, 36, 36, {
      initials: '岳',
      fill: '#E3F0E9',
      color: '#245C4B',
      fontSize: 13.5,
      borderColor: 'rgba(47,107,87,.18)',
      borderWidth: 1,
      radius: 999,
    }),
    E('home-title', 'text', '页面标题', 20, 101, 200, 36, {
      text: '我的课表',
      fontSize: 27,
      fontWeight: 700,
      lineHeight: 1.3,
      letterSpacing: 0.3,
      color: '#162923',
    }),
    E('home-subtitle', 'text', '周次与日期', 21, 140, 240, 16, {
      text: '第 3 周 · 周四 09/24',
      fontSize: 11.5,
      fontWeight: 500,
      lineHeight: 1.3,
      letterSpacing: 0.1,
      color: '#78857E',
    }),
    E(
      'home-import',
      'button',
      '导入课表按钮',
      292,
      106,
      78,
      36,
      {
        label: '导入',
        icon: 'upload',
        iconPosition: 'left',
        fill: 'linear-gradient(145deg,#3A7C66 0%,#28604E 100%)',
        color: '#FFFFFF',
        radius: 12,
        shadow: 'soft',
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: 0.2,
      },
      { fx: 'glow', fxStrength: 0.38, interaction: { action: 'toast', message: '导入课表入口 · 支持图片、Excel 与 PDF（原型演示）' } },
    ),
    E('home-progress', 'progress-card', '周进度卡片', 20, 162, 350, 148, {
      title: '本周 10 门课 · 已完成 6 门',
      note: '距「清风青苗」还差 68 分',
      footer: '今天还有 2 节课，继续加油',
      progress: 60,
      ringLabel: '本周进度',
      fill: 'rgba(255,255,255,.95)',
      accent: '#2F6B57',
      radius: 20,
      showShadow: true,
      showFooter: true,
    }),
    E('home-week', 'week-switcher', '周次切换器', 20, 324, 148, 36, { label: '第 3 周', badge: '本周' }),
    E('home-view', 'segmented', '视图分段控件', 266, 324, 104, 36, {
      options: '课表,列表',
      activeIndex: 0,
      fill: '#EEEAE0',
      activeFill: '#FFFFFF',
      activeColor: '#2F6B57',
      textColor: '#7C877F',
      radius: 12,
      fontSize: 12,
    }),
    E('home-weekdays', 'weekday-strip', '星期选择条', 20, 372, 350, 56, {
      dates: '21,22,23,24,25,26,27',
      activeIndex: 3,
      fill: '#FFFFFF',
      activeFill: '#DCEBE3',
      activeColor: '#245C4B',
      textColor: '#4F5F59',
      borderColor: '#EAE4D8',
      radius: 14,
    }),
    E('home-section-title', 'text', '列表标题', 21, 443, 150, 22, {
      text: '今日课程',
      fontSize: 15.5,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.2,
      color: '#1A2C26',
    }),
    E('home-section-count', 'text', '课程数量', 299, 446, 70, 16, {
      text: '共 4 节',
      fontSize: 11,
      fontWeight: 500,
      lineHeight: 1.3,
      color: '#7C877F',
      align: 'right',
    }),
    E(
      'home-course-math',
      'course-card',
      '课程卡片 · 高等数学',
      20,
      474,
      350,
      74,
      {
        title: '高等数学（上）',
        category: '专业课',
        time: '08:00–09:40',
        location: '综合楼 A305',
        color: 'blue',
        done: true,
        fill: 'rgba(255,255,255,.95)',
        borderColor: 'rgba(30,43,39,.055)',
        radius: 16,
        shadow: 'soft',
      },
      { interaction: { action: 'navigate', pageId: 'page-detail' } },
    ),
    E('home-course-english', 'course-card', '课程卡片 · 大学英语', 20, 556, 350, 74, {
      title: '大学英语（二）',
      category: '公共基础',
      time: '10:00–11:40',
      location: '外语楼 B201',
      color: 'green',
      done: true,
      fill: 'rgba(255,255,255,.95)',
      borderColor: 'rgba(30,43,39,.055)',
      radius: 16,
      shadow: 'soft',
    }),
    E('home-course-data', 'course-card', '课程卡片 · 数据结构', 20, 638, 350, 74, {
      title: '数据结构',
      category: '专业核心',
      time: '14:00–15:40',
      location: '计算机楼 302',
      color: 'purple',
      done: false,
      fill: 'rgba(255,255,255,.95)',
      borderColor: 'rgba(30,43,39,.055)',
      radius: 16,
      shadow: 'soft',
    }),
    E('home-course-physics', 'course-card', '课程卡片 · 大学物理', 20, 720, 350, 74, {
      title: '大学物理',
      category: '通识必修',
      time: '16:00–17:40',
      location: '理科楼 401',
      color: 'orange',
      done: false,
      fill: 'rgba(255,255,255,.95)',
      borderColor: 'rgba(30,43,39,.055)',
      radius: 16,
      shadow: 'soft',
    }),
    E('home-tabbar', 'tabbar', '胶囊标签栏', 14, 820, 362, 64, {
      labels: '课程,值日,善举,消息,我的',
      icons: 'calendarDays,sparkles,heart,mail,user',
      activeIndex: 0,
      fill: 'rgba(255,255,255,.97)',
      activeColor: '#2F6B57',
      inactiveColor: '#8A938C',
      radius: 999,
      shadow: 'card',
      fontSize: 10.5,
      showLabels: true,
    }),
  ]
  return {
    id: 'page-home',
    name: '课程首页',
    device: 'mobile',
    width: 390,
    height: 900,
    radius: 36,
    background: HOME_BG,
    elements,
  }
}

const DETAIL_BG =
  'radial-gradient(100% 55% at 82% 0%, #FFFFFF 0%, rgba(255,255,255,0) 60%), radial-gradient(90% 46% at 0% 24%, rgba(61,125,255,.075) 0%, rgba(61,125,255,0) 64%), linear-gradient(180deg,#F8F6F0 0%,#F4F1E8 100%)'

function detailPage(): DesignPage {
  const elements: DesignElement[] = [
    E('detail-status', 'status-bar', '手机状态栏', 0, 0, 390, 44, { time: '08:30', theme: 'dark' }),
    E(
      'detail-back',
      'icon',
      '返回按钮',
      18,
      54,
      30,
      30,
      { name: 'chevronLeft', color: '#1E2B27', strokeWidth: 2.2 },
      { interaction: { action: 'navigate', pageId: 'page-home' } },
    ),
    E('detail-title', 'text', '页面标题', 95, 57, 200, 24, {
      text: '课程详情',
      fontSize: 16,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.4,
      color: '#1A2C26',
      align: 'center',
    }),
    E('detail-more', 'icon', '更多操作', 344, 56, 26, 26, { name: 'moreHorizontal', color: '#5F6F68', strokeWidth: 2 }),
    E('detail-hero-bg', 'rectangle', '课程主视觉底色', 20, 104, 350, 196, {
      fill: 'linear-gradient(145deg,#4A8BFF 0%,#356FE8 46%,#274FBB 100%)',
      radius: 26,
      shadow: 'lift',
    }),
    E('detail-hero-ring', 'ellipse', '装饰 · 细光环', 222, 124, 146, 146, {
      fill: 'transparent',
      borderColor: 'rgba(255,255,255,.17)',
      borderWidth: 1.5,
    }),
    E('detail-hero-blob', 'ellipse', '装饰 · 柔光球', 286, 112, 70, 70, { fill: 'rgba(255,255,255,.10)' }),
    E('detail-hero-sigma', 'icon', '装饰 · 数学符号', 310, 164, 34, 34, { name: 'sigma', color: 'rgba(255,255,255,.26)', strokeWidth: 1.6 }),
    E('detail-hero-tag', 'tag', '课程属性标签', 42, 128, 116, 24, {
      text: '专业课 · 必修',
      fill: 'rgba(255,255,255,.16)',
      color: '#FFFFFF',
      radius: 999,
      fontSize: 11,
      fontWeight: 600,
      paddingX: 10,
      borderColor: 'rgba(255,255,255,.22)',
      borderWidth: 1,
    }),
    E('detail-hero-title', 'text', '课程名称', 42, 163, 260, 42, {
      text: '高等数学（上）',
      fontSize: 27,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.3,
      color: '#FFFFFF',
    }),
    E('detail-hero-teacher', 'text', '任课教师', 42, 213, 260, 18, {
      text: '李敏 教授 · 理学院',
      fontSize: 12.5,
      fontWeight: 500,
      lineHeight: 1.3,
      letterSpacing: 0.3,
      color: 'rgba(255,255,255,.82)',
    }),
    E('detail-credit', 'tag', '学分标签', 42, 250, 62, 24, {
      text: '4 学分',
      fill: 'rgba(255,255,255,.14)',
      color: '#FFFFFF',
      radius: 999,
      fontSize: 10.5,
      fontWeight: 600,
      paddingX: 10,
      borderColor: 'rgba(255,255,255,.16)',
      borderWidth: 1,
    }),
    E('detail-hours', 'tag', '学时标签', 111, 250, 70, 24, {
      text: '48 学时',
      fill: 'rgba(255,255,255,.14)',
      color: '#FFFFFF',
      radius: 999,
      fontSize: 10.5,
      fontWeight: 600,
      paddingX: 10,
      borderColor: 'rgba(255,255,255,.16)',
      borderWidth: 1,
    }),
    E('detail-progress-card', 'rectangle', '学习进度卡片底', 20, 316, 350, 158, {
      fill: 'rgba(255,255,255,.95)',
      radius: 22,
      borderColor: 'rgba(30,43,39,.055)',
      borderWidth: 1,
      shadow: 'card',
    }),
    E('detail-progress-title', 'text', '进度标题', 40, 334, 180, 22, {
      text: '学习进度',
      fontSize: 14.5,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.2,
      color: '#1A2C26',
    }),
    E('detail-progress-tag', 'tag', '学习状态', 306, 335, 52, 22, {
      text: '学习中',
      fill: '#E8F2ED',
      color: '#2F6B57',
      radius: 999,
      fontSize: 10,
      fontWeight: 600,
      paddingX: 8,
    }),
    E('detail-ring', 'progress-ring', '学习进度环', 40, 370, 86, 86, {
      value: 50,
      label: '已完成',
      ringColor: '#3D7DFF',
      trackColor: '#E4EBFA',
      thickness: 8.5,
      fontSize: 21,
      labelSize: 9.5,
    }),
    E('detail-progress-main', 'text', '进度主说明', 154, 372, 210, 24, {
      text: '已上 6 / 12 次课',
      fontSize: 15.5,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.1,
      color: '#1A2C26',
    }),
    E('detail-progress-note', 'text', '进度次说明', 154, 399, 210, 18, {
      text: '完成全部课程可获得 20 积分',
      fontSize: 11.2,
      fontWeight: 400,
      lineHeight: 1.4,
      color: '#7C877F',
    }),
    E('detail-progress-bar', 'progress-bar', '学习进度条', 154, 425, 182, 6, {
      value: 50,
      fill: 'linear-gradient(90deg,#4A8BFF 0%,#2F5FD0 100%)',
      track: '#E8EDF5',
      radius: 8,
    }),
    E('detail-progress-footnote', 'text', '进度脚注', 154, 439, 210, 16, {
      text: '再上 6 次课，就能完成这门课',
      fontSize: 10.3,
      fontWeight: 500,
      lineHeight: 1.3,
      color: '#8A938C',
    }),
    E('detail-schedule-title', 'text', '安排分区标题', 22, 498, 160, 24, {
      text: '上课安排',
      fontSize: 15.5,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.2,
      color: '#1A2C26',
    }),
    E('detail-schedule-card', 'rectangle', '上课安排卡片底', 20, 530, 350, 128, {
      fill: 'rgba(255,255,255,.95)',
      radius: 22,
      borderColor: 'rgba(30,43,39,.055)',
      borderWidth: 1,
      shadow: 'soft',
    }),
    E('detail-clock', 'icon', '时间图标', 41, 548, 20, 20, { name: 'clock', color: '#2F6B57', strokeWidth: 1.9 }),
    E('detail-time-main', 'text', '上课节次', 72, 543, 250, 20, {
      text: '周一 第 1–2 节',
      fontSize: 13.5,
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#1A2C26',
    }),
    E('detail-time-sub', 'text', '上课时间', 72, 564, 250, 16, {
      text: '08:00 – 09:40 · 每周重复',
      fontSize: 11.2,
      fontWeight: 400,
      lineHeight: 1.4,
      color: '#7C877F',
    }),
    E('detail-divider', 'divider', '安排分隔线', 72, 590, 276, 2, { color: '#EEE9DE', thickness: 1, lineStyle: 'solid' }),
    E('detail-pin', 'icon', '地点图标', 41, 607, 20, 20, { name: 'mapPin', color: '#2F6B57', strokeWidth: 1.9 }),
    E('detail-place-main', 'text', '上课教室', 72, 602, 250, 20, {
      text: '综合楼 A305',
      fontSize: 13.5,
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#1A2C26',
    }),
    E('detail-place-sub', 'text', '教室说明', 72, 623, 250, 16, {
      text: '理论课 · 多媒体教室',
      fontSize: 11.2,
      fontWeight: 400,
      lineHeight: 1.4,
      color: '#7C877F',
    }),
    E(
      'detail-notes',
      'entry-row',
      '课堂笔记入口',
      20,
      680,
      350,
      68,
      {
        icon: 'notebookPen',
        title: '课堂笔记',
        subtitle: '3 条随堂笔记 · 2 项课后任务',
        iconColor: '#2F6B57',
        iconBg: '#E7F1EC',
        fill: 'rgba(255,255,255,.95)',
        textColor: '#1A2C26',
        borderColor: 'rgba(30,43,39,.055)',
        radius: 18,
        shadow: 'soft',
        showArrow: true,
      },
      { interaction: { action: 'toast', message: '已打开课堂笔记（原型演示）' } },
    ),
    E('detail-hint', 'text', '底部寄语', 45, 773, 300, 16, {
      text: '坚持记录，每一次认真都有回响',
      fontSize: 11,
      fontWeight: 500,
      lineHeight: 1.3,
      letterSpacing: 0.3,
      color: '#8A938C',
      align: 'center',
    }),
    E(
      'detail-confirm',
      'button',
      '确认上完按钮',
      20,
      804,
      350,
      52,
      {
        label: '确认已上完本次课',
        icon: 'check',
        iconPosition: 'left',
        fill: 'linear-gradient(145deg,#3A7C66 0%,#28604E 100%)',
        color: '#FFFFFF',
        radius: 16,
        shadow: 'lift',
        fontSize: 15,
        fontWeight: 600,
        letterSpacing: 0.5,
      },
      { interaction: { action: 'toast', message: '已确认上完本次课，积分 +2' } },
    ),
  ]
  return {
    id: 'page-detail',
    name: '课程详情',
    device: 'mobile',
    width: 390,
    height: 900,
    radius: 36,
    background: DETAIL_BG,
    elements,
  }
}

/* ======================================================================== */
/*                        二、极简纸感登录页                                  */
/* ======================================================================== */

const LOGIN_BG =
  'radial-gradient(110% 70% at 50% 36%, #FDFBF6 0%, rgba(253,251,246,0) 64%), radial-gradient(80% 46% at 96% 96%, rgba(240,163,94,.16) 0%, rgba(240,163,94,0) 70%), repeating-linear-gradient(115deg, rgba(255,255,255,.46) 0px, rgba(255,255,255,.46) 22px, rgba(255,255,255,0) 22px, rgba(255,255,255,0) 92px), linear-gradient(155deg,#F5F1E8 0%,#FBF8F1 46%,#EFEBDF 100%)'

function loginPage(): DesignPage {
  const elements: DesignElement[] = [
    E('login-glow-warm', 'ellipse', '暖色氛围光', 244, 34, 170, 170, {
      fill: 'radial-gradient(circle,rgba(240,163,94,.22) 0%,rgba(240,163,94,0) 68%)',
    }),
    E('login-glow-mint', 'ellipse', '薄荷氛围光', -74, 560, 240, 240, {
      fill: 'radial-gradient(circle,rgba(47,107,87,.14) 0%,rgba(47,107,87,0) 68%)',
    }),
    E('login-status', 'status-bar', '手机状态栏', 0, 0, 390, 44, { time: '08:30', theme: 'dark' }),
    E('login-mark', 'text', '品牌标识', 171, 112, 48, 48, {
      text: '万',
      fontSize: 22,
      fontWeight: 800,
      lineHeight: 1,
      letterSpacing: 0,
      color: '#FFFFFF',
      align: 'center',
      vAlign: 'middle',
      fill: 'linear-gradient(145deg,#3E8A73 0%,#245746 100%)',
      radius: 16,
      padding: 0,
    }),
    E('login-brand', 'text', '应用名称', 45, 177, 300, 33, {
      text: '万维学生课程表',
      fontSize: 21,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.9,
      color: '#1A2C26',
      align: 'center',
    }),
    E('login-tagline', 'text', '品牌标语', 95, 218, 200, 18, {
      text: '学 · 行 · 记 · 悟',
      fontSize: 12.5,
      fontWeight: 500,
      lineHeight: 1.4,
      letterSpacing: 2.8,
      color: '#7C877F',
      align: 'center',
    }),
    E('login-card', 'rectangle', '登录卡片底', 32, 252, 326, 318, {
      fill: 'rgba(255,255,255,.84)',
      radius: 24,
      borderColor: 'rgba(255,255,255,.98)',
      borderWidth: 1,
      shadow: 'card',
    }),
    E('login-tabs', 'segmented', '登录方式切换', 52, 270, 286, 38, {
      options: '登录,注册新账号',
      activeIndex: 0,
      fill: '#F1EDE3',
      activeFill: '#FFFFFF',
      activeColor: '#1E2B27',
      textColor: '#7C877F',
      radius: 12,
      fontSize: 13,
    }),
    E('login-username', 'input', '登录名输入框', 52, 322, 286, 68, {
      label: '登录名',
      value: 'demo',
      placeholder: '请输入登录名',
      type: 'text',
      fill: '#FFFFFF',
      borderColor: '#E4DED1',
      radius: 12,
      fontSize: 15,
      textColor: '#1E2B27',
      labelColor: '#6F7C75',
    }),
    E('login-password', 'input', '密码输入框', 52, 400, 286, 68, {
      label: '密码',
      value: 'qingfeng2026',
      placeholder: '请输入密码',
      type: 'password',
      fill: '#FFFFFF',
      borderColor: '#E4DED1',
      radius: 12,
      fontSize: 15,
      textColor: '#1E2B27',
      labelColor: '#6F7C75',
    }),
    E(
      'login-submit',
      'button',
      '登录按钮',
      52,
      488,
      286,
      48,
      {
        label: '登录',
        icon: 'arrowRight',
        iconPosition: 'right',
        fill: 'linear-gradient(145deg,#3A7C66 0%,#28604E 100%)',
        color: '#FFFFFF',
        radius: 14,
        shadow: 'soft',
        fontSize: 15,
        fontWeight: 600,
        letterSpacing: 1.2,
      },
      { fx: 'glow', fxStrength: 0.42, interaction: { action: 'toast', message: '登录成功，欢迎回来，岳振南' } },
    ),
    E('login-demo-box', 'rectangle', '演示账号提示底', 32, 586, 326, 62, {
      fill: 'rgba(47,107,87,.05)',
      radius: 16,
      borderColor: 'rgba(47,107,87,.30)',
      borderWidth: 1,
      dashed: true,
      shadow: 'none',
    }, { interaction: { action: 'toast', message: '演示账号已预填：demo / qingfeng2026' } }),
    E('login-demo-icon', 'icon', '提示星芒', 48, 604, 18, 18, { name: 'sparkles', color: '#2F6B57', strokeWidth: 1.9 }, { interaction: { action: 'toast', message: '演示账号已预填：demo / qingfeng2026' } }),
    E('login-demo-title', 'text', '演示账号标题', 78, 599, 220, 18, {
      text: '使用演示账号',
      fontSize: 12.5,
      fontWeight: 600,
      lineHeight: 1.3,
      color: '#2F6B57',
      letterSpacing: 0.2,
    }, { interaction: { action: 'toast', message: '演示账号已预填：demo / qingfeng2026' } }),
    E('login-demo-desc', 'text', '演示账号说明', 78, 620, 260, 16, {
      text: 'demo / qingfeng2026 · 点击即可登录',
      fontSize: 11.3,
      fontWeight: 400,
      lineHeight: 1.3,
      color: '#7C877F',
    }, { interaction: { action: 'toast', message: '演示账号已预填：demo / qingfeng2026' } }),
    E(
      'login-admin',
      'button',
      '管理员登录按钮',
      32,
      662,
      326,
      42,
      {
        label: '管理员登录',
        icon: 'shieldCheck',
        iconPosition: 'left',
        fill: 'rgba(255,255,255,.55)',
        color: '#5F6E66',
        radius: 14,
        borderColor: 'rgba(30,43,39,.14)',
        borderWidth: 1,
        dashed: true,
        shadow: 'none',
        fontSize: 12.5,
        fontWeight: 500,
        letterSpacing: 0.4,
      },
      { interaction: { action: 'toast', message: '已切换为管理员登录（原型演示）' } },
    ),
    E('login-footer-icon', 'icon', '安全图标', 74, 726, 13, 13, { name: 'shieldCheck', color: '#97A39C', strokeWidth: 1.9 }),
    E('login-footer-text', 'text', '安全说明', 93, 724, 250, 16, {
      text: '数据加密保存 · 换设备同步无忧',
      fontSize: 10.5,
      fontWeight: 400,
      lineHeight: 1.4,
      letterSpacing: 0.2,
      color: '#8F9B94',
    }),
    E('login-signature', 'text', '底部版本签名', 75, 804, 240, 14, {
      text: '万维学生课程表 · 设计原型',
      fontSize: 9.5,
      fontWeight: 500,
      lineHeight: 1.4,
      letterSpacing: 0.9,
      color: '#B3BBB5',
      align: 'center',
    }),
  ]
  return {
    id: 'page-login',
    name: '登录页',
    device: 'mobile',
    width: 390,
    height: 844,
    radius: 36,
    background: LOGIN_BG,
    elements,
  }
}

/* ======================================================================== */
/*                        三、新芽设计节 · 落地页                            */
/* ======================================================================== */

const LANDING_BG = 'linear-gradient(180deg,#F8F5EC 0%,#F7F3E9 100%)'

function landingPage(): DesignPage {
  const elements: DesignElement[] = [
    E('land-nav', 'navbar', '顶部导航', 0, 0, 1280, 76, {
      brand: '新芽设计节',
      links: '活动介绍,日程安排,导师阵容,常见问题',
      cta: '立即报名',
      theme: 'dark',
      accent: '#F3C17C',
      ctaTextColor: '#10231F',
      fill: '#0C241F',
      radius: 0,
    }),
    E(
      'land-hero',
      'hero',
      '主视觉横幅',
      0,
      76,
      1280,
      480,
      {
        eyebrow: '2026 · CAMPUS DESIGN WEEK',
        title: '让好点子\n在画布上长出来',
        subtitle: '新芽设计节，一场属于校园创作者的零代码设计聚会。\n用一个下午，把脑海里的页面变成可以点击的作品。',
        primaryLabel: '领取免费门票',
        secondaryLabel: '查看活动日程',
        showSecondary: true,
        align: 'left',
        fontWeight: 700,
        titleSize: 54,
        fill: 'radial-gradient(80% 120% at 88% 6%, rgba(243,193,124,.16) 0%, rgba(243,193,124,0) 52%), linear-gradient(135deg,#0C241F 0%,#103C31 52%,#175445 100%)',
        accent: '#F3C17C',
        textColor: '#FDF8EE',
        mutedColor: 'rgba(253,248,238,.74)',
        ctaTextColor: '#10231F',
        radius: 0,
      },
    ),
    E('land-float-tag', 'tag', '主视觉浮标', 948, 158, 198, 34, {
      text: '✦  零代码 · 页面设计开放日',
      fill: 'rgba(255,255,255,.08)',
      color: '#F7D9A8',
      radius: 999,
      fontSize: 12,
      fontWeight: 600,
      paddingX: 14,
      letterSpacing: undefined,
      borderColor: 'rgba(243,193,124,.28)',
      borderWidth: 1,
    }, { fx: 'glass', fxStrength: 0.8 }),
    E('land-stat', 'stat-card', '主视觉浮层数据卡', 930, 392, 236, 122, {
      label: '去年参与作品',
      value: '1,280',
      suffix: '件',
      trend: '+32%',
      trendUp: true,
      showTrend: true,
      accent: '#E9A856',
      fill: 'rgba(255,252,245,.94)',
      textColor: '#132A24',
      borderColor: 'rgba(255,255,255,.65)',
      radius: 22,
      shadow: 'lift',
    }, { fx: 'float', fxStrength: 0.55 }),
    E('land-eyebrow', 'text', '分区眉题', 80, 618, 600, 18, {
      text: 'WHY XINYA  ·  三个理由',
      fontSize: 12,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 2.2,
      color: '#2F6B57',
    }),
    E('land-heading', 'text', '分区主标题', 80, 646, 960, 46, {
      text: '不只是听分享，更是亲手把想法做出来',
      fontSize: 32,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: -0.2,
      color: '#162923',
    }),
    E('land-sub', 'text', '分区副标题', 80, 698, 900, 24, {
      text: '从第一笔拖拽到第一次点击演示，你会带走一个真正属于自己的页面。',
      fontSize: 14.5,
      fontWeight: 400,
      lineHeight: 1.6,
      color: '#6F7C75',
    }),
    E('land-feature-1', 'feature-card', '特性卡片 · 零代码', 80, 742, 358, 178, {
      icon: 'mousePointer2',
      title: '零代码，人人可设计',
      description: '像搭积木一样拖拽组件，把脑海里的页面直接放到画布上。',
      iconColor: '#2F6B57',
      iconBg: '#E4F0EA',
      fill: '#FFFFFF',
      titleColor: '#162923',
      textColor: '#6F7C75',
      borderColor: '#ECE6D8',
      radius: 22,
      shadow: 'soft',
    }),
    E('land-feature-2', 'feature-card', '特性卡片 · 组件库', 461, 742, 358, 178, {
      icon: 'blocks',
      title: '有温度的组件库',
      description: '从进度环、课程表到营销卡片，一套组件覆盖完整页面场景。',
      iconColor: '#B56A2A',
      iconBg: '#FBEBDD',
      fill: '#FFFFFF',
      titleColor: '#162923',
      textColor: '#6F7C75',
      borderColor: '#ECE6D8',
      radius: 22,
      shadow: 'soft',
    }),
    E('land-feature-3', 'feature-card', '特性卡片 · 可点击原型', 842, 742, 358, 178, {
      icon: 'workflow',
      title: '从灵感到可点击原型',
      description: '为元素添加跳转与提示，一键演示，让想法被真实体验。',
      iconColor: '#3D6FE8',
      iconBg: '#E7EEFF',
      fill: '#FFFFFF',
      titleColor: '#162923',
      textColor: '#6F7C75',
      borderColor: '#ECE6D8',
      radius: 22,
      shadow: 'soft',
    }),
    E('land-footer-line', 'divider', '页脚分隔线', 80, 950, 1120, 2, { color: 'rgba(30,43,39,.10)', thickness: 1, lineStyle: 'solid' }),
    E('land-footer-left', 'text', '页脚版权', 80, 966, 620, 18, {
      text: '© 2026 新芽设计节  ·  由万维画布提供页面设计支持',
      fontSize: 11.5,
      fontWeight: 400,
      lineHeight: 1.4,
      letterSpacing: 0.2,
      color: '#8A938C',
    }),
    E('land-footer-right', 'text', '页脚标语', 860, 966, 340, 18, {
      text: '以设计，连接每一个好点子',
      fontSize: 11.5,
      fontWeight: 500,
      lineHeight: 1.4,
      letterSpacing: 0.4,
      color: '#8A938C',
      align: 'right',
    }),
  ]
  return {
    id: 'page-landing',
    name: '设计节首页',
    device: 'desktop',
    width: 1280,
    height: 1000,
    radius: 24,
    background: LANDING_BG,
    elements,
  }
}

/* ======================================================================== */
/*                 四、PULSE 燃动 · 夜间训练 App（暗色霓虹风）                  */
/* ======================================================================== */

const PULSE_BG =
  'radial-gradient(90% 50% at 92% -4%, rgba(124,108,255,.42) 0%, rgba(124,108,255,0) 60%), radial-gradient(70% 40% at 0% 30%, rgba(94,234,212,.12) 0%, rgba(94,234,212,0) 62%), radial-gradient(70% 40% at 100% 100%, rgba(255,94,168,.20) 0%, rgba(255,94,168,0) 62%), linear-gradient(180deg,#0B0E20 0%,#10142B 55%,#0C0F24 100%)'

function pulsePage(): DesignPage {
  const elements: DesignElement[] = [
    E('pulse-glow-a', 'ellipse', '霓虹氛围光 · 紫', 254, 20, 190, 190, {
      fill: 'radial-gradient(circle,rgba(124,108,255,.34) 0%,rgba(124,108,255,0) 68%)',
    }),
    E('pulse-glow-b', 'ellipse', '霓虹氛围光 · 青', -96, 420, 250, 250, {
      fill: 'radial-gradient(circle,rgba(94,234,212,.13) 0%,rgba(94,234,212,0) 68%)',
    }),
    E('pulse-status', 'status-bar', '手机状态栏', 0, 0, 390, 44, { time: '19:30', theme: 'light' }),
    E('pulse-avatar', 'avatar', '用户头像', 20, 56, 42, 42, {
      initials: '南',
      fill: 'linear-gradient(145deg,#8E7CFF,#5646D8)',
      color: '#FFFFFF',
      fontSize: 15.5,
      radius: 999,
      borderColor: 'rgba(255,255,255,.2)',
      borderWidth: 1.5,
    }),
    E('pulse-greeting', 'text', '问候语', 74, 56, 220, 17, {
      text: '晚上好，振南',
      fontSize: 11.5,
      fontWeight: 500,
      lineHeight: 1.4,
      letterSpacing: 0.3,
      color: '#9BA3C7',
    }),
    E('pulse-title', 'text', '页面主标题', 74, 73, 250, 28, {
      text: '今晚，练点什么？',
      fontSize: 19.5,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.3,
      color: '#F4F3FF',
    }),
    E('pulse-bell-bg', 'rectangle', '通知按钮底', 332, 56, 40, 40, {
      fill: '#1D2246',
      radius: 14,
      borderColor: '#2E3563',
      borderWidth: 1,
      shadow: 'none',
    }),
    E('pulse-bell', 'icon', '通知铃铛', 342, 66, 20, 20, { name: 'bell', color: '#F4F3FF', strokeWidth: 1.8 }),
    E('pulse-bell-dot', 'ellipse', '未读提示点', 359, 63, 8, 8, { fill: '#5EEAD4', borderColor: '#151937', borderWidth: 1.5 }),

    E('pulse-hero-bg', 'rectangle', '今日推荐主卡', 20, 114, 350, 198, {
      fill: 'linear-gradient(138deg,#6C5CE7 0%,#8357FF 36%,#C64DC9 72%,#FF6A8E 100%)',
      radius: 28,
      borderWidth: 0,
      shadow: 'none',
    }),
    E('pulse-hero-ring', 'ellipse', '装饰 · 透光环', 250, 112, 138, 138, { fill: 'rgba(255,255,255,.09)' }),
    E('pulse-hero-blob', 'ellipse', '装饰 · 柔光球', 294, 212, 84, 84, { fill: 'rgba(255,255,255,.10)' }),
    E('pulse-hero-zap', 'icon', '装饰 · 闪电', 306, 156, 42, 42, { name: 'zap', color: 'rgba(255,255,255,.24)', strokeWidth: 1.5 }),
    E('pulse-hero-tag', 'tag', '推荐标签', 42, 136, 134, 26, {
      text: '今日推荐 · HIIT',
      fill: 'rgba(255,255,255,.17)',
      color: '#FFFFFF',
      radius: 999,
      fontSize: 10.5,
      fontWeight: 600,
      paddingX: 10,
      borderColor: 'rgba(255,255,255,.24)',
      borderWidth: 1,
    }),
    E('pulse-hero-title', 'text', '课程大标题', 42, 171, 280, 40, {
      text: '全身燃脂挑战',
      fontSize: 28,
      fontWeight: 800,
      lineHeight: 1.35,
      letterSpacing: 0.6,
      color: '#FFFFFF',
    }),
    E('pulse-hero-sub', 'text', '课程信息', 42, 217, 280, 18, {
      text: '12 个动作 · 24 分钟 · 约 320 千卡',
      fontSize: 11.8,
      fontWeight: 500,
      lineHeight: 1.4,
      letterSpacing: 0.2,
      color: 'rgba(255,255,255,.84)',
    }),
    E(
      'pulse-start',
      'button',
      '开始训练按钮',
      42,
      252,
      124,
      40,
      {
        label: '开始训练',
        icon: 'play',
        iconPosition: 'left',
        fill: '#FFFFFF',
        color: '#3D2A9C',
        radius: 999,
        shadow: 'lift',
        fontSize: 12.5,
        fontWeight: 700,
        letterSpacing: 0.3,
        borderWidth: 0,
      },
      { interaction: { action: 'toast', message: '已开始「全身燃脂挑战」· 先来 30 秒开合跳热身吧' } },
    ),
    E('pulse-hero-hint', 'text', '课程难度', 178, 262, 140, 20, {
      text: '中级 · 无需器械',
      fontSize: 10.8,
      fontWeight: 500,
      lineHeight: 1.5,
      letterSpacing: 0.2,
      color: 'rgba(255,255,255,.78)',
    }),

    E('pulse-stat-kcal', 'stat-card', '指标卡 · 今日消耗', 20, 326, 169, 110, {
      label: '今日消耗',
      value: '486',
      suffix: '千卡',
      trend: '+12%',
      trendUp: true,
      showTrend: true,
      accent: '#5EEAD4',
      fill: '#151937',
      textColor: '#F4F3FF',
      mutedColor: '#9BA3C7',
      positiveColor: '#5EEAD4',
      negativeColor: '#FF7A93',
      borderColor: '#2E3563',
      radius: 21,
      shadow: 'none',
    }, { fx: 'glass', fxStrength: 0.72 }),
    E('pulse-stat-time', 'stat-card', '指标卡 · 训练时长', 201, 326, 169, 110, {
      label: '训练时长',
      value: '42',
      suffix: '分钟',
      trend: '+8%',
      trendUp: true,
      showTrend: true,
      accent: '#9B8CFF',
      fill: '#151937',
      textColor: '#F4F3FF',
      mutedColor: '#9BA3C7',
      positiveColor: '#5EEAD4',
      negativeColor: '#FF7A93',
      borderColor: '#2E3563',
      radius: 21,
      shadow: 'none',
    }, { fx: 'glass', fxStrength: 0.72 }),

    E('pulse-week-title', 'text', '本周训练标题', 22, 455, 180, 22, {
      text: '本周训练',
      fontSize: 15.5,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.3,
      color: '#F4F3FF',
    }),
    E('pulse-week-link', 'text', '查看计划', 282, 458, 86, 17, {
      text: '查看计划 →',
      fontSize: 10.8,
      fontWeight: 600,
      lineHeight: 1.5,
      color: '#5EEAD4',
      align: 'right',
    }),
    E('pulse-week-card', 'rectangle', '本周进度卡片底', 20, 488, 350, 144, {
      fill: '#151937',
      radius: 24,
      borderColor: '#2E3563',
      borderWidth: 1,
      shadow: 'none',
    }, { fx: 'glass', fxStrength: 0.78 }),
    E('pulse-week-ring', 'progress-ring', '周目标进度环', 38, 516, 86, 86, {
      value: 72,
      label: '周目标',
      ringColor: '#5EEAD4',
      trackColor: '#252B52',
      thickness: 8.5,
      fontSize: 21,
      labelSize: 9.5,
      centerColor: '#F4F3FF',
      labelColor: '#9BA3C7',
    }),
    E('pulse-week-main', 'text', '周进度说明', 146, 517, 212, 23, {
      text: '已完成 5 / 7 次训练',
      fontSize: 15,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.2,
      color: '#F4F3FF',
    }),
    E('pulse-week-note', 'text', '周进度寄语', 146, 545, 212, 17, {
      text: '再练 2 次，解锁「耐力新星」',
      fontSize: 11.2,
      fontWeight: 400,
      lineHeight: 1.45,
      color: '#9BA3C7',
    }),
    E('pulse-week-bar', 'progress-bar', '周进度条', 146, 575, 202, 6, {
      value: 72,
      fill: 'linear-gradient(90deg,#5EEAD4 0%,#7C6CFF 100%)',
      track: '#252B52',
      radius: 8,
    }),
    E('pulse-week-foot', 'text', '本周消耗', 146, 591, 204, 16, {
      text: '本周已消耗 2,180 千卡',
      fontSize: 10.3,
      fontWeight: 500,
      lineHeight: 1.4,
      color: '#7681A8',
    }),

    E('pulse-rec-title', 'text', '推荐区标题', 22, 649, 180, 22, {
      text: '为你推荐',
      fontSize: 15.5,
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: 0.3,
      color: '#F4F3FF',
    }),
    E('pulse-rec-link', 'text', '全部训练', 282, 652, 86, 17, {
      text: '全部训练 →',
      fontSize: 10.8,
      fontWeight: 600,
      lineHeight: 1.5,
      color: '#9BA3C7',
      align: 'right',
    }),
    E(
      'pulse-rec-core',
      'entry-row',
      '推荐训练 · 核心力量',
      20,
      682,
      350,
      58,
      {
        icon: 'zap',
        title: '核心力量 · 15 分钟',
        subtitle: '无需器械 · 中级 · 约 120 千卡',
        iconColor: '#5EEAD4',
        iconBg: '#1B3B49',
        fill: '#151937',
        textColor: '#F4F3FF',
        mutedColor: '#9BA3C7',
        arrowColor: '#6B7396',
        borderColor: '#2E3563',
        radius: 18,
        shadow: 'none',
        showArrow: true,
      },
      { fx: 'glass', fxStrength: 0.66, interaction: { action: 'toast', message: '已加入今日计划：核心力量 · 15 分钟' } },
    ),
    E(
      'pulse-rec-stretch',
      'entry-row',
      '推荐训练 · 睡前拉伸',
      20,
      748,
      350,
      58,
      {
        icon: 'leaf',
        title: '睡前拉伸 · 10 分钟',
        subtitle: '舒缓放松 · 初级 · 约 45 千卡',
        iconColor: '#F7C86A',
        iconBg: '#352D4C',
        fill: '#151937',
        textColor: '#F4F3FF',
        mutedColor: '#9BA3C7',
        arrowColor: '#6B7396',
        borderColor: '#2E3563',
        radius: 18,
        shadow: 'none',
        showArrow: true,
      },
      { fx: 'glass', fxStrength: 0.66, interaction: { action: 'toast', message: '今晚睡前，给自己 10 分钟的放松时间' } },
    ),
    E('pulse-tabbar', 'tabbar', '底部胶囊导航', 14, 822, 362, 64, {
      labels: '首页,训练,数据,我的',
      icons: 'home,zap,target,circleUser',
      activeIndex: 0,
      fill: 'rgba(21,25,55,.9)',
      activeColor: '#5EEAD4',
      inactiveColor: '#7F88AE',
      borderColor: 'rgba(255,255,255,.09)',
      radius: 999,
      shadow: 'lift',
      fontSize: 10.5,
      showLabels: true,
    }, { fx: 'liquid', fxStrength: 0.86 }),
  ]
  return {
    id: 'page-pulse',
    name: '燃动首页',
    device: 'mobile',
    width: 390,
    height: 900,
    radius: 36,
    themeId: 'midnight',
    background: PULSE_BG,
    elements,
  }
}

/* ======================================================================== */
/*                              模板注册表                                   */
/* ======================================================================== */

function blankPage(id: string, name: string, device: DesignPage['device'], width: number, height: number, radius: number): DesignPage {
  return { id, name, device, width, height, radius, themeId: 'wanwei', background: '#F8F6EF', elements: [] }
}

export const TEMPLATES: ProjectTemplate[] = [
  {
    id: 'wanwei-mobile',
    name: '万维课程表 · 移动端体验',
    description: '从课程首页到详情页的可点击原型，含进度卡片、四色课程卡与胶囊底栏。',
    category: '万维 UI',
    accent: '#2F6B57',
    pages: [homePage(), detailPage()],
    coverPageId: 'page-home',
  },
  {
    id: 'login-paper',
    name: '极简纸感登录页',
    description: '宣纸肌理、朦胧光影与表单控件，一套完整可交互的移动端登录流程。',
    category: '表单',
    accent: '#C78048',
    pages: [loginPage()],
    coverPageId: 'page-login',
  },
  {
    id: 'pulse-night',
    name: 'PULSE 燃动 · 训练 App',
    description: '完全不同的暗色霓虹风：电光紫、冰川青与液态玻璃，证明同一张画布也能设计运动健康类 App。',
    category: '应用界面',
    accent: '#6C5CE7',
    pages: [pulsePage()],
    coverPageId: 'page-pulse',
  },
  {
    id: 'xinya-festival',
    name: '新芽设计节 · 落地页',
    description: '深林绿主视觉配奶油纸底，展示导航、营销横幅、数据卡与三栏卖点。',
    category: '营销落地',
    accent: '#B8752F',
    pages: [landingPage()],
    coverPageId: 'page-landing',
  },
]

export const BLANK_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'blank-mobile',
    name: '空白手机画板',
    description: '390 × 844，适合 App 页面、H5 与小程序原型。',
    category: '空白画板',
    accent: '#2F6B57',
    pages: [blankPage('page-blank-mobile', '新页面', 'mobile', 390, 844, 36)],
  },
  {
    id: 'blank-tablet',
    name: '空白平板画板',
    description: '768 × 1024，适合平板端应用与竖版阅读页面。',
    category: '空白画板',
    accent: '#6A4BD6',
    pages: [blankPage('page-blank-tablet', '新页面', 'tablet', 768, 1024, 28)],
  },
  {
    id: 'blank-desktop',
    name: '空白桌面画板',
    description: '1280 × 900，适合官网、落地页与后台工作台。',
    category: '空白画板',
    accent: '#3D7DFF',
    pages: [blankPage('page-blank-desktop', '新页面', 'desktop', 1280, 900, 20)],
  },
]

export const ALL_TEMPLATES: ProjectTemplate[] = [...TEMPLATES, ...BLANK_TEMPLATES]

export function getTemplate(id: string): ProjectTemplate {
  return ALL_TEMPLATES.find((t) => t.id === id) || TEMPLATES[0]
}

/** 从模板实例化一个全新项目（深拷贝，互不影响） */
export function createProjectFromTemplate(templateId: string, projectName?: string): DesignProject {
  const tpl = getTemplate(templateId)
  const now = Date.now()
  const pages = cloneData(tpl.pages)
  if (tpl.category === '空白画板' && projectName) {
    pages[0].name = projectName
  }
  return {
    id: newId('prj'),
    name: projectName || tpl.name,
    description: tpl.description,
    templateId: tpl.id,
    createdAt: now,
    updatedAt: now,
    pages,
  }
}

/** 复制页面：重新分配页面与元素 id；页面内对自身的跳转改为指向副本 */
export function duplicatePage(page: DesignPage, newName?: string): DesignPage {
  const copy = cloneData(page)
  const oldPageId = copy.id
  const newPageId = newId('page')
  const idMap = new Map<string, string>()
  copy.id = newPageId
  copy.name = newName || `${copy.name} 副本`
  for (const el of copy.elements) {
    const nid = newId('el')
    idMap.set(el.id, nid)
    el.id = nid
  }
  for (const el of copy.elements) {
    if (el.interaction?.action === 'navigate' && el.interaction.pageId === oldPageId) {
      el.interaction.pageId = newPageId
    }
    if (el.interaction?.action === 'toggleVisibility' && el.interaction.targetId) {
      el.interaction.targetId = idMap.get(el.interaction.targetId) || el.interaction.targetId
    }
  }
  return copy
}

/** 首次启动时写入的示例项目 */
export function seedProject(): DesignProject {
  return createProjectFromTemplate('wanwei-mobile', '万维课程表 · 移动端体验')
}
