import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ElementView } from '../lowcode/ElementView'
import { downloadNodeAsPng, safeFilename } from '../lowcode/exporter'
import { fontStack } from '../lowcode/shared'
import { getTheme } from '../lowcode/themes'
import type { DesignPage } from '../lowcode/types'
import { useCurrentPage, useCurrentProject, useDesignStore } from '../store/useDesignStore'
import { CanvasArea } from './CanvasArea'
import { EffectsPanel } from './EffectLibrary'
import { ComponentsPanel } from './ComponentsPanel'
import { Inspector } from './Inspector'
import { LayersPanel } from './LayersPanel'
import { LeftRail } from './LeftRail'
import { LibraryPanel } from './LibraryPanel'
import { PagesPanel } from './PagesPanel'
import { PrototypeStage } from './PrototypeStage'
import { ThemesPanel } from './ThemesPanel'
import { TopBar } from './TopBar'

export function Editor() {
  const project = useCurrentProject()
  const page = useCurrentPage()
  const panel = useDesignStore((s) => s.panel)
  const mode = useDesignStore((s) => s.mode)
  const [pngBusy, setPngBusy] = useState(false)
  const [pngJob, setPngJob] = useState<{ page: DesignPage; name: string } | null>(null)
  const pngRef = useRef<HTMLDivElement>(null)

  /* ------------------------------ 全局快捷键 ------------------------------ */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = useDesignStore.getState()
      if (st.galleryOpen || st.shortcutsOpen) return
      const t = e.target as HTMLElement | null
      const tag = t?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable) return
      const mod = e.ctrlKey || e.metaKey
      const key = e.key.toLowerCase()

      if (mod && key === 's') {
        e.preventDefault()
        st.notify(st.saveState === 'saved' ? '所有更改已自动保存在本机浏览器' : '正在自动保存，请稍候…', 'info')
        return
      }
      if (e.key === 'Escape') {
        if (st.mode === 'prototype') {
          st.setMode('design')
          return
        }
        if (st.selectionScope) {
          // 先退出「组内选择」回到外层编组，再按一次才取消选中
          st.select(st.selectionScope)
          return
        }
        if (st.selectedId) {
          st.select(null)
          return
        }
        return
      }
      if (st.mode === 'prototype') return

      if (mod && key === 'z') {
        e.preventDefault()
        if (e.shiftKey) st.redo()
        else st.undo()
        return
      }
      if (mod && key === 'y') {
        e.preventDefault()
        st.redo()
        return
      }
      if (mod && key === 'c') {
        if (st.selectedId) {
          e.preventDefault()
          st.copySelected()
        }
        return
      }
      if (mod && key === 'v') {
        e.preventDefault()
        st.pasteClipboard()
        return
      }
      if (mod && key === 'd') {
        if (st.selectedId) {
          e.preventDefault()
          st.duplicateSelected()
        }
        return
      }
      if (mod && key === 'g') {
        // Ctrl+G 编组；Ctrl+Shift+G 解除所选编组
        if (e.shiftKey) st.ungroupSelected()
        else st.groupSelected()
        e.preventDefault()
        return
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (st.selectedId) {
          e.preventDefault()
          st.deleteSelected()
        }
        return
      }
      if (e.key.startsWith('Arrow')) {
        const pg = st.projects.find((p) => p.id === st.currentProjectId)?.pages.find((p) => p.id === st.currentPageId)
        const el = pg?.elements.find((x) => x.id === st.selectedId)
        if (!el || el.locked) return
        e.preventDefault()
        const step = e.shiftKey ? 10 : 1
        if (e.key === 'ArrowUp') st.nudgeSelected(0, -step)
        if (e.key === 'ArrowDown') st.nudgeSelected(0, step)
        if (e.key === 'ArrowLeft') st.nudgeSelected(-step, 0)
        if (e.key === 'ArrowRight') st.nudgeSelected(step, 0)
        return
      }
      if (e.shiftKey && e.code === 'Digit1') {
        e.preventDefault()
        st.requestFit()
        return
      }
      if (mod && e.key === '0') {
        e.preventDefault()
        st.setZoom(1)
        return
      }
      if (mod && (e.key === '=' || e.key === '+' || e.code === 'NumpadAdd')) {
        e.preventDefault()
        st.setZoom(st.zoom + 0.1)
        return
      }
      if (mod && (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract')) {
        e.preventDefault()
        st.setZoom(st.zoom - 0.1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  /* ---------------------------- 高清 PNG 导出 ---------------------------- */
  useEffect(() => {
    if (!pngJob) return
    let cancelled = false
    const run = async () => {
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      if (cancelled) return
      try {
        const node = pngRef.current
        if (!node) throw new Error('找不到待导出的画板')
        if (document.fonts?.ready) await document.fonts.ready
        await downloadNodeAsPng(node, `${safeFilename(pngJob.name)}-${safeFilename(pngJob.page.name)}.png`, pngJob.page.device === 'desktop' ? 1.5 : 2)
        if (!cancelled) useDesignStore.getState().notify('高清 PNG 已生成，请查看浏览器下载', 'success')
      } catch (err: any) {
        if (!cancelled) useDesignStore.getState().notify(`PNG 导出失败：${err?.message || '请稍后重试'}`, 'error')
      } finally {
        if (!cancelled) {
          setPngBusy(false)
          setPngJob(null)
        }
      }
    }
    run()
    return () => {
      cancelled = true
    }
  }, [pngJob])

  if (!project || !page) return null

  const requestPng = () => {
    if (!project || !page || pngBusy) return
    setPngBusy(true)
    setPngJob({ page, name: project.name })
  }

  return (
    <div className="app-editor">
      <TopBar onRequestPng={requestPng} pngBusy={pngBusy} />
      {mode === 'design' ? (
        <div className="editor-body">
          <LeftRail />
          <div className="left-panel">
            {panel === 'components' && <LibraryPanel />}
            {panel === 'components-user' && <ComponentsPanel />}
            {panel === 'effects' && <EffectsPanel />}
            {panel === 'themes' && <ThemesPanel />}
            {panel === 'layers' && <LayersPanel />}
            {panel === 'pages' && <PagesPanel />}
          </div>
          <CanvasArea />
          <Inspector />
        </div>
      ) : (
        <PrototypeStage />
      )}

      {pngJob && (
        <div className="png-export-stage" aria-hidden="true">
          <div
            ref={pngRef}
            data-theme-font={(() => { const f = getTheme(pngJob.page.themeId).fontFamily || 'sans'; return f !== 'sans' ? f : undefined })()}
            style={{
              width: pngJob.page.width,
              height: pngJob.page.height,
              background: pngJob.page.background,
              borderRadius: pngJob.page.radius,
              position: 'relative',
              overflow: 'hidden',
              ...(getTheme(pngJob.page.themeId).fontFamily && getTheme(pngJob.page.themeId).fontFamily !== 'sans' ? { '--lc-theme-font': fontStack(getTheme(pngJob.page.themeId).fontFamily!) } : {}),
            } as CSSProperties}
          >
            {pngJob.page.elements.map((el) => (el.hidden ? null : <ElementView key={el.id} element={el} mode="export" />))}
          </div>
        </div>
      )}
    </div>
  )
}
