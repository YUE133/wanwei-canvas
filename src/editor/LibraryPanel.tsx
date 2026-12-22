import { ChevronDown, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MATERIALS, MATERIAL_GROUPS, getMaterial, searchMaterials } from '../lowcode/materials'
import { useDesignStore } from '../store/useDesignStore'

const GROUP_HINT: Record<string, string> = {
  '万维 UI': '取材自万维学生课程表',
  基础元素: '文字、图形与媒体',
  表单控件: '输入与选择',
  营销版式: '落地页与运营卡片',
}

export function LibraryPanel() {
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const results = useMemo(() => searchMaterials(query), [query])
  const searching = query.trim().length > 0

  const addByClick = (type: string, label: string) => {
    const id = useDesignStore.getState().addElement(type)
    if (id) useDesignStore.getState().notify(`已将「${label}」添加到画布`, 'success')
  }

  return (
    <section className="side-panel library-panel" aria-label="组件库">
      <div className="panel-head">
        <div className="panel-title-row">
          <h2>组件库</h2>
          <span className="panel-count">{MATERIALS.length}</span>
        </div>
        <p className="panel-sub">拖入画布自由组合，或单击快速添加</p>
        <label className="search-field">
          <Search size={15} strokeWidth={2} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索组件，如：进度环、按钮"
            aria-label="搜索组件"
          />
          {query && (
            <button className="search-clear" onClick={() => setQuery('')} aria-label="清空搜索">
              <X size={13} />
            </button>
          )}
        </label>
      </div>

      <div className="panel-scroll">
        {searching && (
          <div className="search-summary">
            找到 <b>{results.length}</b> 个组件
          </div>
        )}
        {MATERIAL_GROUPS.map((group) => {
          const list = results.filter((m) => m.group === group)
          if (list.length === 0) return null
          const isCollapsed = !searching && collapsed[group]
          return (
            <div className="material-group" key={group} data-group={group}>
              <button
                className="group-head"
                onClick={() => setCollapsed((c) => ({ ...c, [group]: !c[group] }))}
                aria-expanded={!isCollapsed}
              >
                <span className="group-dot" />
                <span className="group-name">{group}</span>
                <span className="group-num">{list.length}</span>
                <ChevronDown size={14} className={`group-chev${isCollapsed ? ' is-collapsed' : ''}`} />
              </button>
              {!searching && isCollapsed === false && !collapsed[group] && (
                <div className="group-hint">{GROUP_HINT[group]}</div>
              )}
              {!isCollapsed && (
                <div className="material-grid">
                  {list.map((def) => {
                    const Icon = def.icon
                    return (
                      <div
                        key={def.type}
                        className="material-tile"
                        role="button"
                        tabIndex={0}
                        draggable
                        title={def.description}
                        onClick={() => addByClick(def.type, def.label)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            addByClick(def.type, def.label)
                          }
                        }}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('application/x-wanwei-material', def.type)
                          e.dataTransfer.setData('text/plain', def.type)
                          e.dataTransfer.effectAllowed = 'copy'
                          e.currentTarget.classList.add('is-dragging')
                        }}
                        onDragEnd={(e) => e.currentTarget.classList.remove('is-dragging')}
                      >
                        <span className="material-icon">
                          <Icon size={18} strokeWidth={1.8} />
                        </span>
                        <span className="material-label">{def.label}</span>
                        <span className="material-add">
                          <Plus size={12} strokeWidth={2.4} />
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
        {results.length === 0 && (
          <div className="panel-empty">
            <span className="panel-empty-ico">
              <Search size={22} strokeWidth={1.6} />
            </span>
            <strong>没有找到「{query}」</strong>
            <p>换个关键词试试，例如「课程」「卡片」「玻璃」</p>
            <button
              className="mini-ghost-btn"
              onClick={() => setQuery('')}
            >
              清空搜索
            </button>
          </div>
        )}
      </div>
      <div className="panel-foot-tip">
        <span className="tip-key">拖动</span>
        可直接放到画布任意位置
      </div>
    </section>
  )
}

export { getMaterial }
