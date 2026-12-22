import { Component, Copy, LocateFixed, Plus, Trash2 } from 'lucide-react'
import { ElementView } from '../lowcode/ElementView'
import { useCurrentProject, useDesignStore, useSelectedElement } from '../store/useDesignStore'

/** 用户组件库：母版、变体、插入实例。真正渲染同一份 ElementView，缩略图即组件真实外观 */
export function ComponentsPanel() {
  const project = useCurrentProject()
  const selected = useSelectedElement()
  const components = project?.components || []
  const st = useDesignStore.getState()
  const selectedIsFree = !!selected && !selected.componentId

  return (
    <section className="side-panel user-components-panel" aria-label="我的组件库">
      <div className="panel-head">
        <div className="panel-title-row">
          <h2>我的组件</h2>
          <span className="panel-count">{components.length}</span>
        </div>
        <p className="panel-sub">一次设计母版，处处复用实例；改母版全部同步，实例也能保留自己的文字、颜色与变体。</p>
        <button
          type="button"
          className={`uc-create${selectedIsFree ? ' is-ready' : ''}`}
          onClick={() => st.createComponentFromSelection()}
          data-create-component
        >
          <Plus size={14} strokeWidth={2.2} />
          {selected ? (selected.componentId ? (selected.isMaster ? '当前已是组件母版' : '当前是组件实例') : `把「${selected.name}」设为母版`) : '先选中一个画布元素'}
        </button>
      </div>
      <div className="panel-scroll uc-list">
        {components.length === 0 && (
          <div className="uc-empty">
            <span><Component size={24} strokeWidth={1.5} /></span>
            <strong>还没有自己的组件</strong>
            <p>选中一个按钮、标签或卡片，点击上方按钮把它设为母版；之后就能随时从组件库拖出/插入实例，并派生不同变体。</p>
          </div>
        )}
        {components.map((c) => {
          const master = c.master
          const scale = Math.min(1, 118 / Math.max(1, master.w), 58 / Math.max(1, master.h))
          const previewEl = { ...master, x: 0, y: 0, componentId: undefined, isMaster: undefined, id: `preview-${c.id}` }
          return (
            <article key={c.id} className="uc-card" data-component-card={c.id}>
              <div className="uc-preview">
                <span className="uc-diamond">◆</span>
                <div className="uc-preview-art" style={{ width: master.w * scale, height: master.h * scale }}>
                  <div style={{ width: master.w, height: master.h, transform: `scale(${scale})`, transformOrigin: '0 0', position: 'relative' }}>
                    <ElementView element={previewEl} mode="export" />
                  </div>
                </div>
                <span className="uc-size">{Math.round(master.w)} × {Math.round(master.h)}</span>
              </div>
              <div className="uc-body">
                <input
                  className="uc-name"
                  aria-label="组件名称"
                  defaultValue={c.name}
                  key={`${c.id}-${c.name}`}
                  onBlur={(e) => { if (e.target.value.trim() && e.target.value !== c.name) st.renameComponent(c.id, e.target.value) }}
                  onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
                />
                <div className="uc-meta">
                  <span className="uc-master-tag">母版 · {master.name}</span>
                  <span>{c.variants.length} 个变体</span>
                </div>
                {c.variants.length > 0 && (
                  <div className="uc-variants">
                    {c.variants.map((v) => (
                      <span key={v.id} className="uc-variant-chip" title="插入实例后在右侧「设计」顶部可切换变体">
                        {v.name}
                        <button type="button" aria-label={`删除变体 ${v.name}`} title="删除变体（使用它的实例回到母版默认）" onClick={() => st.deleteVariant(c.id, v.id)}>×</button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="uc-actions">
                  <button type="button" className="is-primary" onClick={() => st.insertComponentInstance(c.id)} data-insert-component={c.id}>
                    <Copy size={12} /> 插入实例
                  </button>
                  <button type="button" onClick={() => st.locateComponentMaster(c.id)} title="跳到母版所在页面并选中它">
                    <LocateFixed size={12} /> 编辑母版
                  </button>
                  <button type="button" className="is-danger" onClick={() => st.deleteComponent(c.id)} title="删除组件并解除其母版/实例的组件身份">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </article>
          )
        })}
        {components.length > 0 && (
          <div className="uc-tip">
            <b>变体怎么用？</b>
            <p>插入实例 → 在右侧直接改文字、颜色、圆角或叠加视效和样式 → 点「当前外观存为变体」。之后任意实例都能一键切换不同形态，而母版保持不变。</p>
          </div>
        )}
      </div>
    </section>
  )
}
