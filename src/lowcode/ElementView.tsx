import type { CSSProperties, MouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import { effectDef } from './effects'
import { getMaterial } from './materials'
import { componentChildren, getComponent, resolveComponentElement } from './components'
import { composeTransform, composeVisual } from './visual'
import type { CSSVarStyle, DesignElement } from './types'

/** 取元素外壳圆角：让贴纸描边、流光描边等视效贴合组件原本的轮廓 */
export function radiusForElement(element: DesignElement): string | number {
  const def = getMaterial(element.type)
  if (def.radiusOf) return def.radiusOf(element.props)
  const r = Number(element.props?.radius)
  return Number.isFinite(r) ? r : 0
}

interface Props {
  element: DesignElement
  mode: 'design' | 'prototype' | 'export'
  interactive?: boolean
  onClick?: (e: MouseEvent<HTMLDivElement>) => void
  onDoubleClick?: (e: MouseEvent<HTMLDivElement>) => void
  onPointerDown?: (e: ReactPointerEvent<HTMLDivElement>) => void
  onPointerUp?: (e: ReactPointerEvent<HTMLDivElement>) => void
  onPointerEnter?: (e: ReactPointerEvent<HTMLDivElement>) => void
  onPointerLeave?: (e: ReactPointerEvent<HTMLDivElement>) => void
  /** 设计态里画在画布上的样式覆盖（例如搜索定位时的高亮） */
  extraStyle?: CSSProperties
  className?: string
}

/**
 * 低代码渲染器：读取 element.type → 查物料注册表 → 执行 render(props)。
 * 外壳统一负责几何、旋转、透明度与单个元素视效；内部组件只关心自己的内容。
 */
export function ElementView({ element, mode, interactive, onClick, onDoubleClick, onPointerDown, onPointerUp, onPointerEnter, onPointerLeave, extraStyle, className }: Props) {
  // 组件实例：先把母版 + 变体 + 本地覆盖解析成有效元素，再走同一套渲染管线
  const effective = resolveComponentElement(element)
  const def = getMaterial(effective.type)
  const fx = effectDef(effective.fx)
  const hasFx = fx.id !== 'none'
  const radius = radiusForElement(effective)
  const hasAction = !!element.interaction && element.interaction.action !== 'none'
  // 样式工坊：填充/文字/描边/滤镜等 CSS 级覆盖，与上面的物料、视效外壳叠加
  const custom = composeVisual(effective, radius)
  const visualActive = custom.classes.length > 0 || Object.keys(custom.style).length > 0

  const style: CSSVarStyle = {
    position: 'absolute',
    left: element.x,
    top: element.y,
    width: element.w,
    height: element.h,
    transform: composeTransform(element),
    opacity: element.opacity ?? 1,
    borderRadius: custom.radius,
    '--fx-k': element.fxStrength ?? 1,
    ...(extraStyle || {}),
    ...custom.style,
  }

  return (
    <div
      className={[
        'lc-el',
        hasFx ? `fx-${fx.id}` : '',
        interactive && hasAction ? 'is-interactive' : '',
        visualActive ? 'has-visual' : '',
        ...custom.classes,
        className || '',
      ].filter(Boolean).join(' ')}
      data-el-id={element.id}
      data-el-type={effective.type}
      data-component-id={element.componentId || undefined}
      data-component-role={element.componentId ? (element.isMaster ? 'master' : 'instance') : undefined}
      data-bind-var={element.bindings?.text || undefined}
      data-visual={visualActive ? 'custom' : undefined}
      data-interactive={hasAction ? 'true' : undefined}
      style={style}
      onClick={interactive ? onClick : undefined}
      onDoubleClick={onDoubleClick}
      onPointerDown={interactive ? onPointerDown : onPointerDown}
      onPointerUp={onPointerUp}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onDragStart={(e) => e.preventDefault()}
    >
      <div className="lc-content">
        {element.componentId && !element.isMaster && effective.type === 'group' ? (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {componentChildren(getComponent(element.componentId)).filter((l) => !l.hidden).map((layer) => (
              <ElementView key={layer.id} element={{ ...layer, id: `${element.id}::${layer.id}` }} mode={mode} />
            ))}
          </div>
        ) : def.render(effective.props || {}, { element: effective, mode })}
      </div>
    </div>
  )
}
