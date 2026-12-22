import {
  ArrowRight,
  Clock,
  Copy,
  Layers,
  LayoutTemplate,
  MousePointerClick,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { ALL_TEMPLATES, TEMPLATES } from '../lowcode/templates'
import { hexToRgba } from '../lowcode/shared'
import type { DesignPage, DesignProject } from '../lowcode/types'
import { useDesignStore } from '../store/useDesignStore'
import { BrandMark } from './BrandMark'
import { PageThumbnail } from './PageThumbnail'

function formatUpdated(ts: number): string {
  const d = new Date(ts)
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`
  if (d.toDateString() === now.toDateString()) return `今天 ${hm}`
  const y = new Date(now.getTime() - 86400000)
  if (d.toDateString() === y.toDateString()) return `昨天 ${hm}`
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日 ${hm}`
}

function ProjectCover({ page, accent }: { page?: DesignPage; accent: string }) {
  return (
    <div
      className="proj-cover"
      style={{
        background: `radial-gradient(120% 110% at 12% 0%, ${hexToRgba(accent, 0.34)} 0%, rgba(255,255,255,0) 58%), radial-gradient(90% 90% at 100% 100%, rgba(243,193,124,.38) 0%, rgba(255,255,255,0) 62%), linear-gradient(135deg,#EFEEE2 0%,#FAF7EF 100%)`,
      }}
    >
      <span className="proj-cover-dots" />
      {page &&
        (page.device === 'desktop' ? (
          <div className="proj-shot-desktop">
            <PageThumbnail page={page} width={292} height={208} />
          </div>
        ) : (
          <div className="proj-shot-phone">
            <PageThumbnail page={page} width={page.device === 'tablet' ? 236 : 198} height={page.device === 'tablet' ? 304 : 456} />
          </div>
        ))}
    </div>
  )
}

export function Workspace() {
  const projects = useDesignStore((s) => s.projects)
  const [query, setQuery] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<DesignProject | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const st = useDesignStore.getState()

  const filtered = useMemo(() => {
    const sorted = [...projects].sort((a, b) => b.updatedAt - a.updatedAt)
    const q = query.trim().toLowerCase()
    if (!q) return sorted
    return sorted.filter((p) => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q))
  }, [projects, query])

  const importFile = async (file?: File) => {
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      const res = st.importProject(data)
      if (res.ok) {
        st.notify('项目已导入并打开，欢迎继续设计', 'success')
        st.setView('editor')
      } else {
        st.notify(res.error || '导入失败', 'error')
      }
    } catch {
      st.notify('无法解析这个文件，请选择万维画布导出的 .json 项目文件', 'error')
    }
  }

  const heroHome = TEMPLATES[0].pages[0]
  const heroLogin = TEMPLATES[1].pages[0]

  return (
    <div className="workspace">
      <header className="ws-nav">
        <div className="ws-nav-inner">
          <div className="ws-brand">
            <BrandMark size={33} />
            <div className="ws-brand-text">
              <b>万维画布</b>
              <span>WANWEI CANVAS</span>
            </div>
            <i className="ws-version">Studio</i>
          </div>
          <nav className="ws-links">
            <button className="is-active">工作台</button>
            <button onClick={() => st.openGallery()}>模板中心</button>
            <button onClick={() => st.createProject('wanwei-mobile')}>
              新建设计
              <Plus size={13} strokeWidth={2.2} />
            </button>
          </nav>
          <div className="ws-nav-right">
            <span className="ws-local-pill"><ShieldCheck size={14} /> 本地工作区 · 自动保存</span>
            <span className="ws-avatar">岳</span>
          </div>
        </div>
      </header>

      <main className="ws-main">
        <section className="ws-hero">
          <div className="ws-hero-copy">
            <span className="ws-kicker">
              <Sparkles size={14} strokeWidth={2} />
              从万维课程表里生长出来的零代码设计平台
            </span>
            <h1>
              把脑海里的页面，
              <br />
              亲手<span className="ws-title-mark">设计</span>成可以点击的作品。
            </h1>
            <p>
              拖拽组件、调配样式、为单个元素叠加质感，再把页面连成可点击的原型。万维画布把专业设计工具的能力，做成每个人都能上手的低代码画布。
            </p>
            <div className="ws-hero-actions">
              <button className="ws-btn-primary" onClick={() => st.openGallery()}>
                <LayoutTemplate size={17} />
                从模板开始设计
                <ArrowRight size={16} />
              </button>
              <button className="ws-btn-ghost" onClick={() => st.createProject('blank-mobile')}>
                <Plus size={17} />
                新建空白画布
              </button>
            </div>
            <div className="ws-stats">
              <div><b>31</b><span>精选低代码物料</span></div>
              <i />
              <div><b>18</b><span>单元素视效质感</span></div>
              <i />
              <div><b>7</b><span>开箱即用模板</span></div>
              <i />
              <div><b className="is-accent">0</b><span>行代码门槛</span></div>
            </div>
          </div>

          <div className="ws-visual" aria-hidden="true">
            <span className="ws-visual-orb orb-a" />
            <span className="ws-visual-orb orb-b" />
            <span className="ws-visual-grid" />
            <div className="ws-shot ws-shot-main">
              <PageThumbnail page={heroHome} width={216} height={498} />
            </div>
            <div className="ws-shot ws-shot-side">
              <PageThumbnail page={heroLogin} width={196} height={438} />
            </div>
            <div className="ws-float-chip chip-a">
              <span className="ws-chip-ico"><Sparkles size={15} /></span>
              <div><b>液态玻璃</b><i>单元素视效 · 实时预览</i></div>
            </div>
            <div className="ws-float-chip chip-b">
              <span className="ws-chip-ico is-warm"><MousePointerClick size={15} /></span>
              <div><b>可点击原型</b><i>页面跳转 · 零代码</i></div>
            </div>
            <div className="ws-visual-label">
              <span>正在展示</span>
              万维课程表 · 移动端体验
            </div>
          </div>
        </section>

        <section className="ws-projects">
          <div className="ws-section-head">
            <div>
              <span className="ws-section-eyebrow">YOUR WORKS</span>
              <h2>我的项目 <span>{projects.length}</span></h2>
            </div>
            <div className="ws-project-tools">
              <label className="ws-search">
                <Search size={15} />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索我的项目…" aria-label="搜索项目" />
                {query && <button onClick={() => setQuery('')} aria-label="清空搜索"><X size={13} /></button>}
              </label>
              <button className="ws-tool-btn" onClick={() => fileRef.current?.click()}>
                <Upload size={15} />
                导入项目
              </button>
              <button className="ws-tool-btn is-primary" onClick={() => st.openGallery()}>
                <Plus size={16} />
                新建设计
              </button>
            </div>
          </div>

          <div className="proj-grid">
            {filtered.map((p) => {
              const cover = p.pages[0]
              const tpl = ALL_TEMPLATES.find((t) => t.id === p.templateId)
              const accent = tpl?.accent || '#2F6B57'
              return (
                <article
                  key={p.id}
                  className="proj-card"
                  onClick={() => st.openProject(p.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') st.openProject(p.id)
                  }}
                >
                  <div className="proj-cover-wrap">
                    <ProjectCover page={cover} accent={accent} />
                    <span className="proj-tag">{tpl?.category || '我的项目'}</span>
                    <div className="proj-hover-open">
                      打开设计
                      <ArrowRight size={14} />
                    </div>
                    <div className="proj-quick-actions">
                      <button
                        title="创建副本"
                        aria-label="创建项目副本"
                        onClick={(e) => {
                          e.stopPropagation()
                          st.duplicateProject(p.id)
                          st.notify(`已创建「${p.name}」的副本`, 'success')
                        }}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        title="删除项目"
                        aria-label="删除项目"
                        className="is-danger"
                        onClick={(e) => {
                          e.stopPropagation()
                          setDeleteTarget(p)
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="proj-body">
                    <div className="proj-title-row">
                      <h3>{p.name}</h3>
                      <span className="proj-more-dots"><i /><i /><i /></span>
                    </div>
                    <div className="proj-meta">
                      <span><Layers size={13} /> {p.pages.length} 个页面</span>
                      <span><Clock size={13} /> {formatUpdated(p.updatedAt)}</span>
                    </div>
                  </div>
                </article>
              )
            })}

            <button className="proj-new-card" onClick={() => st.openGallery()}>
              <span className="proj-new-plus"><Plus size={24} strokeWidth={1.8} /></span>
              <b>从新项目开始</b>
              <p>挑选一套模板，或从空白画板自由创作</p>
              <span className="proj-new-link">打开模板中心 <ArrowRight size={13} /></span>
            </button>
          </div>

          {query && filtered.length === 0 && (
            <div className="ws-empty-search">
              <Search size={24} strokeWidth={1.5} />
              <b>没有找到包含「{query}」的项目</b>
              <p>换个关键词，或者从模板中心开始一件新作品。</p>
            </div>
          )}
        </section>

        <footer className="ws-footer">
          <span><BrandMark size={20} /> 万维画布 · Wanwei Canvas</span>
          <p>配置驱动的低代码页面设计平台 · 所有项目自动保存在本机浏览器</p>
          <i>DESIGNED WITH CARE · 2026</i>
        </footer>
      </main>

      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          importFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      {deleteTarget && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setDeleteTarget(null)}>
          <div className="confirm-modal" role="alertdialog" aria-modal="true" aria-label="确认删除项目">
            <span className="confirm-ico"><Trash2 size={21} /></span>
            <h3>删除「{deleteTarget.name}」？</h3>
            <p>项目里的 {deleteTarget.pages.length} 个页面和所有图层将从本机永久移除，此操作无法撤销。</p>
            <div className="confirm-actions">
              <button className="ws-btn-ghost" onClick={() => setDeleteTarget(null)}>再想想</button>
              <button
                className="confirm-danger"
                onClick={() => {
                  const name = deleteTarget.name
                  st.deleteProject(deleteTarget.id)
                  setDeleteTarget(null)
                  st.notify(`已删除项目「${name}」`, 'info')
                }}
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
