import { Check, Palette, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { THEMES, getTheme } from '../lowcode/themes'
import { THEME_FAMILIES } from '../lowcode/themePacks'
import { useCurrentPage, useDesignStore } from '../store/useDesignStore'

/** 在一个很小的胶囊里演示该主题的底、面、主色、强调色与字体气质 */
function ThemeMini({ themeId }: { themeId: string }) {
  const t = getTheme(themeId)
  const c = t.colors
  const serif = t.fontFamily === 'serif'
  return (
    <div className="theme-preview" style={{ background: t.previewBg }}>
      <span className="theme-preview-aa" style={{ color: c.ink, fontFamily: serif ? 'Georgia,"Songti SC",serif' : undefined }}>
        Aa
      </span>
      <div
        className="theme-mini-card"
        style={{
          background: c.surface,
          borderColor: c.border,
          boxShadow: t.isDark ? `0 8px 18px -8px ${c.primary}` : '0 6px 14px -6px rgba(30,43,39,.22)',
        }}
      >
        <span className="theme-mini-icon" style={{ background: c.primary, color: '#fff' }}>
          {serif ? '文' : t.fontFamily === 'mono' ? '码' : t.fontFamily === 'rounded' ? '圆' : '设'}
        </span>
        <span className="theme-mini-lines">
          <i style={{ background: c.ink, width: '72%' }} />
          <i style={{ background: c.muted, width: '48%' }} />
        </span>
        <span className="theme-mini-dot" style={{ background: c.secondary }} />
      </div>
      <span className="theme-mini-chip" style={{ background: c.primary, color: '#fff' }}>
        新风格
      </span>
      <span className="theme-mini-chip is-ghost" style={{ background: c.secondary, color: c.onDeep }}>
        质感
      </span>
    </div>
  )
}

export function ThemesPanel() {
  const page = useCurrentPage()
  const [scope, setScope] = useState<'project' | 'page'>('project')
  const [family, setFamily] = useState<string>('全部')
  const currentId = getTheme(page?.themeId).id
  const visibleThemes = family === '全部' ? THEMES : THEMES.filter((t) => t.family === family)

  const apply = (themeId: string) => {
    const st = useDesignStore.getState()
    const def = getTheme(themeId)
    st.applyTheme(themeId, scope)
    st.notify(scope === 'project' ? `已为整个项目换上「${def.name}」主题` : `已为当前页面换上「${def.name}」主题`, 'success')
  }

  return (
    <section className="side-panel themes-panel" aria-label="风格主题库">
      <div className="panel-head">
        <div className="panel-title-row">
          <h2>风格主题</h2>
          <span className="panel-count">{THEMES.length}</span>
        </div>
        <p className="panel-sub">不只换颜色：配色、字体、材质一起换。6 大风格家族 · {THEMES.length} 套主题，新拖入的组件也会自动跟随</p>
        <div className="theme-families" role="group" aria-label="按风格家族筛选">
          {['全部', ...THEME_FAMILIES].map((f) => {
            const count = f === '全部' ? THEMES.length : THEMES.filter((t) => t.family === f).length
            return (
              <button key={f} type="button" aria-pressed={family === f} className={family === f ? 'is-active' : ''} onClick={() => setFamily(f)}>
                {f}<i>{count}</i>
              </button>
            )
          })}
        </div>
        <div className="theme-scope">
          <span>应用到</span>
          <div className="theme-scope-tabs">
            <button className={scope === 'project' ? 'is-active' : ''} onClick={() => setScope('project')}>
              整个项目
            </button>
            <button className={scope === 'page' ? 'is-active' : ''} onClick={() => setScope('page')}>
              当前页面
            </button>
          </div>
        </div>
      </div>

      <div className="panel-scroll theme-list">
        {visibleThemes.map((t) => {
          const active = t.id === currentId
          return (
            <button key={t.id} className={`theme-card${active ? ' is-active' : ''}`} onClick={() => apply(t.id)} aria-pressed={active}>
              <ThemeMini themeId={t.id} />
              <div className="theme-card-body">
                <div className="theme-card-title">
                  <div>
                    <strong>{t.name}</strong>
                    <i>{t.en}</i>
                  </div>
                  {active ? (
                    <span className="theme-applied">
                      <Check size={10} strokeWidth={3} /> 使用中
                    </span>
                  ) : (
                    <span className="theme-kicker">{t.family || '风格'} · {t.isDark ? 'DARK' : 'LIGHT'}</span>
                  )}
                </div>
                <p className="theme-card-kicker">{t.kicker}</p>
                <p className="theme-card-desc">{t.description}</p>
                <div className="theme-card-foot">
                  <span className="theme-swatches">
                    {t.swatches.map((s) => (
                      <i key={s} style={{ background: s }} />
                    ))}
                  </span>
                  <span className="theme-suitable">{t.suitable}</span>
                </div>
              </div>
            </button>
          )
        })}
        <div className="theme-note">
          <span>
            <Sparkles size={14} />
          </span>
          <p>
            <b>主题是怎么工作的？</b>
            画布把颜色、字体、材质看作一套语义令牌。切换主题只重新解析这些令牌，你的文案、位置、尺寸和交互都会保留。
          </p>
        </div>
      </div>
      <div className="panel-foot-tip">
        <span className="tip-key">
          <Palette size={10} />
        </span>
        可反复切换，也可以只给单个页面换风格
      </div>
    </section>
  )
}
