import { Check, Search, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { EFFECTS, EFFECT_GROUPS, effectDef } from '../lowcode/effects'
import type { EffectDef, EffectGroup } from '../lowcode/effects'
import { useDesignStore, useSelectedElement } from '../store/useDesignStore'

const ALL_GROUPS: (EffectGroup | '基础')[] = ['基础', ...EFFECT_GROUPS]

export function applyEffectToSelected(def: EffectDef) {
  const st = useDesignStore.getState()
  const sel = st.projects.find((p) => p.id === st.currentProjectId)?.pages.find((pg) => pg.id === st.currentPageId)?.elements.find((e) => e.id === st.selectedId)
  if (!sel) {
    st.notify('请先在画布上选中一个元素，再为它应用视效', 'info')
    return
  }
  st.applyEffect(sel.id, def.id)
  if (def.id === 'none') st.notify(`已恢复「${sel.name}」的原始质感`, 'success')
  else st.notify(`已为「${sel.name}」叠加「${def.name}」视效`, 'success')
}

export function EffectGroups({ query = '' }: { query?: string }) {
  const selected = useSelectedElement()
  const activeId = effectDef(selected?.fx).id
  const q = query.trim().toLowerCase()
  const matched = (def: EffectDef) => !q || [def.name, def.en, def.group || '', def.description, def.tip].join(' ').toLowerCase().includes(q)
  const totalMatched = EFFECTS.filter(matched).length

  return (
    <>
      {q && totalMatched === 0 && (
        <div className="fx-no-result">没有找到「{query.trim()}」相关的质感，试试「玻璃 / 霓虹 / 复古 / 肌理」。</div>
      )}
      {ALL_GROUPS.map((group) => {
        const list = EFFECTS.filter((e) => e.group === group && (matched(e) || (q !== '' && activeId !== 'none' && e.id === activeId)))
        if (!list.length) return null
        return (
          <div className="fx-group" key={group}>
            <div className="fx-group-head">
              <span className={`fx-group-dot fx-dot-${ALL_GROUPS.indexOf(group)}`} />
              <span>{group === '基础' ? '原始质感' : group}</span>
              <i>{list.length}</i>
            </div>
            <div className="fx-grid">
              {list.map((def) => {
                const active = activeId === def.id
                return (
                  <button
                    key={def.id}
                    className={`fx-tile${active ? ' is-active' : ''}`}
                    title={`${def.name} · ${def.description}\n适合：${def.tip}`}
                    aria-pressed={active}
                    onClick={() => applyEffectToSelected(def)}
                  >
                    <span className="fx-stage">
                      <span className={`fx-demo${def.id !== 'none' ? ` fx-${def.id}` : ''}`}>
                        <span className="lc-content">Aa</span>
                      </span>
                      {active && (
                        <span className="fx-tile-check">
                          <Check size={10} strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    <span className="fx-tile-meta">
                      <span className="fx-tile-name">
                        {def.name}
                        {def.motion && <i className="fx-motion-dot" title="带动态效果" />}
                      </span>
                      <span className="fx-tile-en">{def.en}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </>
  )
}

export function EffectsPanel() {
  const selected = useSelectedElement()
  const activeDef = effectDef(selected?.fx)
  const [query, setQuery] = useState('')
  return (
    <section className="side-panel effects-panel" aria-label="UI 视效库">
      <div className="panel-head">
        <div className="panel-title-row">
          <h2>UI 视效库</h2>
          <span className="panel-count">{EFFECTS.length - 1}</span>
        </div>
        <p className="panel-sub">为单个元素叠加质感，不改布局与内容</p>
        <label className="fx-search">
          <Search size={13} strokeWidth={1.9} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`搜索 ${EFFECTS.length - 1} 种质感：玻璃、霓虹、木纹…`} aria-label="搜索视效" spellCheck={false} />
        </label>
      </div>
      <div className="panel-scroll fx-panel-scroll">
        <div className={`fx-target${selected ? ' has-target' : ''}`}>
          <span className="fx-target-ico">
            <Sparkles size={15} strokeWidth={1.9} />
          </span>
          {selected ? (
            <div>
              <strong>正在装扮「{selected.name}」</strong>
              <p>
                当前质感：{activeDef.id === 'none' ? '原始质感' : activeDef.name}
                {activeDef.motion ? ' · 带动态' : ''}
              </p>
            </div>
          ) : (
            <div>
              <strong>先选中一个元素</strong>
              <p>再点选下方视效，它会只作用在那一个元素上</p>
            </div>
          )}
        </div>
        <EffectGroups query={query} />
      </div>
      <div className="panel-foot-tip">
        <span className="tip-key">还原</span>
        选择「原始质感」即可移除视效
      </div>
    </section>
  )
}
