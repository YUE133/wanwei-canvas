import { ArrowRight, Check, LayoutTemplate, Plus, Smartphone, Sparkles, Tablet, Monitor, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { getTemplate, TEMPLATES, BLANK_TEMPLATES } from '../lowcode/templates'
import { hexToRgba } from '../lowcode/shared'
import { useDesignStore } from '../store/useDesignStore'
import { PageThumbnail } from './PageThumbnail'

const CATEGORIES = ['全部', '万维 UI', '应用界面', '营销落地', '表单', '空白画板'] as const

export function TemplateGallery() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('全部')
  const all = useMemo(() => [...TEMPLATES, ...BLANK_TEMPLATES], [])
  const list = all.filter((t) => cat === '全部' || t.category === cat)
  const close = () => useDesignStore.getState().closeGallery()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    document.body.classList.add('modal-open')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('modal-open')
    }
  }, [])

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="tpl-modal" role="dialog" aria-modal="true" aria-label="模板中心">
        <div className="tpl-head">
          <div className="tpl-head-left">
            <span className="tpl-head-ico">
              <LayoutTemplate size={21} strokeWidth={1.8} />
            </span>
            <div>
              <h2>从模板开始，把灵感变成作品</h2>
              <p>每套模板的每个元素都可以继续拖拽、修改与添加视效。选一个起点，剩下的交给你的创意。</p>
            </div>
          </div>
          <button className="modal-close" onClick={close} aria-label="关闭模板中心">
            <X size={19} />
          </button>
        </div>
        <div className="tpl-tabs">
          {CATEGORIES.map((c) => (
            <button key={c} className={cat === c ? 'is-active' : ''} onClick={() => setCat(c)}>
              {c}
              <span>{c === '全部' ? all.length : all.filter((t) => t.category === c).length}</span>
            </button>
          ))}
        </div>
        <div className="tpl-grid">
          {list.map((tpl) => {
            const page = tpl.pages[0]
            const isBlank = tpl.category === '空白画板'
            return (
              <article
                key={tpl.id}
                className="tpl-card"
                onClick={() => {
                  useDesignStore.getState().createProject(tpl.id)
                  useDesignStore.getState().notify(`已从「${tpl.name}」创建新项目`, 'success')
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    useDesignStore.getState().createProject(tpl.id)
                    useDesignStore.getState().notify(`已从「${tpl.name}」创建新项目`, 'success')
                  }
                }}
              >
                <div
                  className="tpl-cover"
                  style={{
                    background: `radial-gradient(120% 90% at 12% 0%, ${hexToRgba(tpl.accent, 0.28)} 0%, rgba(255,255,255,0) 58%), radial-gradient(90% 80% at 100% 100%, rgba(243,193,124,.24) 0%, rgba(255,255,255,0) 60%), linear-gradient(140deg,#F2EFE4 0%,#FAF7EF 100%)`,
                  }}
                >
                  <span className="tpl-cover-orb" style={{ background: `radial-gradient(circle at 35% 35%, ${hexToRgba(tpl.accent, 0.42)}, ${hexToRgba(tpl.accent, 0)} 68%)` }} />
                  {!isBlank ? (
                    <div className={`tpl-shot is-${page.device}`}>
                      <PageThumbnail page={page} width={240} height={214} shadow />
                    </div>
                  ) : (
                    <div className="tpl-blank">
                      {page.device === 'mobile' ? <Smartphone size={38} strokeWidth={1.3} /> : page.device === 'tablet' ? <Tablet size={44} strokeWidth={1.3} /> : <Monitor size={54} strokeWidth={1.3} />}
                      <span>
                        <Plus size={16} />
                      </span>
                      <i>{page.width} × {page.height}</i>
                    </div>
                  )}
                  {tpl.pages.length > 1 && <span className="tpl-pages-badge"><LayersBadge /> {tpl.pages.length} 个页面</span>}
                  <span className="tpl-cat-badge" style={{ color: tpl.accent, background: '#FFFFFF' }}>{tpl.category}</span>
                </div>
                <div className="tpl-body">
                  <h3>{tpl.name}</h3>
                  <p>{tpl.description}</p>
                  <div className="tpl-foot">
                    <span>{isBlank ? '从零开始自由创作' : '可编辑 · 可演示 · 可导出'}</span>
                    <button
                      className="tpl-use-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        useDesignStore.getState().createProject(tpl.id)
                        useDesignStore.getState().notify(`已从「${tpl.name}」创建新项目`, 'success')
                      }}
                    >
                      {isBlank ? '创建空白项目' : '使用这个模板'}
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
        <div className="tpl-footer">
          <span><Sparkles size={14} /> 所有模板均取材于真实可运行的低代码物料，创建后可任意增删图层。</span>
          <i><Check size={13} /> 模板创建不会修改原有项目</i>
        </div>
      </div>
    </div>
  )
}

function LayersBadge() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2 14 5.2 8 8.4 2 5.2 8 2Z" fill="currentColor" opacity=".9" />
      <path d="m2.5 8.2 5.5 2.9 5.5-2.9M2.5 11.2 8 14.1l5.5-2.9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity=".6" />
    </svg>
  )
}

export { getTemplate }
