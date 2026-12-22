import type { DesignElement, InteractionCondition, VariableDef } from './types'

/** 原型运行时（只读纯函数）：变量初始化、类型转换、条件求值、{{变量}} 插值 */

export type RuntimeVars = Record<string, string | number | boolean>

export function initialVariables(defs: VariableDef[] = []): RuntimeVars {
  const out: RuntimeVars = {}
  for (const d of defs) out[d.id] = d.type === 'number' ? Number(d.initial) || 0 : d.type === 'boolean' ? d.initial === true || String(d.initial) === 'true' : String(d.initial ?? '')
  return out
}

export function coerceVariable(def: VariableDef | undefined, raw: unknown): string | number | boolean {
  if (!def) return String(raw ?? '')
  if (def.type === 'number') return Number(raw) || 0
  if (def.type === 'boolean') return raw === true || raw === 'true' || raw === 1 || raw === '1'
  return String(raw ?? '')
}

export function toggleVariableValue(def: VariableDef | undefined, cur: unknown): string | number | boolean {
  if (!def) return !cur
  if (def.type === 'boolean') return !(cur === true || cur === 'true')
  if (def.type === 'number') return cur ? 0 : 1
  return cur ? '' : '已开启'
}

export function evalCondition(cond: InteractionCondition | undefined, vars: RuntimeVars, defs: VariableDef[] = []): boolean {
  if (!cond) return true
  const def = defs.find((d) => d.id === cond.variableId)
  const actual = vars[cond.variableId]
  if (cond.op === 'truthy') return def?.type === 'boolean' ? !!actual : def?.type === 'number' ? Number(actual) !== 0 : String(actual ?? '').trim() !== ''
  if (cond.op === 'falsy') return def?.type === 'boolean' ? !actual : def?.type === 'number' ? Number(actual) === 0 : String(actual ?? '').trim() === ''
  if (def?.type === 'number' || def?.type === 'boolean') {
    const a = coerceVariable(def, actual) as number | boolean
    const b = coerceVariable(def, cond.value) as number | boolean
    if (cond.op === 'eq') return a === b
    if (cond.op === 'neq') return a !== b
    if (cond.op === 'gt') return Number(a) > Number(b)
    if (cond.op === 'lt') return Number(a) < Number(b)
    return String(a).includes(String(b))
  }
  const a = String(actual ?? '')
  const b = String(cond.value ?? '')
  if (cond.op === 'eq') return a === b
  if (cond.op === 'neq') return a !== b
  if (cond.op === 'gt') return Number(a) > Number(b)
  if (cond.op === 'lt') return Number(a) < Number(b)
  return a.includes(b)
}

export function formatVariable(v: string | number | boolean | undefined): string {
  if (v === undefined) return ''
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  return String(v)
}

/** 把 {{变量名}} 插值替换为运行值 */
export function interpolateText(text: string, vars: RuntimeVars, defs: VariableDef[] = []): string {
  if (!text || !text.includes('{{')) return text
  return text.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (m, name) => {
    const def = defs.find((d) => d.name === name || d.id === name)
    if (!def) return m
    return formatVariable(vars[def.id])
  })
}

/** 为元素生成运行时的有效 props（文本绑定 + 插值），不修改工程数据 */
export function resolveRuntimeElement(el: DesignElement, vars: RuntimeVars, defs: VariableDef[] = []): DesignElement {
  let props = el.props
  let changed = false
  const bindings = el.bindings
  if (bindings) {
    for (const [key, varId] of Object.entries(bindings)) {
      if (typeof props?.[key] === 'string' || key === 'text') {
        if (!changed) { props = { ...el.props }; changed = true }
        props[key] = formatVariable(vars[varId])
      }
    }
  }
  if (props && typeof props.text === 'string' && props.text.includes('{{')) {
    const next = interpolateText(props.text, vars, defs)
    if (next !== props.text) { if (!changed) { props = { ...el.props }; changed = true } props.text = next }
  }
  return changed ? { ...el, props } : el
}
