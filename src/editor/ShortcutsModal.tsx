import { Keyboard, Sparkles, X } from 'lucide-react'
import { useEffect } from 'react'
import { useDesignStore } from '../store/useDesignStore'

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ['Ctrl', 'Z'], label: '撤销上一步' },
  { keys: ['Ctrl', 'Shift', 'Z'], label: '重做' },
  { keys: ['Ctrl', 'C'], label: '复制选中元素' },
  { keys: ['Ctrl', 'V'], label: '粘贴副本' },
  { keys: ['Ctrl', 'D'], label: '直接创建副本' },
  { keys: ['Delete'], label: '删除选中元素' },
  { keys: ['↑', '↓', '←', '→'], label: '微调位置 1px' },
  { keys: ['Shift', '方向键'], label: '每次移动 10px' },
  { keys: ['Ctrl', '滚轮'], label: '以光标为中心缩放画布' },
  { keys: ['Shift', '1'], label: '适应画布' },
  { keys: ['Ctrl', '0'], label: '恢复 100% 缩放' },
  { keys: ['Esc'], label: '取消选中 / 退出原型演示' },
]

const TIPS: { title: string; text: string }[] = [
  { title: '自由拖拽，自动吸附', text: '按住元素即可移动；靠近画板或其他元素的边、中线时会自动吸附并出现粉色参考线，按住 Alt 可临时关闭。' },
  { title: '八向手柄改变尺寸', text: '选中元素后拖动四角或四边中点缩放；按住 Shift 拖拽角点可以保持原比例。拖动时按 Esc 以外的其他操作不会打断手势。' },
  { title: '单个元素的视效魔法', text: '选中任意一个图层，打开右侧「视效」或左侧「视效」面板，即可叠加液态玻璃、新拟态、极光流光等 18 种质感，还能调整强度。' },
  { title: '零代码交互原型', text: '在右侧「交互」里为元素添加跳转、轻提示、外链或切换图层显隐，再点击顶部「原型」真实点击体验。' },
  { title: '随时导出与备份', text: '顶部「导出与交付」可以导出当前页高清 PNG、独立可交互 HTML 原型，以及完整 JSON 工程文件；JSON 可随时重新导入。' },
]

export function ShortcutsModal() {
  const close = () => useDesignStore.getState().closeShortcuts()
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
      <div className="guide-modal" role="dialog" aria-modal="true" aria-label="快捷键与设计小抄">
        <div className="guide-head">
          <span className="guide-head-ico"><Keyboard size={21} strokeWidth={1.8} /></span>
          <div>
            <h2>快捷键与设计小抄</h2>
            <p>几分钟熟悉万维画布的全部手感。</p>
          </div>
          <button className="modal-close" onClick={close} aria-label="关闭帮助"><X size={19} /></button>
        </div>
        <div className="guide-body">
          <div className="guide-col">
            <h3><span>01</span> 键盘快捷键</h3>
            <div className="shortcut-list">
              {SHORTCUTS.map((s) => (
                <div className="shortcut-row" key={s.label}>
                  <span>{s.label}</span>
                  <div>
                    {s.keys.map((k, i) => (
                      <span key={k} className="key-group">
                        {i > 0 && <i>+</i>}
                        <kbd>{k}</kbd>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="guide-col">
            <h3><span>02</span> 设计小抄</h3>
            <div className="tips-list">
              {TIPS.map((t, i) => (
                <div className="tip-item" key={t.title}>
                  <span className="tip-index">{i + 1}</span>
                  <div>
                    <b>{t.title}</b>
                    <p>{t.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="guide-note">
              <Sparkles size={15} />
              <span>所有内容都自动保存在当前浏览器，不需要注册账号，也不会上传云端。</span>
            </div>
          </div>
        </div>
        <div className="guide-foot">
          <span>按 <kbd>Esc</kbd> 关闭</span>
          <button className="ws-tool-btn is-primary" onClick={close}>知道了，开始设计</button>
        </div>
      </div>
    </div>
  )
}
