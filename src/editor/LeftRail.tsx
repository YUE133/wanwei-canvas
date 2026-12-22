import { Blocks, CircleHelp, Component, Files, Layers, LayoutTemplate, Palette, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useDesignStore } from '../store/useDesignStore'
import type { LeftPanel } from '../store/useDesignStore'

const MAIN_ITEMS: { id: LeftPanel; label: string; icon: LucideIcon }[] = [
  { id: 'components', label: '组件', icon: Blocks },
  { id: 'components-user', label: '组件库', icon: Component },
  { id: 'effects', label: '视效', icon: Sparkles },
  { id: 'themes', label: '主题', icon: Palette },
  { id: 'layers', label: '图层', icon: Layers },
  { id: 'pages', label: '页面', icon: Files },
]

export function LeftRail() {
  const panel = useDesignStore((s) => s.panel)
  const setPanel = useDesignStore((s) => s.setPanel)
  const openGallery = useDesignStore((s) => s.openGallery)
  const openShortcuts = useDesignStore((s) => s.openShortcuts)

  return (
    <nav className="left-rail" aria-label="设计资源">
      <div className="rail-main">
        {MAIN_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`rail-item${panel === id ? ' is-active' : ''}`}
            onClick={() => setPanel(id)}
            title={label}
            aria-pressed={panel === id}
          >
            <Icon size={19} strokeWidth={panel === id ? 2.1 : 1.75} />
            <span>{label}</span>
            {id === 'effects' && <i className="rail-new-dot" />}
          </button>
        ))}
      </div>
      <div className="rail-bottom">
        <button className="rail-item" onClick={openGallery} title="从模板新建项目">
          <LayoutTemplate size={19} strokeWidth={1.75} />
          <span>模板</span>
        </button>
        <button className="rail-item" onClick={openShortcuts} title="快捷键与帮助">
          <CircleHelp size={19} strokeWidth={1.75} />
          <span>帮助</span>
        </button>
      </div>
    </nav>
  )
}
