import { ElementView } from '../lowcode/ElementView'
import { fontStack } from '../lowcode/shared'
import { getTheme } from '../lowcode/themes'
import type { DesignPage } from '../lowcode/types'

interface Props {
  page: DesignPage
  width: number
  height: number
  /** 是否给缩略画板投影（列表小图可关） */
  shadow?: boolean
}

/** 用同一套低代码渲染器生成真实页面缩略图，而不是静态假图 */
export function PageThumbnail({ page, width, height, shadow = true }: Props) {
  const scale = Math.min(width / page.width, height / page.height)
  const w = page.width * scale
  const h = page.height * scale
  return (
    <div className="page-thumb" style={{ width, height }} aria-hidden="true">
      <div
        className="page-thumb-frame"
        style={{
          width: w,
          height: h,
          borderRadius: Math.max(2, page.radius * scale),
          background: page.background,
          boxShadow: shadow ? '0 4px 14px rgba(24,42,35,.16), 0 1px 2px rgba(24,42,35,.10)' : undefined,
        }}
      >
        <div
          data-theme-font={(() => { const f = getTheme(page.themeId).fontFamily || 'sans'; return f !== 'sans' ? f : undefined })()}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: page.width,
            height: page.height,
            transform: `scale(${scale})`,
            transformOrigin: '0 0',
            ...((getTheme(page.themeId).fontFamily || 'sans') !== 'sans' ? { '--lc-theme-font': fontStack(getTheme(page.themeId).fontFamily || 'sans') } : {}),
          } as any}
        >
          {page.elements.map((el) =>
            el.hidden ? null : (
              <div key={el.id} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                <ElementView element={el} mode="export" />
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  )
}
