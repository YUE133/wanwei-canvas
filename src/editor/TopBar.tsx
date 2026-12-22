import {
  ChevronDown,
  ChevronRight,
  Cloud as CloudCheck,
  CloudOff,
  Code2,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  PenLine,
  Play,
  Redo2,
  Undo2,
  Upload,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { downloadProjectHtml, downloadProjectJson } from '../lowcode/exporter'
import { useCurrentProject, useDesignStore } from '../store/useDesignStore'
import { BrandMark } from './BrandMark'

function hhmm(t: number) {
  const d = new Date(t)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

interface Props {
  onRequestPng: () => void
  pngBusy: boolean
}

export function TopBar({ onRequestPng, pngBusy }: Props) {
  const project = useCurrentProject()
  const mode = useDesignStore((s) => s.mode)
  const past = useDesignStore((s) => s.past)
  const future = useDesignStore((s) => s.future)
  const saveState = useDesignStore((s) => s.saveState)
  const savedAt = useDesignStore((s) => s.savedAt)
  const [menuOpen, setMenuOpen] = useState(false)
  const [draftName, setDraftName] = useState(project?.name || '')
  const menuRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setDraftName(project?.name || '')
  }, [project?.id, project?.name])

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menuOpen])

  if (!project) return <header className="topbar" />

  const st = useDesignStore.getState()
  const commitName = () => {
    const clean = draftName.trim()
    if (!clean) {
      setDraftName(project.name)
      return
    }
    if (clean !== project.name) st.renameProject(project.id, clean)
  }

  const importFile = async (file?: File) => {
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      const res = st.importProject(data)
      if (res.ok) st.notify('项目已导入并打开，欢迎继续设计', 'success')
      else st.notify(res.error || '导入失败', 'error')
    } catch {
      st.notify('无法解析这个文件，请选择万维画布导出的 .json 项目文件', 'error')
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="brand-btn" onClick={() => st.setView('workspace')} title="返回工作台">
          <BrandMark size={29} />
          <span className="brand-word">万维画布</span>
        </button>
        <span className="topbar-divider" />
        <button className="crumb-workspace" onClick={() => st.setView('workspace')}>
          工作台
        </button>
        <ChevronRight size={13} className="crumb-chev" />
        <input
          className="project-name-input"
          aria-label="项目名称"
          value={draftName}
          spellCheck={false}
          style={{ width: Math.min(320, Math.max(110, draftName.length * 14.5 + 26)) }}
          onChange={(e) => setDraftName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
            if (e.key === 'Escape') {
              setDraftName(project.name)
              ;(e.target as HTMLInputElement).blur()
            }
          }}
        />
        <span className={`save-chip is-${saveState}`}>
          {saveState === 'saved' && (
            <>
              <CloudCheck size={14} />
              已保存 {hhmm(savedAt)}
            </>
          )}
          {saveState === 'saving' && (
            <>
              <LoaderCircle size={14} className="spin" />
              保存中…
            </>
          )}
          {saveState === 'error' && (
            <>
              <CloudOff size={14} />
              保存失败
            </>
          )}
        </span>
      </div>

      <div className="mode-switch" role="tablist" aria-label="工作模式">
        <button role="tab" aria-selected={mode === 'design'} className={mode === 'design' ? 'is-active' : ''} onClick={() => st.setMode('design')}>
          <PenLine size={14} strokeWidth={2} />
          设计
        </button>
        <button role="tab" aria-selected={mode === 'prototype'} className={mode === 'prototype' ? 'is-active' : ''} onClick={() => st.setMode('prototype')}>
          <Play size={13} strokeWidth={2.2} />
          原型
          <i className="mode-live-dot" />
        </button>
      </div>

      <div className="topbar-right">
        <button className="icon-btn" title="撤销（Ctrl+Z）" aria-label="撤销" disabled={!past.length || mode === 'prototype'} onClick={() => st.undo()}>
          <Undo2 size={17} />
        </button>
        <button className="icon-btn" title="重做（Ctrl+Shift+Z）" aria-label="重做" disabled={!future.length || mode === 'prototype'} onClick={() => st.redo()}>
          <Redo2 size={17} />
        </button>
        <span className="topbar-divider is-right" />
        <div className="export-wrap" ref={menuRef}>
          <button className={`export-btn${menuOpen ? ' is-open' : ''}`} onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen}>
            <Upload size={14} strokeWidth={2} style={{ transform: 'rotate(180deg)' }} />
            导出与交付
            <ChevronDown size={13} style={{ transform: menuOpen ? 'rotate(180deg)' : undefined, transition: 'transform .18s' }} />
          </button>
          {menuOpen && (
            <div className="export-menu">
              <div className="export-menu-head">
                <span>交付这件作品</span>
                <i>当前项目 · {project.pages.length} 个页面</i>
              </div>
              <button
                className="export-item"
                disabled={pngBusy}
                onClick={() => {
                  if (pngBusy) return
                  onRequestPng()
                }}
              >
                <span className="export-item-ico is-green">
                  {pngBusy ? <LoaderCircle size={17} className="spin" /> : <ImageIcon size={17} />}
                </span>
                <span>
                  <b>{pngBusy ? '正在生成高清 PNG…' : '导出当前页 PNG'}</b>
                  <i>2× 高清图片，适合分享与评审</i>
                </span>
              </button>
              <button
                className="export-item"
                onClick={() => {
                  setMenuOpen(false)
                  downloadProjectHtml(project)
                  st.notify('独立 HTML 原型已导出，双击即可在浏览器中演示', 'success')
                }}
              >
                <span className="export-item-ico is-blue"><Code2 size={17} /></span>
                <span>
                  <b>导出 HTML 原型</b>
                  <i>单文件、可点击，保留页面跳转与提示</i>
                </span>
              </button>
              <button
                className="export-item"
                onClick={() => {
                  setMenuOpen(false)
                  downloadProjectJson(project)
                  st.notify('项目源文件（JSON）已导出', 'success')
                }}
              >
                <span className="export-item-ico is-amber"><FileText size={17} /></span>
                <span>
                  <b>导出项目 JSON</b>
                  <i>完整低代码 Schema，可备份与二次导入</i>
                </span>
              </button>
              <div className="export-menu-divider" />
              <button
                className="export-item is-import"
                onClick={() => fileRef.current?.click()}
              >
                <span className="export-item-ico is-plain"><Upload size={16} /></span>
                <span>
                  <b>导入项目文件…</b>
                  <i>打开之前导出的 .json 工程</i>
                </span>
              </button>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              importFile(e.target.files?.[0])
              e.target.value = ''
              setMenuOpen(false)
            }}
          />
        </div>
      </div>
    </header>
  )
}
