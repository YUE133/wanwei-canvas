import type { CSSProperties, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

/* -------------------------------------------------------------------------- */
/*                             低代码页面 DSL 类型                              */
/* -------------------------------------------------------------------------- */

export type DeviceKind = 'mobile' | 'tablet' | 'desktop' | 'custom'

/** 元素交互：全部用声明式 JSON 描述，原型播放器与 HTML 导出共用同一份数据 */
export type InteractionAction =
  | 'none'
  | 'navigate'
  | 'toast'
  | 'url'
  | 'toggleVisibility'
  | 'openOverlay'
  | 'closeOverlay'
  | 'setVariable'
  | 'toggleVariable'

export type InteractionTrigger = 'click' | 'doubleClick' | 'hover' | 'longPress'
export type TransitionKind = 'none' | 'fade' | 'slideLeft' | 'slideRight' | 'slideUp' | 'zoom' | 'flip'
export type OverlayMode = 'modal' | 'drawerRight' | 'drawerLeft' | 'drawerBottom'
export type VariableType = 'text' | 'number' | 'boolean'
export type ConditionOp = 'eq' | 'neq' | 'gt' | 'lt' | 'contains' | 'truthy' | 'falsy'

export interface VariableDef {
  id: string
  name: string
  type: VariableType
  initial: string | number | boolean
}

export interface InteractionCondition {
  variableId: string
  op: ConditionOp
  /** 与变量比较的值（文本形式，原型/导出运行时按变量类型转换） */
  value?: string
}

export interface Interaction {
  action: InteractionAction
  /** 触发方式，缺省为单击（兼容第一季数据） */
  trigger?: InteractionTrigger
  /** navigate：目标页面 id */
  pageId?: string
  /** toast / url 使用的内容 */
  message?: string
  url?: string
  /** toggleVisibility / openOverlay：目标图层 id */
  targetId?: string
  /** navigate：页面转场 */
  transition?: TransitionKind
  /** 转场时长（毫秒） */
  duration?: number
  /** openOverlay：弹窗 / 抽屉形态与出现位置 */
  overlayMode?: OverlayMode
  /** setVariable / toggleVariable：目标变量 */
  variableId?: string
  /** setVariable：要写入的值（文本形式，运行时按变量类型转换） */
  value?: string
  /** 可选执行条件：条件不满足时这次交互不产生任何效果 */
  condition?: InteractionCondition
}

/** 纵向 / 横向自动堆叠容器的配置 */
export interface AutoLayoutDef {
  direction: 'vertical' | 'horizontal'
  /** 子项间距 px */
  gap: number
  /** 四向内边距，顺序 上 / 右 / 下 / 左 */
  padding: [number, number, number, number]
  /** 主轴对齐（容器尺寸大于内容时生效） */
  justify: 'start' | 'center' | 'end' | 'spaceBetween'
  /** 交叉轴对齐；stretch 会把子项在交叉轴方向拉到容器尺寸 */
  align: 'start' | 'center' | 'end' | 'stretch'
  /** 是否由布局器自动计算容器宽高（默认 true） */
  hug: boolean
}

/** 子元素相对父容器的约束：父容器被拉伸时如何响应 */
export interface ElementConstraints {
  h: 'left' | 'right' | 'leftRight' | 'center' | 'scale'
  v: 'top' | 'bottom' | 'topBottom' | 'center' | 'scale'
}

/** 组件变体：保存一份相对于母版的完整属性 / 视效 / 高级样式快照 */
export interface ComponentVariant {
  id: string
  name: string
  props: Record<string, any>
  fx?: string
  fxStrength?: number
  visual?: ElementVisual
}

/** 项目内的用户组件（母版是画布中的真实元素，定义里保存其快照） */
export interface ComponentDef {
  id: string
  name: string
  description?: string
  /** 原始母版所在页面与元素 id，用于「定位母版」 */
  masterPageId: string
  masterElementId: string
  /** 母版快照，原型 / 组件库 / 导出都读取它 */
  master: DesignElement
  /** 若母版是编组/自动布局容器：其子树的相对坐标快照（相对母版左上角） */
  children?: DesignElement[]
  variants: ComponentVariant[]
  createdAt: number
}

/** 单个元素的几何信息（flat layout，坐标相对画板左上角） */
export interface ElementGeometry {
  x: number
  y: number
  w: number
  h: number
  rotation: number
  opacity: number
}

export type ShadowPresetId = 'soft' | 'float' | 'crisp' | 'hard' | 'neon' | 'gold' | 'inner' | 'glass'

/**
 * 元素级高级样式覆盖（样式工坊）。
 * 与物料自带的 props、整套主题、单项视效相互独立：只想调一个元素时用它，
 * 不需要改动物料定义，也不会污染同类型的其他元素。全部可选，缺省即跟随原物料。
 */
export interface ElementVisual {
  /** 自定义填充：任意 CSS 颜色或渐变，例如 #fff / linear-gradient(...) */
  fill?: string
  /** 覆盖主文字颜色 */
  textColor?: string
  /** 覆盖圆角（优先于物料自身圆角） */
  radius?: number
  /** 四角独立圆角（左上 / 右上 / 右下 / 左下），设置后优先生效 */
  cornerRadii?: [number, number, number, number]
  borderWidth?: number
  borderStyle?: 'solid' | 'dashed' | 'dotted' | 'double'
  borderColor?: string
  /** 阴影配方 id，实际 CSS 在 lowcode/visual.ts */
  shadow?: ShadowPresetId
  /** 滤镜：直接给外层加 CSS filter，1 为原始值 */
  brightness?: number
  contrast?: number
  saturate?: number
  grayscale?: number
  blur?: number
  hueRotate?: number
  /** 几何变形：与已有旋转组合，不动 x/y/w/h 数据 */
  skewX?: number
  skewY?: number
  scale?: number
  /** 背景模糊（px），让元素背后的内容被磨砂 */
  backdropBlur?: number
  /** 图层混合模式 */
  blend?: 'normal' | 'multiply' | 'screen' | 'overlay' | 'soft-light' | 'luminosity'
  /** 字距（em） */
  letterSpacing?: number
}

export interface DesignElement extends ElementGeometry {
  id: string
  /** 物料类型，对应低代码注册表 materialRegistry 的 key */
  type: string
  /** 图层面板显示的名称 */
  name: string
  /** 由物料清单定义的内容 + 样式属性，属性面板据此自动生成 */
  props: Record<string, any>
  /** 单个元素叠加的 UI 视效 id（见 effects.ts） */
  fx?: string
  /** 视效强度 0–1.5 */
  fxStrength?: number
  /** 样式工坊：元素级高级样式覆盖（填充、描边、滤镜、阴影等） */
  visual?: ElementVisual
  /** 所属编组 / 自动布局容器的元素 id；顶层元素不填 */
  parentId?: string
  /** 作为容器时的自动布局配置 */
  layout?: AutoLayoutDef
  /** 相对父容器的约束（父容器被拉伸时生效） */
  constraints?: ElementConstraints
  /** 组件母版 / 实例标记。母版仍保留原始物料 type；实例渲染时合并母版、变体与本地覆盖 */
  componentId?: string
  isMaster?: boolean
  /** 组件实例选中的变体 id；不填使用母版默认形态 */
  variantId?: string
  /** 数据绑定：把某个文本类属性绑定到项目变量，例如 { text: 'var_x' } */
  bindings?: Record<string, string>
  locked?: boolean
  hidden?: boolean
  interaction?: Interaction
}

export interface DesignPage {
  id: string
  name: string
  device: DeviceKind
  width: number
  height: number
  /** 画板底色，可填纯色 / 渐变 */
  background: string
  /** 画板圆角 */
  radius: number
  /** 本页使用的风格主题包 id；不填时按万维原生「松间纸感」处理 */
  themeId?: string
  elements: DesignElement[]
}

export interface DesignProject {
  id: string
  name: string
  description?: string
  templateId?: string
  createdAt: number
  updatedAt: number
  pages: DesignPage[]
  /** 用户创建的组件库（母版快照 + 变体） */
  components?: ComponentDef[]
  /** 原型变量 */
  variables?: VariableDef[]
}

/* -------------------------------------------------------------------------- */
/*                          物料清单（低代码配置）的类型                         */
/* -------------------------------------------------------------------------- */

export interface ControlOption {
  label: string
  value: string | number
}

export interface ControlDef {
  /** 属性名，写入 element.props[key] */
  key: string
  label: string
  kind:
    | 'text'
    | 'textarea'
    | 'number'
    | 'slider'
    | 'color'
    | 'select'
    | 'segmented'
    | 'toggle'
    | 'icon'
    | 'image'
  /** 属性面板里的分组名，不填则归入「内容」 */
  group?: string
  options?: ControlOption[]
  min?: number
  max?: number
  step?: number
  suffix?: string
  placeholder?: string
  hint?: string
  /** 条件显示：按当前 props 判断 */
  when?: (props: Record<string, any>) => boolean
  /** 图标选择器是否允许选择「无」 */
  allowNone?: boolean
}

export interface RenderContext {
  element: DesignElement
  mode: 'design' | 'prototype' | 'export'
}

export interface MaterialDef {
  type: string
  label: string
  /** 组件库分组 */
  group: string
  /** 组件库图标 */
  icon: LucideIcon
  /** 搜索结果用的关键词 */
  keywords?: string[]
  description?: string
  defaultSize: { w: number; h: number }
  /** 新建元素时的默认属性，属性面板的所有可编辑项都必须在这里有初值 */
  createProps: () => Record<string, any>
  /** 属性面板 Schema：新增控件只改这里，不写任何表单代码 */
  controls: ControlDef[]
  /** 为该物料提供视效外壳的圆角，默认跟随 props.radius */
  radiusOf?: (props: Record<string, any>) => string | number
  render: (props: Record<string, any>, ctx: RenderContext) => ReactNode
}

export type PageTemplate = Omit<DesignPage, 'id'>

export interface ProjectTemplate {
  id: string
  name: string
  description: string
  category: '万维 UI' | '应用界面' | '营销落地' | '表单' | '空白画板'
  accent: string
  /** 'new' 表示新建时由模板工厂返回完整页面；其余为内置示例项目 */
  pages: DesignPage[]
  /** 画廊封面取哪一页 */
  coverPageId?: string
}

export type CSSVarStyle = CSSProperties & Record<`--${string}`, string | number>
