import { themeProps } from '../themes'
import type { MaterialDef } from '../types'
import { baseMaterials } from './base'
import { formMaterials } from './forms'
import { marketingMaterials } from './marketing'
import { wanweiMaterials } from './wanwei'

/**
 * 物料注册表 —— 整个低代码平台唯一的组件真相源。
 * 左侧组件库、画布渲染、属性面板、导出 HTML 全部由这份清单自动派生。
 */
export const MATERIALS: MaterialDef[] = [...wanweiMaterials, ...baseMaterials, ...formMaterials, ...marketingMaterials]

export const MATERIAL_MAP: Record<string, MaterialDef> = Object.fromEntries(MATERIALS.map((m) => [m.type, m]))

export const MATERIAL_GROUPS = ['万维 UI', '基础元素', '表单控件', '营销版式'] as const

export function getMaterial(type: string): MaterialDef {
  return MATERIAL_MAP[type] || MATERIAL_MAP.rectangle
}

/** 生成新元素默认属性（深拷贝）；传入 themeId 时自动换成该主题的材质，新拖入的组件也保持整体风格 */
export function defaultPropsFor(type: string, themeId?: string): Record<string, any> {
  const raw = cloneData(getMaterial(type).createProps())
  if (themeId && themeId !== 'wanwei') return themeProps(type, raw, themeId)
  return raw
}

export function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value))
}

export function searchMaterials(query: string): MaterialDef[] {
  const q = query.trim().toLowerCase()
  if (!q) return MATERIALS
  return MATERIALS.filter((m) => {
    const hay = [m.label, m.type, m.group, m.description || '', ...(m.keywords || [])].join(' ').toLowerCase()
    return hay.includes(q)
  })
}

/** 属性面板里的文案：来自物料 icon 元数据，不额外维护字典 */
export function materialLabel(type: string): string {
  return getMaterial(type).label
}
