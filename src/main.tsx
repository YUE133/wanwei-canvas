import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { EFFECT_CSS } from './lowcode/effects'
import { VISUAL_CSS } from './lowcode/visual'
import './styles/app.css'

// 单个 UI 视效的样式表由元数据统一注入：画布、原型、缩略图与导出共用同一份实现
if (!document.getElementById('wanwei-fx-style')) {
  const style = document.createElement('style')
  style.id = 'wanwei-fx-style'
  style.textContent = `${EFFECT_CSS}\n${VISUAL_CSS}`
  document.head.appendChild(style)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
